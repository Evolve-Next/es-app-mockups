/* One search engine for every direction.

   Search.query(input, opts) -> Result
     input  string, may start with an `in:` filter ("in:buttons talk")
     opts   { scope: "flow" | "all" (default "flow"), flowId (default FLOWS.current),
              field: "all" | "message" | "button" | "list" | "variable" | "title" | "type" | "other"
                     (overrides an `in:` prefix),
              sort: "score" | "flow" | "position" (default "score"). "flow" walks the flow graph from the START
                     node along its edges (a node comes after every node that leads to it; branches in button /
                     handle order), then any unreached nodes top to bottom. "position" is an alias of "flow"
                     (it used to be y-then-x, which zigzagged across parallel branches).
              dedupe: true drops a "{{var}} used in message" match when the same message already matched
                     in that node (the message match gets `vars: ["{{order_id}}"]`). Counts in byField ignore it. }
   Result {
     q, text, field, scope,
     groups: [{ flowId, flowName, inCurrentFlow, nodeId, node, score, matches: [Match] }],  // one per node
     total,        // number of field matches across groups
     byField,      // { all, message, button, … } node counts for the same text/scope, for filter chips
     otherFlows,   // node count in other flows (only when scope = "flow"), for "Search all flows" hints
   }
   Match { field, fieldLabel, sub, text, snippet: { text, ranges: [[start, end]] }, score, vars? }

   Fields: Search.FIELDS are the seven filters every page shows. Node metadata (tag, team, file, working hours,
   condition) is its own field "other" ("Other details"), NOT part of Messages; it is in Search.FIELDS_ALL and
   Search.EXTRA_FIELDS for pages that want an eighth filter, counted in byField.other, and always found under
   "All". An "other" match has fieldLabel = what it is ("Tag", "Team", "File", "Hours", "Condition").

   Matching: case- and diacritic-insensitive, tokenised; every query word must match in the same field,
   at the start of a word (prefix) or, for 3+ letters, anywhere in a word. {{ }} and punctuation are ignored,
   so "{{order_id}}", "order id" and "order_i" all find the variable.

   Helpers: Search.parse(input) -> { field, text }, Search.rangesFor(text, query) -> ranges,
            Search.mark(text, ranges) -> safe HTML with <mark>, Search.FIELDS, Search.fieldLabel(key),
            Search.recent.list() / add({ q, field }) / clear() / setKey(k)
              recent searches are kept per page (key "chatflow-search:recent:<page file name>"),
              so one direction's searches never show up in another's.
            Search.flowOrder(flowId) -> Map(nodeId -> rank), the order used by sort "flow"
*/
(function () {
  const FIELDS = [
    { key: "all", label: "All", single: "All" },
    { key: "message", label: "Messages", single: "Message" },
    { key: "button", label: "Buttons", single: "Button" },
    { key: "list", label: "List items", single: "List item" },
    { key: "variable", label: "Variables", single: "Variable" },
    { key: "title", label: "Node titles", single: "Node title" },
    { key: "type", label: "Node types", single: "Node type" },
  ];
  // Node metadata: tag, team, file, working hours, condition. Kept out of Messages (and out of FIELDS, so
  // pages that map FIELDS onto their own lookup tables keep working); add it with FIELDS_ALL.
  const EXTRA_FIELDS = [{ key: "other", label: "Other details", single: "Other detail" }];
  const FIELDS_ALL = FIELDS.concat(EXTRA_FIELDS);
  const ALIASES = {
    all: "all",
    message: "message", messages: "message", msg: "message", text: "message",
    button: "button", buttons: "button", btn: "button",
    list: "list", lists: "list", item: "list", items: "list", row: "list", rows: "list",
    var: "variable", vars: "variable", variable: "variable", variables: "variable",
    title: "title", titles: "title", name: "title", node: "title",
    type: "type", types: "type",
    other: "other", details: "other", detail: "other", meta: "other",
  };
  const WEIGHT = { title: 1.6, button: 1.25, variable: 1.3, list: 1.15, message: 1, type: 0.85, other: 0.9 };

  /* ---------- normalising with an index map back to the original string ---------- */
  function norm(str) {
    let out = "";
    const map = []; // map[i] = index in original for out[i]
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const n = ch.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
      for (let j = 0; j < n.length; j++) {
        out += n[j];
        map.push(i);
      }
    }
    map.push(str.length);
    return { s: out, map };
  }
  function tokens(q) {
    return norm(q).s.split(/[^a-z0-9ऀ-ॿ₹]+/).filter(Boolean);
  }

  function parse(input) {
    const m = /^\s*in:([a-z]*)\s*(.*)$/i.exec(input || "");
    if (m && ALIASES[m[1].toLowerCase()]) return { field: ALIASES[m[1].toLowerCase()], text: m[2] };
    return { field: null, text: input || "" };
  }

  /* ranges of every query word in text, or null if any word is missing */
  function matchText(text, qTokens) {
    if (!text) return null;
    const { s, map } = norm(text);
    const words = [];
    const re = /[a-z0-9ऀ-ॿ₹]+/g;
    let w;
    while ((w = re.exec(s))) words.push({ start: w.index, word: w[0] });
    let score = 0;
    const ranges = [];
    for (const t of qTokens) {
      let best = null;
      for (const wd of words) {
        if (wd.word === t) { best = { start: wd.start, len: t.length, sc: 3 }; break; }
        if (!best || best.sc < 2) {
          if (wd.word.startsWith(t)) best = { start: wd.start, len: t.length, sc: 2 };
          else if (!best && t.length >= 3) {
            const k = wd.word.indexOf(t);
            if (k > 0) best = { start: wd.start + k, len: t.length, sc: 1 };
          }
        }
      }
      if (!best) return null;
      score += best.sc;
      ranges.push([map[best.start], map[best.start + best.len - 1] + 1]);
    }
    const phrase = qTokens.join(" ");
    if (qTokens.length > 1 && s.includes(phrase)) score += 2;
    ranges.sort((a, b) => a[0] - b[0]);
    const merged = [];
    for (const r of ranges) {
      const last = merged[merged.length - 1];
      if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
      else merged.push(r.slice());
    }
    return { ranges: merged, score, first: merged[0][0] };
  }

  function snippet(text, ranges, max = 96) {
    if (text.length <= max) return { text, ranges };
    let start = Math.max(0, ranges[0][0] - 32);
    if (start > 0) {
      const sp = text.lastIndexOf(" ", start);
      start = sp > start - 12 ? sp + 1 : start;
    }
    let end = Math.min(text.length, start + max);
    if (end < text.length) {
      const sp = text.indexOf(" ", end - 10);
      if (sp > 0 && sp < end + 8) end = sp;
    }
    const pre = start > 0 ? "…" : "";
    const post = end < text.length ? "…" : "";
    const shift = pre.length - start;
    return {
      text: pre + text.slice(start, end) + post,
      ranges: ranges.filter((r) => r[0] >= start && r[1] <= end).map((r) => [r[0] + shift, r[1] + shift]),
    };
  }

  /* ---------- index: one doc per searchable string ---------- */
  const VAR_RE = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
  function docsFor(flow) {
    const docs = [];
    flow.nodes.forEach((n, order) => {
      const add = (field, text, sub, extra) => text && docs.push({ flow, node: n, order, field, text, sub, ...extra });
      add("title", n.title);
      add("type", n.type);
      const m = n.message || {};
      add("message", m.header, "Header");
      add("message", m.body, null);
      add("message", m.caption, "Caption");
      add("message", m.footer, "Footer");
      add("other", n.tag, "Tag");
      add("other", n.team, "Team");
      add("other", n.file, "File");
      add("other", n.hours, "Hours");
      add("other", n.condition, "Condition");
      (n.buttons || []).forEach((b, i) => add("button", b, n.buttons.length > 1 ? `${i + 1} of ${n.buttons.length}` : null));
      if (n.list) {
        add("button", n.list.button, "List menu");
        n.list.sections.forEach((sec) => {
          add("list", sec.title, "Section");
          sec.rows.forEach((r) => {
            add("list", r.title, sec.title);
            add("list", r.description, `${sec.title} · description`);
          });
        });
      }
      // variables: matched on the name, shown in context
      const seen = new Set();
      [m.header, m.body, m.caption, m.footer, n.condition].filter(Boolean).forEach((src) => {
        let v;
        VAR_RE.lastIndex = 0;
        while ((v = VAR_RE.exec(src))) {
          const key = v[1] + "@" + v.index + src.length;
          if (seen.has(key)) continue;
          seen.add(key);
          docs.push({ flow, node: n, order, field: "variable", text: v[0], sub: src === n.condition ? "Used in condition" : "Used in message", context: src, at: v.index });
        }
      });
      (n.captures || []).forEach((c) => {
        const ctx = `Saves to {{${c}}}`;
        docs.push({ flow, node: n, order, field: "variable", text: `{{${c}}}`, sub: "Saved here", context: ctx, at: 9 });
      });
    });
    return docs;
  }
  let cache = null;
  function allDocs() {
    if (!cache) cache = window.FLOWS.list.map((f) => ({ flow: f, docs: docsFor(f) }));
    return cache;
  }

  function fieldLabel(key) {
    const f = FIELDS_ALL.find((x) => x.key === key);
    return f ? f.single : key;
  }

  /* ---------- flow order: walk the graph from START ---------- */
  const orderCache = new Map();
  function flowOrder(flowId) {
    if (orderCache.has(flowId)) return orderCache.get(flowId);
    const flow = window.FLOWS.get(flowId);
    const rank = new Map();
    if (!flow) return rank;
    const nodes = flow.nodes;
    const edges = flow.edges || [];
    const byPos = (a, b) => (a.y ?? nodes.indexOf(a)) - (b.y ?? nodes.indexOf(b)) || (a.x ?? 0) - (b.x ?? 0);
    const outs = new Map(nodes.map((n) => [n.id, []]));
    const indeg = new Map(nodes.map((n) => [n.id, 0]));
    edges.forEach((e) => {
      if (!outs.has(e.from) || !indeg.has(e.to)) return;
      outs.get(e.from).push(e);
      indeg.set(e.to, indeg.get(e.to) + 1);
    });
    outs.forEach((list) => list.sort((a, b) => (a.out || 0) - (b.out || 0)));
    const start = nodes.find((n) => n.start) || nodes[0];
    // Kahn's algorithm with a stack: a node is taken once every edge into it has been walked, and the first
    // button's branch is followed before the second's. A loop (no node ready) takes the earliest seen node.
    const seen = [];
    const stack = start ? [start.id] : [];
    const left = new Map(indeg);
    while (stack.length || seen.some((id) => !rank.has(id))) {
      let id = stack.pop();
      if (id == null) id = seen.find((x) => !rank.has(x));
      if (rank.has(id)) continue;
      rank.set(id, rank.size);
      const next = outs.get(id) || [];
      const ready = [];
      next.forEach((e) => {
        if (!seen.includes(e.to)) seen.push(e.to);
        left.set(e.to, left.get(e.to) - 1);
        if (left.get(e.to) <= 0 && !rank.has(e.to)) ready.push(e.to);
      });
      for (let i = ready.length - 1; i >= 0; i--) stack.push(ready[i]);
    }
    nodes.filter((n) => !rank.has(n.id)).sort(byPos).forEach((n) => rank.set(n.id, rank.size));
    orderCache.set(flowId, rank);
    return rank;
  }

  function runDocs(docs, qTokens) {
    const hits = [];
    for (const d of docs) {
      const r = matchText(d.text, qTokens);
      if (!r) continue;
      let shown, ranges;
      if (d.context != null) {
        shown = d.context;
        ranges = r.ranges.map((x) => [x[0] + d.at, x[1] + d.at]);
      } else {
        shown = d.text;
        ranges = r.ranges;
      }
      const posBonus = 0.6 / (1 + r.first / 40);
      const isOther = d.field === "other";
      hits.push({
        d,
        match: {
          field: d.field,
          fieldLabel: isOther ? d.sub : fieldLabel(d.field),
          sub: isOther ? null : d.sub || null,
          text: shown,
          snippet: snippet(shown, ranges),
          score: (r.score + posBonus) * (WEIGHT[d.field] || 1),
        },
      });
    }
    return hits;
  }

  function group(hits, currentId, sort) {
    const map = new Map();
    for (const h of hits) {
      const key = h.d.flow.id + "/" + h.d.node.id;
      if (!map.has(key)) {
        map.set(key, {
          flowId: h.d.flow.id,
          flowName: h.d.flow.name,
          inCurrentFlow: h.d.flow.id === currentId,
          nodeId: h.d.node.id,
          node: h.d.node,
          order: h.d.order,
          score: 0,
          matches: [],
        });
      }
      map.get(key).matches.push(h.match);
    }
    const groups = [...map.values()];
    for (const g of groups) {
      g.matches.sort((a, b) => b.score - a.score);
      g.score = g.matches[0].score + 0.15 * (g.matches.length - 1);
    }
    groups.sort((a, b) => {
      if (a.inCurrentFlow !== b.inCurrentFlow) return a.inCurrentFlow ? -1 : 1;
      if (a.flowId !== b.flowId) return a.flowName.localeCompare(b.flowName);
      if (sort === "position" || sort === "flow") {
        const r = flowOrder(a.flowId);
        return (r.get(a.nodeId) ?? a.order) - (r.get(b.nodeId) ?? b.order);
      }
      return b.score - a.score;
    });
    return groups;
  }

  function query(input, opts = {}) {
    const parsed = parse(input);
    const field = opts.field || parsed.field || "all";
    const scope = opts.scope || "flow";
    const flowId = opts.flowId || window.FLOWS.current;
    const qTokens = tokens(parsed.text);
    const res = { q: input, text: parsed.text, field, scope, groups: [], total: 0, byField: {}, otherFlows: 0 };
    FIELDS_ALL.forEach((f) => (res.byField[f.key] = 0));
    if (!qTokens.length) return res;

    const sets = allDocs();
    const inScope = sets.filter((x) => scope === "all" || x.flow.id === flowId);
    const hits = runDocs(inScope.flatMap((x) => x.docs), qTokens);

    // counts per field (node groups) for chips
    FIELDS_ALL.forEach((f) => {
      const subset = f.key === "all" ? hits : hits.filter((h) => h.d.field === f.key);
      res.byField[f.key] = new Set(subset.map((h) => h.d.flow.id + "/" + h.d.node.id)).size;
    });

    let filtered = field === "all" ? hits : hits.filter((h) => h.d.field === field);
    if (opts.dedupe) filtered = dedupe(filtered);
    res.groups = group(filtered, flowId, opts.sort || "score");
    res.total = filtered.length;

    if (scope === "flow") {
      const others = sets.filter((x) => x.flow.id !== flowId).flatMap((x) => x.docs);
      const oh = runDocs(others, qTokens).filter((h) => field === "all" || h.d.field === field);
      res.otherFlows = new Set(oh.map((h) => h.d.flow.id + "/" + h.d.node.id)).size;
    }
    return res;
  }

  // a {{var}} inside a message that matched anyway is the same place twice: keep the message, note the var
  function dedupe(hits) {
    const msgs = new Map();
    hits.forEach((h) => {
      if (h.d.field === "message" || h.d.field === "other") msgs.set(h.d.node.id + "\u0000" + h.d.text, h);
    });
    return hits.filter((h) => {
      if (h.d.field !== "variable" || h.d.context == null) return true;
      const host = msgs.get(h.d.node.id + "\u0000" + h.d.context);
      if (!host) return true;
      (host.match.vars = host.match.vars || []).push(h.d.text);
      return false;
    });
  }

  function rangesFor(text, q) {
    const all = tokens(parse(q).text);
    // single letters ("a" in "choose a reason") only highlight when they are the whole query
    const t = all.length > 1 ? all.filter((tok) => tok.length >= 2) : all;
    if (!t.length || !text) return [];
    // mark every occurrence of each word prefix, not just the first
    const { s, map } = norm(text);
    const out = [];
    const re = /[a-z0-9ऀ-ॿ₹]+/g;
    let w;
    while ((w = re.exec(s))) {
      for (const tok of t) {
        const k = w[0].startsWith(tok) ? 0 : tok.length >= 3 ? w[0].indexOf(tok) : -1;
        if (k >= 0) out.push([map[w.index + k], map[w.index + k + tok.length - 1] + 1]);
      }
    }
    return out.sort((a, b) => a[0] - b[0]);
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function mark(text, ranges) {
    if (!ranges || !ranges.length) return esc(text);
    let out = "";
    let i = 0;
    for (const [a, b] of ranges) {
      if (a < i) continue;
      out += esc(text.slice(i, a)) + "<mark>" + esc(text.slice(a, b)) + "</mark>";
      i = b;
    }
    return out + esc(text.slice(i));
  }

  /* ---------- recent searches: in memory, mirrored to localStorage when it works ---------- */
  const page = (location.pathname.split("/").pop() || "index").replace(/\.html?$/, "") || "index";
  let KEY = "chatflow-search:recent:" + page;
  let mem = null;
  const SEED = [
    { q: "return", field: "all" },
    { q: "{{order_id}}", field: "variable" },
    { q: "talk to us", field: "button" },
  ];
  const recent = {
    list() {
      if (!mem) {
        try {
          mem = JSON.parse(localStorage.getItem(KEY) || "null");
        } catch (e) {
          mem = null;
        }
        if (!Array.isArray(mem)) mem = SEED.slice();
      }
      return mem.slice();
    },
    add(entry) {
      if (!entry || !entry.q || !entry.q.trim()) return;
      const list = recent.list().filter((x) => !(x.q.toLowerCase() === entry.q.toLowerCase() && x.field === entry.field));
      list.unshift({ q: entry.q.trim(), field: entry.field || "all" });
      mem = list.slice(0, 5);
      try {
        localStorage.setItem(KEY, JSON.stringify(mem));
      } catch (e) {}
    },
    setKey(k) {
      KEY = "chatflow-search:recent:" + k;
      mem = null;
    },
    clear() {
      mem = [];
      try {
        localStorage.setItem(KEY, "[]");
      } catch (e) {}
    },
  };

  window.Search = { FIELDS, FIELDS_ALL, EXTRA_FIELDS, ALIASES, parse, query, rangesFor, mark, esc, fieldLabel, recent, tokens, flowOrder };
})();
