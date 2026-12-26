/* Round 2 of C, "Card with exits", inside today's builder. Plain JS, no dependencies.
   Needs tokens.css, builder.css (today's chrome), c2.css (the new steps and lines), flow2.js.

   Only the steps and the lines change. A "Before / After" switch draws today's pill and today's lines in the same
   places, so the two can be compared on the same flow. Steps sit by their top-left corner, as React Flow places them,
   so a wider step grows to the right exactly as it would in a saved flow.

   Skipping (round 2):
     a step with one way out   -> skip the whole step; chats go past it to the next step that is on
     a step with several exits -> choose which exits to skip; each skipped exit and its line turn into a ghost, and steps
                                  only that exit led to are marked as not reached. The last exit left on can't be
                                  skipped: the step offers to skip itself instead, so chats go straight through it.
*/
(function () {
  const P = {
    chat: "M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z",
    textResponse: "M2.5 4v3h5v12h3V7h5V4h-13zm19 5h-9v3h3v7h3v-7h3V9z",
    touch: "M9 11.24V7.5C9 6.12 10.12 5 11.5 5S14 6.12 14 7.5v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z",
    split: "M14 4l2.29 2.29-2.88 2.88 1.42 1.42 2.88-2.88L20 10V4h-6zm-4 0H4v6l2.29-2.29 4.71 4.7V20h2v-8.41l-5.29-5.3L10 4z",
    list: "M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z",
    schedule: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z",
    person: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
    star: "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
    tag: "M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z",
    exit: "M10.09 15.59 11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5c-1.11 0-2 .9-2 2v4h2V5h14v14H5v-4H3v4c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z",
    cart: "M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1.003 1.003 0 0 0 20 4H5.21l-.94-2H1z",
    sticky: "M19 3H4.99C3.89 3 3 3.9 3 5l.01 14c0 1.1.89 2 1.99 2h10l6-6V5c0-1.1-.9-2-2-2zM7 8h10v2H7V8zm5 6H7v-2h5v2zm2 5.5V14h5.5L14 19.5z",
    eye: "M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z",
    duplicate: "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
    rename: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
    ban: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9A7.902 7.902 0 0 1 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1A7.902 7.902 0 0 1 20 12c0 4.42-3.58 8-8 8z",
    trash: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
    error: "M11 15h2v2h-2zm0-8h2v6h-2zm.99-5C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z",
    warning: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
    goesTo: "M19 15l-6 6-1.42-1.42L15.17 16H4V4h2v10h9.17l-3.59-3.58L13 9l6 6z",
    start: "M8 5v14l11-7z",
    flag: "M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z",
    check: "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
    close: "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
    moon: "M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z",
    sun: "M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1z",
    back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
    bolt: "M7 2v11h3v9l7-12h-4l4-8z",
  };
  const TYPE_ICON = {
    "Basic Message": "chat", "Text Response": "textResponse", "Button Response": "touch", "List Response": "list",
    "If and Else Condition": "split", "Working Hours": "schedule", "Human Handover": "person", "CSAT Rating": "star",
    "Tag Assignment": "tag", "Exit Trigger": "exit", "Shopify Order Details": "cart", "Notes and Follow Up": "sticky",
  };
  const icon = (name, size = 18, cls = "") =>
    `<svg class="ic ${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"><path d="${P[name] || P.chat}"/></svg>`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const later = (f) => setTimeout(f, 0);
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const store = {
    get: (k) => { try { return localStorage.getItem("chatflow-steps:" + k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem("chatflow-steps:" + k, v); } catch (e) {} },
  };
  const params = new URLSearchParams(location.search);
  window.C2 = { icon, esc, P };
  // Round 3 (23 Dec, 13:14 call): neutral lines, the path into the selected step in primary blue, lighter switched-off
  // lines, curves only (straight into a bigger arrow), the type label kept when zoomed out, and Skip on each exit
  const R3 = window.C2_ROUND === 3;
  const ROUND = R3 ? 3 : 2;

  /* ---------- theme ---------- */
  const qTheme = params.get("theme");
  let theme = qTheme === "dark" || qTheme === "light" ? qTheme : store.get("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.documentElement.dataset.theme = theme;

  /* ---------- state ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let steps = clone(window.FLOW2.steps);
  let undoSnap = null;
  const qLook = params.get("look"), qLines = params.get("lines");
  const S = {
    selected: null, hover: null, renaming: null, locked: false, choosing: null, edge: null,
    look: qLook === "before" ? "before" : "after",
    lines: qLines === "square" || qLines === "curved" ? qLines : R3 ? store.get("c3-lines") || "square" : store.get("c2-lines") || "curved",
    scenario: params.get("scenario") || "edit",
    k: 1, tx: 0, ty: 0,
  };
  const byId = (id) => steps.find((s) => s.id === id);
  const typeName = (t) => t.replace("If and Else Condition", "If / else condition");
  const parentsOf = (id) => steps.filter((s) => s.outs.some((o) => o.to === id));
  const multi = (s) => s.outs.length > 1;
  const compact = (s) => s.outs.length > 4;
  const liveOuts = (s) => s.outs.filter((o) => !o.skipped);
  // What a step's exits are called, so the words match what the user built
  const noun = (s, n = 2) => {
    const one = s.type === "Button Response" ? "button" : s.type === "List Response" ? "row" : "branch";
    return n === 1 ? one : one === "branch" ? "branches" : one + "s";
  };
  // A skipped step carries on through its one exit that is still on (its only exit, for most steps)
  const viaOf = (s) => { const i = s.outs.findIndex((o) => !o.skipped); return i < 0 ? 0 : i; };
  const resolve = (s, seen = new Set()) => {
    if (!s) return null;
    if (!s.skipped) return s;
    if (seen.has(s.id)) return null;
    seen.add(s.id);
    const out = s.outs[viaOf(s)];
    return out && out.to ? resolve(byId(out.to), seen) : null;
  };
  const nextOf = (s) => { const o = s.outs[viaOf(s)]; return o && o.to ? resolve(byId(o.to)) : null; };
  const warnOf = (s) => {
    if (!s.skipped || !s.captures || !s.captures.length) return null;
    const used = steps.filter((o) => !o.skipped && o.uses && o.uses.some((u) => s.captures.includes(u)));
    if (!used.length) return null;
    const v = s.captures.find((c) => used.some((o) => o.uses.includes(c)));
    return { variable: v, steps: used };
  };
  // Steps no chat can reach while something is skipped. Value = why, for the tooltip.
  const unreached = () => {
    const st = steps.find((x) => x.start);
    const m = new Map();
    if (!st) return m;
    const seen = new Set([st.id]), q = [st];
    while (q.length) {
      const c = q.shift();
      const outs = c.skipped ? [c.outs[viaOf(c)]].filter(Boolean) : c.outs.filter((o) => !o.skipped);
      outs.forEach((o) => { if (o.to && !seen.has(o.to) && byId(o.to)) { seen.add(o.to); q.push(byId(o.to)); } });
    }
    steps.forEach((x) => {
      if (seen.has(x.id) || x.start) return;
      const ps = parentsOf(x.id);
      if (!ps.length) return;
      const by = ps.map((p) => { const o = p.outs.find((o) => o.to === x.id && o.skipped); return o ? `“${o.label}” on “${p.title}” is skipped` : p.skipped ? `“${p.title}” is skipped` : null; }).find(Boolean);
      m.set(x.id, by || "an earlier step or exit is skipped");
    });
    return m;
  };

  /* ---------- exit colours: one per exit, the handle, the button and the line share it ---------- */
  // A fixed set of theme colours, in order, instead of today's random rgba per handle. Condition branches keep their
  // meaning: green for Yes / Open, rose for No / Closed. The number on a compact chip and on its line's label means the
  // colour is never the only way to match them.
  const toneOf = (s, i) => {
    const o = s.outs[i];
    if (!multi(s)) return "";
    if (o.tone === "yes") return "x-yes";
    if (o.tone === "no") return "x-no";
    return "x" + (i % 5);
  };

  /* ---------- scenarios ---------- */
  const SCENARIOS = [
    ["edit", "Editing"],
    R3 ? ["exit", "An exit is selected: Skip or Delete"] : ["choose", "Choosing exits to skip"],
    ["last", "Skipping the last exit left"],
    ["line", "A line is selected"],
    ["debug", "Debug found problems"],
    ["find", "Find in flow: “order”"],
    ["play", "Play is on a step"],
    ["drop", "Drawing a new line"],
    ["locked", "Canvas locked"],
    ["dense", "A tight flow (rows 110 px apart)"],
  ];
  const scen = () => {
    const sc = S.scenario;
    return {
      errors: sc === "debug" ? { lookup: "Shopify isn't connected", not_found: "The message is empty" } : {},
      found: sc === "find" ? steps.filter((s) => /order/i.test(s.title + " " + s.outs.map((o) => o.label || "").join(" "))).map((s) => s.id) : null,
      foundCurrent: sc === "find" ? "lookup" : null,
      playing: sc === "play" ? "main_menu" : null,
      drop: sc === "drop" ? "handover" : null,
      unreached: unreached(),
    };
  };

  /* ---------- one step: AFTER (C, round 2) ---------- */
  const exitChip = (s, o, i, choosing) => {
    const label = o.label || "Next";
    const tip = `${i + 1}. ${label}${o.skipped ? " (skipped)" : ""}`;
    const cls = ["c2-x", toneOf(s, i), o.skipped ? "is-off" : "", compact(s) ? "is-compact" : ""].filter(Boolean).join(" ");
    const inner = compact(s)
      ? `<span class="c2-x-n">${o.skipped ? icon("ban", 10) : ""}${i + 1}</span>`
      : `<span class="c2-x-l">${o.skipped ? icon("ban", 12) : ""}${esc(label)}</span>`;
    const h = `<span class="h h-out ${toneOf(s, i)}${o.skipped ? " is-off" : ""}" data-out="${i}"></span>`;
    if (choosing) {
      return `<button type="button" class="${cls} is-choosable" data-chip="${i}" aria-pressed="${!!o.skipped}" aria-label="${esc(label)}: ${o.skipped ? "skipped, turn back on" : "skip"}" data-tip="${esc(o.skipped ? `Turn “${label}” back on` : `Skip “${label}”`)}">${inner}${h}</button>`;
    }
    if (R3) {
      const on = S.edge === s.id + ":" + i;
      return `<button type="button" class="${cls} is-pick${on ? " is-on" : ""}" data-chip="${i}" data-pick="${i}" aria-pressed="${on}" aria-label="${esc(label)}${o.skipped ? ", skipped" : ""}: Skip or Delete" data-tip="${esc(tip)}" tabindex="-1">${inner}${h}</button>`;
    }
    return `<span class="${cls}" data-chip="${i}" data-tip="${esc(tip)}" title="${esc(tip)}" tabindex="-1">${inner}${h}</span>`;
  };
  const afterStep = (s, ctx) => {
    const choosing = S.choosing === s.id;
    const off = s.outs.filter((o) => o.skipped);
    const flag = ctx.error
      ? `<span class="c2-flag st-err">${icon("error", 14)}Problem</span>`
      : s.skipped ? `<span class="c2-flag c2-flag-off">${icon("ban", 12)}Skipped</span>` : "";
    let note = "";
    if (ctx.error) note = `<div class="c2-note is-err">${icon("error", 13)}<span>${esc(ctx.error)}</span></div>`;
    else if (s.skipped) {
      const n = nextOf(s);
      note = `<div class="c2-note">${icon("goesTo", 13)}<span>${n ? `${s.start ? "Chats start at" : "Goes to"} <b>${esc(n.title)}</b>` : "Nothing comes next: the chat ends here"}</span></div>`;
      const w = warnOf(s);
      if (w) note += `<div class="c2-note is-warn">${icon("warning", 13)}<span><code>{{${esc(w.variable)}}}</code> stays empty</span></div>`;
    } else if (off.length && !choosing) {
      note = `<div class="c2-note">${icon("ban", 13)}<span>${off.length === 1 ? `“${esc(off[0].label)}” is skipped` : `${off.length} ${noun(s)} skipped`}</span></div>`;
    } else if (choosing) {
      note = `<div class="c2-note is-choose">${icon("ban", 13)}<span>Click the ${noun(s)} to skip</span></div>`;
    }
    const exits = multi(s)
      ? `<div class="c2-exits${compact(s) ? " is-compact" : ""}">${s.outs.map((o, i) => exitChip(s, o, i, choosing)).join("")}</div>`
      : "";
    return `<div class="st-box st-anchor c2-card${multi(s) ? " has-exits" : ""}${compact(s) ? " is-wide-" + s.outs.length : ""}">
        ${s.start ? `<span class="c2-badge c2-start">${icon("start", 11)}Start</span>` : ""}
        ${s.end ? `<span class="c2-badge c2-end">${icon("flag", 11)}End</span>` : ""}
        ${s.start ? "" : `<div class="st-hin"><span class="h h-in" data-in></span></div>`}
        <div class="c2-head">${icon(TYPE_ICON[s.type], 14)}<span class="c2-type">${esc(typeName(s.type))}</span>${flag}</div>
        <div class="c2-body"><span class="st-title c2-title" title="${esc(s.title)}">${esc(s.title)}</span>${note}</div>
        ${exits}
        ${!multi(s) && s.outs.length ? `<div class="st-hout"><span class="h h-out${s.skipped ? " is-off" : ""}" data-out="0"></span></div>` : ""}
      </div>`;
  };

  /* ---------- one step: BEFORE (today's pill, CustomDefaultNode) ---------- */
  const beforeStep = (s, ctx) => {
    const hs = s.outs.map((o, i) => `<span class="h0 ${multi(s) ? toneOf(s, i) : ""}" data-out="${i}"></span>`).join("");
    return `<div class="st-box st-anchor p0${s.outs.length > 5 ? " is-many" : ""}">
        <div class="p0-top">${s.start ? "" : `<span class="h0" data-in></span>`}${s.start ? `<span class="p0-label p0-start">START</span>` : ""}</div>
        <div class="p0-row">${icon(TYPE_ICON[s.type], 18)}<span class="st-title p0-title">${esc(s.title)}</span></div>
        <div class="p0-bottom">${hs}${s.end ? `<span class="p0-label p0-end">END</span>` : ""}</div>
      </div>`;
  };

  const stepClasses = (s, sc, extra = []) => {
    const c = ["st"];
    if (s.start) c.push("is-start");
    if (s.end) c.push("is-end");
    if (S.look === "after" && s.skipped) c.push("is-skipped");
    if (multi(s)) c.push("has-exits");
    if (S.selected === s.id) c.push("is-selected");
    if (S.choosing === s.id) c.push("is-choosing");
    if (S.renaming === s.id) c.push("is-renaming");
    if (sc.errors[s.id]) c.push("is-error");
    if (S.look === "after" && warnOf(s)) c.push("is-warn");
    if (sc.found) c.push(sc.found.includes(s.id) ? "is-found" : "is-dim");
    if (sc.foundCurrent === s.id) c.push("is-found-current");
    if (sc.playing === s.id) c.push("is-playing");
    if (sc.drop === s.id) c.push("is-drop");
    if (S.look === "after" && sc.unreached.has(s.id)) c.push("is-unreached");
    return c.concat(extra).join(" ");
  };
  const ariaFor = (s, sc) => {
    const off = s.outs.filter((o) => o.skipped);
    return [s.title, typeName(s.type), s.start && "start step", s.end && "ending step",
      multi(s) && `${s.outs.length} ${noun(s)}`, off.length && `${off.length} skipped`,
      s.skipped && "skipped", s.skipped && (nextOf(s) ? "chats go to " + nextOf(s).title : "the chat ends here"),
      warnOf(s) && "warning: a later step reads a value this step saves", sc.errors[s.id] && "problem: " + sc.errors[s.id],
      sc.unreached.has(s.id) && "no chat reaches it: " + sc.unreached.get(s.id)].filter(Boolean).join(", ");
  };

  /* ---------- page: today's builder (Builder chrome) around the canvas ---------- */
  const root = document.getElementById("app");
  root.innerHTML = window.BuilderChrome.html({
    flowName: window.FLOW2.name, used: steps.length,
    bar: `<div class="mk-title"><span class="mk-letter">C</span><span class="mk-name">Card with exits · round ${ROUND}</span></div>
      <div class="mk-seg" role="group" aria-label="Steps and lines"><button data-look="before" aria-pressed="false">Before (today)</button><button data-look="after" aria-pressed="true">After</button></div>
      ${R3 ? `<div class="mk-seg" role="group" aria-label="Line shape (Developer mode)" title="In the app this switch shows only in Developer mode"><button data-lines="square" aria-pressed="true">Square lines</button><button data-lines="curved" aria-pressed="false">Curved · Dev mode</button></div>` : `<div class="mk-seg" role="group" aria-label="Line shape"><button data-lines="curved" aria-pressed="true">Curved lines</button><button data-lines="square" aria-pressed="false">Today's lines</button></div>`}
      <nav class="mk-tabs" role="tablist" aria-label="View"><button role="tab" data-view="flow" aria-selected="true">Flow</button><button role="tab" data-view="states" aria-selected="false">Every state</button></nav>
      <span class="mk-grow"></span>
      <label class="mk-sel mk-flow-only"><span class="mk-hide-s">Show</span><select id="scenario">${SCENARIOS.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></label>
      <div class="mk-zoom mk-flow-only" role="group" aria-label="Zoom"><button data-zoom="fit">Fit</button><button data-zoom="1">100%</button><button data-zoom="0.4">40%</button></div>
      <button class="mk-theme" id="theme" type="button"></button>`,
  });
  const $ = (sel, el = root) => el.querySelector(sel);
  const cv = $("#cv"), world = $("#world"), stepsEl = $("#steps"), edgesEl = $("#edges"), overlay = $("#overlay");

  /* ---------- render ---------- */
  const render = () => {
    const sc = scen();
    cv.dataset.look = S.look;
    stepsEl.innerHTML = steps
      .map((s) => {
        const choosing = S.choosing === s.id;
        const why = sc.unreached.get(s.id);
        return `<div class="${stepClasses(s, sc)}" data-id="${s.id}" style="left:${s.x}px;top:${s.y}px" tabindex="0" role="${choosing ? "group" : "button"}" ${choosing ? "" : `aria-pressed="${S.selected === s.id}"`} aria-label="${esc(ariaFor(s, sc))}"${S.look === "after" && why ? ` title="No chat reaches this step: ${esc(why)}"` : ""}>${(S.look === "after" ? afterStep : beforeStep)(s, { error: sc.errors[s.id] || "" })}</div>`;
      })
      .join("");
    const s = S.selected && byId(S.selected);
    const ed = S.edge && S.edge.split(":");
    window.BuilderChrome.selection(root, s ? { label: esc(s.title), duplicate: !s.noDuplicate } : ed && byId(ed[0]) ? { label: esc(byId(ed[0]).outs[+ed[1]].label || "Line") } : null);
    later(() => { drawEdges(); placeOverlay(); window.BuilderChrome.minimap(root, steps, S, cv); });
  };

  /* ---------- lines ---------- */
  const curve = (a, b) => {
    if (!R3) { const dy = Math.max(40, Math.abs(b.y - a.y) / 2); return `M${a.x},${a.y} C${a.x},${a.y + dy} ${b.x},${b.y - dy} ${b.x},${b.y}`; }
    // Round 3: the last 18 px run straight down into the arrow, so the arrow never sits at an angle on the step
    const s0 = 6, s1 = 18, ay = a.y + s0, by = b.y - s1;
    const dy = Math.max(30, Math.abs(by - ay) / 2);
    return `M${a.x},${a.y} L${a.x},${ay} C${a.x},${ay + dy} ${b.x},${by - dy} ${b.x},${by} L${b.x},${b.y}`;
  };
  // Today's: React Flow's smooth step, bends half way down with rounded corners
  const square = (a, b) => {
    const my = b.y > a.y + 30 ? a.y + (b.y - a.y) / 2 : a.y + 20;
    const r = Math.min(8, Math.abs(b.x - a.x) / 2, Math.abs(my - a.y));
    if (Math.abs(b.x - a.x) < 1) return `M${a.x},${a.y} L${b.x},${b.y}`;
    const sx = b.x > a.x ? 1 : -1;
    if (b.y > a.y + 30) return `M${a.x},${a.y} L${a.x},${my - r} Q${a.x},${my} ${a.x + sx * r},${my} L${b.x - sx * r},${my} Q${b.x},${my} ${b.x},${my + r} L${b.x},${b.y}`;
    const ty = b.y - 20;
    return `M${a.x},${a.y} L${a.x},${my} L${a.x + sx * 40},${my} L${a.x + sx * 40},${ty} L${b.x},${ty} L${b.x},${b.y}`;
  };
  const drawEdges = () => {
    const wr = world.getBoundingClientRect();
    const k = S.k;
    const pt = (el) => { const r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2 - wr.left) / k, y: (r.top + r.height / 2 - wr.top) / k }; };
    const sc = scen();
    const after = S.look === "after";
    const shape = after ? S.lines : "square";
    const list = [];
    steps.forEach((s) => {
      s.outs.forEach((o, i) => {
        if (!o.to) return;
        const t = byId(o.to);
        if (!t) return;
        const sEl = stepsEl.querySelector(`[data-id="${s.id}"] [data-out="${i}"]`);
        const tEl = stepsEl.querySelector(`[data-id="${t.id}"] [data-in]`);
        if (!sEl || !tEl) return;
        const a = pt(sEl), b = pt(tEl);
        const id = s.id + ":" + i;
        const cls = ["e", after ? "e2" : "e0"];
        if (after) {
          if (multi(s) && !R3) cls.push(toneOf(s, i));
          if (o.skipped) cls.push("is-ghost");
          else if (s.skipped || t.skipped) cls.push("is-skip");
          if (sc.unreached.has(t.id) && !o.skipped) cls.push("is-unreached");
          // Round 3: selecting a step lights up the line(s) coming into it from its parent, as the app does today
          if (R3 && S.selected === t.id && !o.skipped && !s.skipped) cls.push("is-in");
        }
        if (S.edge === id) cls.push("is-sel");
        if (sc.found) cls.push("is-dim");
        list.push({ s, o, i, t, a, b, id, cls, d: shape === "curved" ? curve(a, b) : square(a, b) });
      });
    });
    const W = Math.max(...steps.map((s) => s.x)) + 900, H = Math.max(...steps.map((s) => s.y)) + 500;
    edgesEl.setAttribute("width", W); edgesEl.setAttribute("height", H);
    const mk = (e) => (!after ? (S.edge === e.id ? "a0s" : "a0")
      : R3 ? (S.edge === e.id || e.cls.includes("is-in") ? "ap" : e.o.skipped || e.cls.includes("is-skip") ? "ag" : "a2")
      : e.o.skipped ? "ag" : multi(e.s) ? "a" + toneOf(e.s, e.i) : "a2");
    // Round 3: curved lines get a bigger, notched arrowhead (about 15 px on a 3.5 px line, today 8 px); square keeps its own
    const big = R3 && after && shape === "curved";
    const mw = !after ? 2.6 : big ? 4.2 : 3;
    const defs = `<defs>${[["a0", "mk-0"], ["a0s", "mk-0s"], ["a2", "mk-2"], ["ag", "mk-g"], ["ap", "mk-p"], ...["x0", "x1", "x2", "x3", "x4", "x-yes", "x-no"].map((x) => ["a" + x, "mk-x " + x])]
      .map(([id, c]) => `<marker id="${id}" viewBox="0 0 10 10" refX="${big ? 7 : 8.5}" refY="5" markerWidth="${mw}" markerHeight="${mw}" markerUnits="strokeWidth" orient="auto-start-reverse"><path class="${c}" d="${big ? "M0,0.5 L10,5 L0,9.5 L2.2,5 z" : "M0,0 L10,5 L0,10 z"}"/></marker>`).join("")}</defs>`;
    edgesEl.innerHTML = defs + list.map((e) => `<path class="${e.cls.join(" ")}" d="${e.d}" data-edge="${e.id}" marker-end="url(#${mk(e)})"/>`).join("")
      // the path into the selected step also carries dashes moving towards it, as React Flow's animated edge does today
      + (R3 ? list.filter((e) => e.cls.includes("is-in") && S.edge !== e.id).map((e) => `<path class="e-flow" d="${e.d}"/>`).join("") : "")
      + list.map((e) => `<path class="e-hit" d="${e.d}" data-edge="${e.id}"><title>${esc(e.s.title)} → ${esc(e.t.title)}${e.o.label ? ` (${esc(e.o.label)})` : ""}</title></path>`).join("");
    // Labels: today every button line carries its text. After: only steps too crowded for words on the card (5+ exits)
    // put the words on the line, with the chip's number; each label slides along its own line until it is clear.
    const placed = [];
    let labels = "";
    list.forEach((e) => {
      if (!e.o.label) return;
      if (after && !compact(e.s)) return;
      const path = edgesEl.querySelector(`path.e[data-edge="${e.id}"]`);
      const len = path.getTotalLength();
      const text = (after ? `${e.i + 1}  ` : "") + (after && e.o.label.length > 20 ? e.o.label.slice(0, 19).trimEnd() + "…" : e.o.label);
      const w = text.length * 6.1 + (after ? 26 : 16), h = 20;
      // Try spots along the line, nearest the middle first; take the first that's clear, else the least covered
      const overlap = (bx) => placed.reduce((sum, q) => sum + Math.max(0, Math.min(bx.x + bx.w + 4, q.x + q.w) - Math.max(bx.x, q.x - 4)) * Math.max(0, Math.min(bx.y + bx.h + 3, q.y + q.h) - Math.max(bx.y, q.y - 3)), 0);
      let p, box, best = Infinity;
      for (const tt of after ? [0.45, 0.55, 0.35, 0.65, 0.28, 0.72, 0.22, 0.8, 0.86, 0.15] : [0.5]) {
        const q = path.getPointAtLength(len * tt);
        const bx = { x: q.x - w / 2, y: q.y - h / 2, w, h };
        const o = overlap(bx);
        if (o < best) { best = o; p = q; box = bx; }
        if (o === 0) break;
      }
      placed.push(box);
      const cls = ["el", after ? "el2" : "el0", after ? toneOf(e.s, e.i) : "", R3 && after ? "is-pick" : "", R3 && after && e.cls.includes("is-in") ? "is-in" : "", e.o.skipped && after ? "is-ghost" : "", sc.found ? "is-dim" : "", S.edge === e.id ? "is-sel" : ""].filter(Boolean).join(" ");
      labels += `<g class="${cls}" transform="translate(${p.x},${p.y})" data-edge="${e.id}"><title>${e.i + 1}. ${esc(e.o.label)}${e.o.skipped ? " (skipped)" : ""}</title><rect x="${-w / 2}" y="-10" width="${w}" height="20" rx="${after ? 10 : 4}"/>${after ? (R3 && e.o.skipped ? `<g transform="translate(${-w / 2 + 5},-6) scale(0.5)"><path class="el-ban" d="${P.ban}"/></g>` : `<circle cx="${-w / 2 + 11}" cy="0" r="4.5"/>`) : ""}<text x="${after ? -w / 2 + 20 : 0}" text-anchor="${after ? "start" : "middle"}" y="4">${esc(text)}</text></g>`;
    });
    if (R3 && after) {
      list.forEach((e) => {
        if (!e.o.skipped || compact(e.s)) return;
        const path = edgesEl.querySelector(`path.e[data-edge="${e.id}"]`);
        const q = path.getPointAtLength(path.getTotalLength() * 0.5);
        labels += `<g class="e-ban" transform="translate(${q.x},${q.y})" data-edge="${e.id}"><title>“${esc(e.o.label)}” is skipped</title><circle r="10"/><g transform="translate(-7,-7) scale(0.5833)"><path d="${P.ban}"/></g></g>`;
      });
    }
    edgesEl.insertAdjacentHTML("beforeend", labels);
    placeEdgeBar(list);
  };

  /* ---------- pan, zoom ---------- */
  const applyT = () => {
    world.style.transform = `translate(${S.tx}px, ${S.ty}px) scale(${S.k})`;
    cv.dataset.far = S.k < 0.6 ? "1" : "0";
    cv.dataset.tiny = S.k < 0.3 ? "1" : "0";
    const zt = $("#zoomtag"); zt && (zt.textContent = Math.round(S.k * 100) + "%");
    placeOverlay();
    window.BuilderChrome.minimap && window.BuilderChrome.minimap(root, steps, S, cv);
  };
  const bounds = () => {
    const xs = steps.map((s) => s.x), ys = steps.map((s) => s.y);
    return { x0: Math.min(...xs) - 30, x1: Math.max(...xs) + 400, y0: Math.min(...ys) - 50, y1: Math.max(...ys) + 120 };
  };
  const zoomTo = (k, cx, cy) => {
    const r = cv.getBoundingClientRect();
    cx = cx ?? r.width / 2; cy = cy ?? r.height / 2;
    k = Math.min(1.6, Math.max(0.25, k));
    const wx = (cx - S.tx) / S.k, wy = (cy - S.ty) / S.k;
    S.k = k; S.tx = cx - wx * k; S.ty = cy - wy * k;
    applyT(); later(drawEdges);
  };
  const fit = () => {
    const r = cv.getBoundingClientRect(), b = bounds();
    const k = Math.min(1, Math.max(0.25, Math.min((r.width - 40) / (b.x1 - b.x0), (r.height - 90) / (b.y1 - b.y0))));
    S.k = k; S.tx = (r.width - (b.x1 - b.x0) * k) / 2 - b.x0 * k; S.ty = 30 - b.y0 * k;
    applyT(); later(drawEdges);
  };
  const center = (id, k) => {
    const s = byId(id); if (!s) return;
    const r = cv.getBoundingClientRect();
    if (k) S.k = k;
    const el = stepsEl.querySelector(`[data-id="${id}"]`);
    const w = el ? el.offsetWidth : 240;
    S.tx = r.width / 2 - (s.x + w / 2) * S.k; S.ty = r.height * 0.42 - s.y * S.k;
    applyT(); later(drawEdges);
  };

  let drag = null;
  cv.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".tb, .pop, .cv-ui, .toast, input, .c2-x.is-choosable, .c2-x.is-pick")) return;
    const st = e.target.closest(".cv-steps .st");
    const ed = !st && e.target.closest("[data-edge]");
    drag = { x: e.clientX, y: e.clientY, tx: S.tx, ty: S.ty, st: st && st.dataset.id, edge: ed && ed.dataset.edge, moved: false, sx: st && byId(st.dataset.id).x, sy: st && byId(st.dataset.id).y };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointermove", (e) => {
    if (!drag) {
      const chip = e.target.closest && e.target.closest(".c2-x[data-tip]");
      if (chip) showTip(chip); else if (tipEl && tipEl.dataset.chip) hideTip();
      return;
    }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    if (drag.st && !S.locked && S.renaming !== drag.st) {
      const s = byId(drag.st); s.x = Math.round(drag.sx + dx / S.k); s.y = Math.round(drag.sy + dy / S.k);
      const el = stepsEl.querySelector(`[data-id="${s.id}"]`); el.style.left = s.x + "px"; el.style.top = s.y + "px";
      el.classList.add("is-dragging"); hideTip();
      drawEdges(); placeOverlay();
    } else if (!drag.st || S.locked) { S.tx = drag.tx + dx; S.ty = drag.ty + dy; applyT(); }
  });
  cv.addEventListener("pointerup", (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    stepsEl.querySelectorAll(".is-dragging").forEach((el) => el.classList.remove("is-dragging"));
    if (d.moved) { window.BuilderChrome.minimap && window.BuilderChrome.minimap(root, steps, S, cv); return; }
    if (d.st) select(d.st, false);
    else if (d.edge) selectEdge(d.edge);
    else if (!e.target.closest(".tb, .pop")) select(null);
  });
  cv.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = cv.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoomTo(S.k * Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top);
    else { S.tx -= e.deltaX; S.ty -= e.deltaY; applyT(); }
  }, { passive: false });
  cv.addEventListener("dblclick", (e) => {
    const t = e.target.closest(".st-title"), st = e.target.closest(".cv-steps .st");
    if (t && st && !S.locked) startRename(st.dataset.id);
  });
  // Choosing exits: a click on a chip skips it or turns it back on
  stepsEl.addEventListener("click", (e) => {
    const pick = e.target.closest(".c2-x.is-pick");
    if (pick) { e.stopPropagation(); const sid = pick.closest(".st").dataset.id, id = sid + ":" + pick.dataset.pick; S.edge === id && S.edgeAt === "chip" ? selectEdge(null) : selectEdge(id, "chip"); return; }
    const chip = e.target.closest(".c2-x.is-choosable");
    if (!chip) return;
    e.stopPropagation();
    toggleExit(chip.closest(".st").dataset.id, +chip.dataset.chip, chip);
  });

  /* ---------- selection ---------- */
  const select = (id, focus = true) => {
    if (S.renaming && S.renaming !== id) commitRename();
    if (pop) closePop();
    if (S.choosing && S.choosing !== id) S.choosing = null;
    S.edge = null; S.edgeAt = null;
    S.selected = id;
    render();
    if (id && focus) later(() => focusStep(id));
  };
  const selectEdge = (id, at) => {
    if (S.renaming) commitRename();
    if (pop) closePop();
    S.choosing = null; S.selected = null; S.edge = id; S.edgeAt = at || "line";
    render();
    later(() => { const b = overlay.querySelector(".eb .tb-b"); b && b.focus({ preventScroll: true }); });
  };

  const ACTIONS = (s) => {
    const locked = S.locked, lockTip = "Unlock the canvas to change steps";
    const m = multi(s) && !s.skipped;
    return [
      s.sends && { id: "preview", label: "Preview", icon: "eye", text: true, tip: "See what the customer gets" },
      { id: "duplicate", icon: "duplicate", tip: locked ? lockTip : s.noDuplicate ? "An Exit trigger step can't be duplicated" : "Duplicate", disabled: locked || s.noDuplicate, key: isMac ? "⌘D" : "Ctrl D" },
      { id: "rename", icon: "rename", tip: locked ? lockTip : "Rename", disabled: locked, key: "F2" },
      !(R3 && m) && { id: "skip", icon: "ban", label: m ? `Skip ${noun(s)}` : "Skip this step",
        tip: locked ? lockTip : m ? (S.choosing === s.id ? "Done choosing" : `Choose ${noun(s)} to skip`) : s.skipped ? "Turn back on" : "Skip this step",
        disabled: locked, pressed: m ? S.choosing === s.id : !!s.skipped, key: "S" },
      { id: "delete", icon: "trash", tip: locked ? lockTip : "Delete", disabled: locked, danger: true, key: isMac ? "⌫" : "Del" },
    ].filter(Boolean);
  };
  const toolbarHtml = (s, staticMode) => {
    // Today: no quick actions, only the Preview chip beside the selected step (StepPreviewButton)
    if (S.look === "before") return s.sends ? `<div class="tb is-before${staticMode ? " is-static" : ""}" data-for="${s.id}"><button type="button" class="pv-chip tb-b" data-act="preview" aria-label="Preview">${icon("eye", 18)}<span>Preview</span></button></div>` : `<div class="tb" hidden data-for="${s.id}"></div>`;
    const acts = ACTIONS(s);
    const choose = S.choosing === s.id;
    return `<div class="tb${staticMode ? " is-static" : ""}${choose ? " is-choosing" : ""}" role="toolbar" aria-label="${esc(s.title)}: quick actions" data-for="${s.id}">${acts
      .map((a, i) => {
        const sep = a.id === "duplicate" && acts[0].id === "preview" ? `<span class="tb-sep" aria-hidden="true"></span>` : "";
        return `${sep}<button type="button" class="tb-b${a.text ? " has-text" : ""}${a.danger ? " is-danger" : ""}${a.pressed ? " is-on" : ""}" data-act="${a.id}" ${a.disabled ? 'aria-disabled="true"' : ""} ${a.id === "skip" ? `aria-pressed="${!!a.pressed}"` : ""} aria-label="${esc(a.label || a.tip)}" data-tip="${esc(a.tip)}" data-key="${a.key || ""}" tabindex="${i === 0 ? 0 : -1}">${icon(a.icon, 18)}${a.text ? `<span>${a.label}</span>` : ""}</button>`;
      })
      .join("")}${choose ? `<span class="tb-sep" aria-hidden="true"></span><span class="tb-hint">Click the ${noun(s)} to skip</span><button type="button" class="tb-done" data-act="done">Done</button>` : ""}${R3 && multi(s) && !s.skipped ? `<span class="tb-sep" aria-hidden="true"></span><span class="tb-hint is-soft">Click a ${noun(s, 1)} to skip or delete it</span>` : ""}</div>`;
  };
  const sig = (s) => [s.skipped, S.locked, s.sends, s.outs.length, s.title, S.choosing === s.id, S.look].join();
  const placeOverlay = () => {
    const s = S.selected && byId(S.selected);
    let tb = overlay.querySelector(".tb:not(.eb)");
    if (!s || S.renaming === s.id) { tb && tb.remove(); if (!s) hideTip(); placePop(); return; }
    const el = stepsEl.querySelector(`[data-id="${s.id}"]`);
    if (!el) return;
    if (!tb || tb.dataset.for !== s.id || tb.dataset.sig !== sig(s)) {
      tb && tb.remove();
      overlay.insertAdjacentHTML("beforeend", toolbarHtml(s));
      tb = overlay.querySelector(".tb:not(.eb)");
      tb.dataset.sig = sig(s);
    }
    const cr = cv.getBoundingClientRect();
    const r = (el.querySelector(".st-anchor") || el).getBoundingClientRect();
    const tw = tb.offsetWidth, th = tb.offsetHeight;
    tb.hidden = r.right < cr.left || r.left > cr.right || r.bottom < cr.top || r.top > cr.bottom;
    let left = r.left + r.width / 2 - cr.left - tw / 2;
    left = Math.max(8, Math.min(cr.width - tw - 8, left));
    let top = r.top - cr.top - th - (s.start || s.end ? 26 : 12);
    if (top < 8) top = r.bottom - cr.top + 22;
    if (S.look === "before") { left = r.right - cr.left + 12; top = r.top - cr.top + r.height / 2 - th / 2; if (!s.sends) tb.hidden = true; }
    tb.style.left = left + "px"; tb.style.top = top + "px";
    placePop();
  };
  // A selected line: Delete, as today, plus Skip when the line leaves a step with several exits
  const placeEdgeBar = (list) => {
    overlay.querySelectorAll(".eb").forEach((n) => n.remove());
    if (!S.edge) return;
    const e = list.find((x) => x.id === S.edge);
    if (!e) return;
    const path = edgesEl.querySelector(`path.e[data-edge="${e.id}"]`);
    const p = path.getPointAtLength(path.getTotalLength() * 0.62);
    const wr = world.getBoundingClientRect(), cr = cv.getBoundingClientRect();
    let x = wr.left - cr.left + p.x * S.k, y = wr.top - cr.top + p.y * S.k;
    const chipEl = R3 && S.edgeAt === "chip" && stepsEl.querySelector(`[data-id="${e.s.id}"] [data-pick="${e.i}"]`);
    // Picked on the card: the bar sits above the card, lined up with that exit, so it never hides the step's name
    if (chipEl) { const r = chipEl.getBoundingClientRect(), c = chipEl.closest(".st-box").getBoundingClientRect(); x = r.left - cr.left + r.width / 2; y = c.top - cr.top - (e.s.start || e.s.end ? 14 : 0); }
    const lockTip = "Unlock the canvas to change lines";
    const canSkip = S.look === "after" && multi(e.s) && !e.s.skipped;
    if (R3 && S.look === "after") {
      const lbl = e.o.label ? `“${esc(e.o.label.length > 26 ? e.o.label.slice(0, 25).trimEnd() + "…" : e.o.label)}”` : "This line";
      overlay.insertAdjacentHTML("beforeend", `<div class="tb eb is-r3" role="toolbar" aria-label="${esc(e.o.label || "Line")}: from ${esc(e.s.title)} to ${esc(e.t.title)}" data-edge="${e.id}">
        <span class="eb-name">${multi(e.s) ? `<b>${e.i + 1}</b>` : ""}${lbl}</span><span class="tb-sep" aria-hidden="true"></span>
        ${canSkip ? `<button type="button" class="tb-b has-text${e.o.skipped ? " is-on" : ""}" data-eact="skip" aria-pressed="${!!e.o.skipped}" ${S.locked ? 'aria-disabled="true"' : ""} data-tip="${S.locked ? lockTip : e.o.skipped ? "Chats can take it again" : `Leave it out of the message; chats can't take it`}" data-key="S">${icon("ban", 18)}<span>${e.o.skipped ? "Turn back on" : "Skip"}</span></button>` : ""}
        <button type="button" class="tb-b has-text is-danger" data-eact="delete" ${S.locked ? 'aria-disabled="true"' : ""} data-tip="${S.locked ? lockTip : `Delete the line. The ${multi(e.s) ? noun(e.s, 1) : "step"} stays; change it in the editor.`}" data-key="${isMac ? "⌫" : "Del"}">${icon("trash", 18)}<span>Delete</span></button></div>`);
      const eb = overlay.querySelector(".eb");
      eb.style.left = Math.max(8, Math.min(cr.width - eb.offsetWidth - 8, x - eb.offsetWidth / 2)) + "px";
      eb.style.top = Math.max(8, y - eb.offsetHeight - (chipEl ? 12 : 10)) + "px";
      return;
    }
    overlay.insertAdjacentHTML("beforeend", `<div class="tb eb" role="toolbar" aria-label="Line from ${esc(e.s.title)}${e.o.label ? ` (${esc(e.o.label)})` : ""} to ${esc(e.t.title)}" data-edge="${e.id}">
      ${canSkip ? `<button type="button" class="tb-b${e.o.skipped ? " is-on" : ""}" data-eact="skip" aria-pressed="${!!e.o.skipped}" ${S.locked ? 'aria-disabled="true"' : ""} aria-label="${e.o.skipped ? "Turn back on" : `Skip this ${noun(e.s, 1)}`}" data-tip="${S.locked ? lockTip : e.o.skipped ? `Turn “${esc(e.o.label)}” back on` : `Skip “${esc(e.o.label)}”`}">${icon("ban", 18)}</button>` : ""}
      <button type="button" class="tb-b is-danger" data-eact="delete" ${S.locked ? 'aria-disabled="true"' : ""} aria-label="Delete line" data-tip="${S.locked ? lockTip : "Delete line"}" data-key="${isMac ? "⌫" : "Del"}">${icon("trash", 18)}</button></div>`);
    const eb = overlay.querySelector(".eb");
    eb.style.left = Math.max(8, Math.min(cr.width - eb.offsetWidth - 8, x - eb.offsetWidth / 2)) + "px";
    eb.style.top = Math.max(8, y - eb.offsetHeight - 10) + "px";
  };

  // Tooltips, MUI-like: quick actions, line actions, and the full text of an exit chip
  let tipEl = null;
  const showTip = (btn) => {
    const t = btn.dataset.tip; if (!t) return;
    if (tipEl && tipEl._for === btn) return;
    hideTip();
    const cr = cv.getBoundingClientRect(), r = btn.getBoundingClientRect();
    tipEl = document.createElement("div");
    tipEl.className = "tip"; tipEl.setAttribute("role", "tooltip"); tipEl.id = "tip"; tipEl._for = btn;
    if (btn.classList.contains("c2-x")) tipEl.dataset.chip = "1";
    tipEl.innerHTML = `${esc(t)}${btn.dataset.key ? `<kbd>${esc(btn.dataset.key)}</kbd>` : ""}`;
    overlay.appendChild(tipEl);
    const w = tipEl.offsetWidth;
    let left = Math.max(6, Math.min(cr.width - w - 6, r.left + r.width / 2 - cr.left - w / 2));
    let top = r.top - cr.top - tipEl.offsetHeight - 8;
    if (top < 4) top = r.bottom - cr.top + 8;
    tipEl.style.left = left + "px"; tipEl.style.top = top + "px";
    btn.setAttribute("aria-describedby", "tip");
  };
  const hideTip = () => { if (tipEl) { tipEl._for && tipEl._for.removeAttribute("aria-describedby"); tipEl.remove(); tipEl = null; } };
  overlay.addEventListener("pointerover", (e) => { const b = e.target.closest(".tb-b"); if (b) showTip(b); });
  overlay.addEventListener("pointerout", (e) => { if (e.target.closest(".tb-b")) hideTip(); });
  root.addEventListener("focusin", (e) => { const b = e.target.closest(".tb-b, .c2-x.is-choosable"); if (b) showTip(b); });
  root.addEventListener("focusout", (e) => { if (e.target.closest(".tb-b, .c2-x.is-choosable")) hideTip(); });

  overlay.addEventListener("click", (e) => {
    const b = e.target.closest(".tb-b, .tb-done");
    if (b && b.closest(".eb")) {
      hideTip();
      if (b.getAttribute("aria-disabled") === "true") { showTip(b); return; }
      const [sid, i] = S.edge.split(":");
      if (b.dataset.eact === "delete") deleteEdge(sid, +i);
      if (b.dataset.eact === "skip") toggleExit(sid, +i, null, true);
      return;
    }
    if (b) { hideTip(); if (b.getAttribute("aria-disabled") === "true") { showTip(b); return; } act(b.dataset.act, b.closest(".tb").dataset.for); return; }
    const p = e.target.closest("[data-pop]");
    if (p) popAction(p.dataset.pop);
  });
  overlay.addEventListener("keydown", (e) => {
    const tb = e.target.closest(".tb");
    if (tb) {
      const bs = [...tb.querySelectorAll(".tb-b, .tb-done")];
      const i = bs.indexOf(e.target);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const n = bs[(i + (e.key === "ArrowRight" ? 1 : -1) + bs.length) % bs.length];
        bs.forEach((b) => (b.tabIndex = -1)); n.tabIndex = 0; n.focus();
      } else if (e.key === "Escape" || (e.key === "Tab" && e.shiftKey && !tb.classList.contains("eb"))) {
        e.preventDefault();
        if (tb.classList.contains("eb")) { S.edge = null; drawEdges(); cv.focus({ preventScroll: true }); }
        else { if (S.choosing) { S.choosing = null; render(); } focusStep(tb.dataset.for); }
      } else if ((e.key === "s" || e.key === "S") && tb.classList.contains("eb")) {
        const b = tb.querySelector('[data-eact="skip"]'); if (b) { e.preventDefault(); b.click(); }
      } else if ((e.key === "Delete" || e.key === "Backspace") && tb.classList.contains("eb")) {
        e.preventDefault(); const [sid, j] = S.edge.split(":"); if (!S.locked) deleteEdge(sid, +j);
      }
    }
    if (e.target.closest(".pop") && e.key === "Escape") { e.preventDefault(); popAction("cancel"); }
  });
  const focusStep = (id) => { const el = id && stepsEl.querySelector(`[data-id="${id}"]`); el && el.focus({ preventScroll: true }); };

  /* ---------- actions ---------- */
  const snapshot = () => { undoSnap = clone(steps); };
  const act = (a, id) => {
    const s = byId(id); if (!s) return;
    if (a === "done") { S.choosing = null; render(); focusStep(id); return; }
    if (a === "preview") {
      const off = s.outs.filter((o) => o.skipped);
      toast(`Preview opens the phone for <b>${esc(s.title)}</b>, as today.${off.length ? ` The customer gets ${s.outs.length - off.length} of ${s.outs.length} ${noun(s)}: ${off.map((o) => `“${esc(o.label)}”`).join(", ")} ${off.length === 1 ? "is" : "are"} left out.` : ""}`);
      return;
    }
    if (a === "duplicate") {
      snapshot();
      const copy = clone(s);
      copy.id = s.id + "_copy" + Math.floor(Math.random() * 1000);
      copy.title = s.title + " (copy)"; copy.start = false; copy.skipped = false; copy.outs = copy.outs.map((o) => ({ label: o.label, tone: o.tone, to: null }));
      copy.x = s.x + 40; copy.y = s.y + 60;
      steps.push(copy);
      select(copy.id);
      toast(`Duplicated <b>${esc(s.title)}</b>. The copy isn't linked yet.`, true);
    }
    if (a === "rename") startRename(id);
    if (a === "skip") {
      if (multi(s) && !s.skipped) { S.choosing = S.choosing === id ? null : id; S.selected = id; render(); if (S.choosing) later(() => { const c = stepsEl.querySelector(`[data-id="${id}"] .c2-x.is-choosable`); c && c.focus({ preventScroll: true }); }); return; }
      setSkip(s, !s.skipped);
    }
    if (a === "delete") {
      snapshot();
      steps.forEach((o) => o.outs.forEach((x) => { if (x.to === id) x.to = null; }));
      steps = steps.filter((o) => o.id !== id);
      S.selected = null; S.choosing = null; render();
      toast(`Deleted <b>${esc(s.title)}</b>.`, true);
      cv.focus({ preventScroll: true });
    }
  };
  const setSkip = (s, on) => {
    snapshot();
    s.skipped = on; S.choosing = null;
    render();
    // No message after a skip (Ankit, 23 Dec): the card, its lines and the bar already show it. ⌘/Ctrl+Z undoes it
    clearToast();
    focusStep(s.id);
  };
  const toggleExit = (sid, i, chip, fromLine) => {
    const s = byId(sid); if (!s || S.locked) return;
    const o = s.outs[i];
    if (!o.skipped && liveOuts(s).length === 1) { openLastPop(s, i, chip); return; }
    snapshot();
    o.skipped = !o.skipped;
    render();
    clearToast();
    later(() => {
      if (fromLine) { S.edge = sid + ":" + i; render(); later(() => { const b = overlay.querySelector(".eb .tb-b"); b && b.focus({ preventScroll: true }); }); return; const b = overlay.querySelector(".eb .tb-b"); b && b.focus({ preventScroll: true }); return; }
      const c = stepsEl.querySelector(`[data-id="${sid}"] [data-chip="${i}"]`); c && c.focus({ preventScroll: true });
    });
  };
  const deleteEdge = (sid, i) => {
    const s = byId(sid); if (!s) return;
    snapshot();
    const t = byId(s.outs[i].to);
    s.outs[i].to = null; S.edge = null;
    render();
    toast(`Deleted the line from <b>${esc(s.title)}</b>${s.outs[i].label ? ` (“${esc(s.outs[i].label)}”)` : ""} to <b>${esc(t ? t.title : "")}</b>.`, true);
    cv.focus({ preventScroll: true });
  };

  // The last exit left on: skipping it would leave chats nowhere to go. Offer to skip the step itself instead, so
  // chats go straight through it along that exit.
  let pop = null;
  const openLastPop = (s, i, chip) => {
    closePop();
    pop = { id: s.id, i };
    const o = s.outs[i];
    const n = o.to ? resolve(byId(o.to)) : null;
    overlay.insertAdjacentHTML("beforeend", `<div class="pop" role="dialog" aria-modal="false" aria-labelledby="pop-h">
      <h2 id="pop-h">“${esc(o.label)}” is the last ${noun(s, 1)} on</h2>
      <p>If it's skipped too, chats would have nowhere to go from <b>${esc(s.title)}</b>.</p>
      <p>Skip the whole step instead? It sends nothing, and chats go straight to <b>${esc(n ? n.title : "the end")}</b>.</p>
      ${s.captures && s.captures.length ? `<p class="pop-warn">It saves <code>{{${esc(s.captures[0])}}}</code>. While it's skipped, that stays empty.</p>` : ""}
      <div class="pop-act"><button type="button" class="bd-btn bd-btn-text" data-pop="cancel">Keep it on</button><button type="button" class="bd-btn bd-btn-primary" data-pop="ok">${icon("ban", 16)}Skip the step</button></div>
    </div>`);
    later(() => { placePop(); const b = overlay.querySelector(".pop [data-pop='cancel']"); b && b.focus({ preventScroll: true }); });
  };
  const placePop = () => {
    const p = overlay.querySelector(".pop");
    if (!p || !pop) return;
    const el = stepsEl.querySelector(`[data-id="${pop.id}"] .st-box`);
    if (!el) return;
    const cr = cv.getBoundingClientRect(), r = el.getBoundingClientRect();
    const pw = p.offsetWidth, ph = p.offsetHeight;
    const right = r.right - cr.left + 16, left = r.left - cr.left - pw - 16;
    let x = right + pw <= cr.width - 8 ? right : left >= 8 ? left : Math.max(8, (cr.width - pw) / 2);
    let y = Math.max(8, Math.min(cr.height - ph - 8, r.top - cr.top + r.height / 2 - ph / 2));
    if (right + pw > cr.width - 8 && left < 8) y = Math.min(cr.height - ph - 8, r.bottom - cr.top + 24);
    p.style.left = x + "px"; p.style.top = y + "px";
  };
  const closePop = () => { overlay.querySelectorAll(".pop").forEach((n) => n.remove()); pop = null; };
  const popAction = (a) => {
    if (!pop) return;
    const s = byId(pop.id), i = pop.i;
    closePop();
    if (a === "ok") setSkip(s, true);
    else later(() => { const c = stepsEl.querySelector(`[data-id="${s.id}"] [data-chip="${i}"]`); (c || stepsEl.querySelector(`[data-id="${s.id}"]`)).focus({ preventScroll: true }); });
  };

  /* ---------- toasts ---------- */
  const clearToast = () => { $("#toasts").innerHTML = ""; };
  const undoLast = () => { if (undoSnap) { steps = undoSnap; undoSnap = null; S.renaming = null; S.choosing = null; S.edge = null; if (S.selected && !byId(S.selected)) S.selected = null; render(); } clearToast(); };
  const toast = (html, undo) => {
    const box = $("#toasts");
    box.innerHTML = `<div class="toast"><span>${html}</span>${undo ? `<button type="button" class="toast-undo">Undo</button>` : ""}<button type="button" class="toast-x" aria-label="Dismiss">${icon("close", 16)}</button></div>`;
    const t = box.firstChild;
    const u = t.querySelector(".toast-undo");
    u && u.addEventListener("click", undoLast);
    t.querySelector(".toast-x").addEventListener("click", () => (box.innerHTML = ""));
    const arm = () => { clearTimeout(toast.t); toast.t = setTimeout(() => { if (box.firstChild === t) box.innerHTML = ""; }, 10000); };
    t.addEventListener("pointerenter", () => clearTimeout(toast.t)); t.addEventListener("focusin", () => clearTimeout(toast.t));
    t.addEventListener("pointerleave", arm); t.addEventListener("focusout", arm);
    arm();
  };

  /* ---------- rename ---------- */
  const startRename = (id) => {
    const s = byId(id); if (!s || S.locked) return;
    S.selected = id; S.renaming = id; S.choosing = null; render();
    later(() => {
      const t = stepsEl.querySelector(`[data-id="${id}"] .st-title`);
      if (!t) return;
      t.innerHTML = `<input class="st-input" aria-label="Step name" maxlength="80" value="${esc(s.title)}">`;
      const inp = t.querySelector("input");
      inp.focus(); inp.select();
      inp.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter") { e.preventDefault(); commitRename(); }
        if (e.key === "Escape") { e.preventDefault(); S.renaming = null; render(); focusStep(id); }
      });
      inp.addEventListener("pointerdown", (e) => e.stopPropagation());
      inp.addEventListener("blur", () => setTimeout(() => S.renaming === id && commitRename(), 0));
      placeOverlay();
    });
  };
  const commitRename = () => {
    const id = S.renaming; if (!id) return;
    const inp = stepsEl.querySelector(`[data-id="${id}"] .st-input`);
    const s = byId(id);
    const v = inp ? inp.value.trim() : s.title;
    S.renaming = null;
    if (v && v !== s.title) { snapshot(); s.title = v; toast(`Renamed to <b>${esc(v)}</b>.`, true); }
    render(); focusStep(id);
  };

  /* ---------- keyboard ---------- */
  cv.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && e.target.tagName !== "INPUT") { if (undoSnap) { e.preventDefault(); undoLast(); } return; }
    if (e.target.tagName === "INPUT" || e.target.closest(".tb, .pop")) return;
    const pk = R3 && e.target.closest(".c2-x.is-pick");
    if (pk) {
      const all = [...pk.parentElement.querySelectorAll(".c2-x")], i = all.indexOf(pk);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length].focus(); }
      if (e.key === "Escape") { e.preventDefault(); selectEdge(null); focusStep(pk.closest(".st").dataset.id); }
      return;
    }
    const chip = e.target.closest(".c2-x.is-choosable");
    if (chip) {
      const all = [...chip.parentElement.querySelectorAll(".c2-x")], i = all.indexOf(chip);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); const n = all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length]; n.focus(); }
      if (e.key === "Escape") { e.preventDefault(); const id = S.choosing; S.choosing = null; render(); focusStep(id); }
      return;
    }
    const st = e.target.closest(".cv-steps .st");
    const id = st ? st.dataset.id : S.selected;
    if (st && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(id); return; }
    if (S.edge && (e.key === "Escape")) { S.edge = null; render(); return; }
    if (!id) return;
    if (e.key === "Escape") { S.choosing = null; select(null); cv.focus({ preventScroll: true }); }
    else if (e.key === "Tab" && !e.shiftKey && S.selected === id) { const b = overlay.querySelector(".tb:not(.eb) .tb-b[tabindex='0']"); if (b) { e.preventDefault(); b.focus(); } }
    else if (S.locked) return;
    else if (e.key === "F2") { e.preventDefault(); startRename(id); }
    else if ((e.key === "s" || e.key === "S") && !e.metaKey && !e.ctrlKey && !e.altKey) { if (st && S.selected === id) { e.preventDefault(); if (R3 && multi(byId(id)) && !byId(id).skipped) { const c = stepsEl.querySelector(`[data-id="${id}"] .c2-x.is-pick`); c && c.focus({ preventScroll: true }); } else act("skip", id); } }
    else if ((e.key === "Delete" || e.key === "Backspace") && S.selected === id) { e.preventDefault(); act("delete", id); }
    else if ((e.metaKey || e.ctrlKey) && e.key === "d" && S.selected === id) { e.preventDefault(); act("duplicate", id); }
  });

  /* ---------- controls ---------- */
  root.addEventListener("click", (e) => {
    const c = e.target.closest("[data-c]");
    if (c) {
      const a = c.dataset.c;
      if (a === "in") zoomTo(S.k * 1.25);
      if (a === "out") zoomTo(S.k / 1.25);
      if (a === "fit") fit();
      if (a === "lock") setScenario(S.locked ? "edit" : "locked");
    }
    const z = e.target.closest("[data-zoom]");
    if (z) { if (z.dataset.zoom === "fit") fit(); else zoomTo(+z.dataset.zoom); }
    const tab = e.target.closest("[data-view]");
    if (tab) setView(tab.dataset.view);
    const bar = e.target.closest("[data-bar]");
    if (bar && !S.locked) {
      if (S.selected) act(bar.dataset.bar, S.selected);
      else if (S.edge) { const [sid, i] = S.edge.split(":"); deleteEdge(sid, +i); }
    }
    const lk = e.target.closest("button[data-look]");
    if (lk) setLook(lk.dataset.look);
    const ln = e.target.closest("button[data-lines]");
    if (ln) setLines(ln.dataset.lines);
  });
  const setLook = (v) => {
    S.look = v; S.choosing = null; closePop();
    root.querySelectorAll("[data-look]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.look === v));
    root.querySelectorAll("[data-lines]").forEach((b) => (b.disabled = v === "before"));
    render();
    if (!root.querySelector(".view-states").hidden) renderGallery();
  };
  const setLines = (v) => {
    S.lines = v; store.set(R3 ? "c3-lines" : "c2-lines", v);
    root.querySelectorAll("[data-lines]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lines === v));
    drawEdges();
  };
  const baseY = new Map(window.FLOW2.steps.map((s) => [s.id, s.y]));
  const setScenario = (v) => {
    if (S.scenario === "last" && v !== "last") { const m = byId("main_menu"); m.outs.forEach((o) => { o.skipped = false; }); m.skipped = false; }
    if ((v === "dense") !== (S.scenario === "dense") || v === "dense") steps.forEach((s) => { if (baseY.has(s.id)) s.y = Math.round(baseY.get(s.id) * (v === "dense" ? 0.65 : 1)); });
    S.scenario = v;
    S.locked = v === "locked";
    S.choosing = null; S.edge = null; S.edgeAt = null; closePop();
    $("#scenario").value = v;
    const lb = $("[data-c='lock']");
    if (lb) { lb.setAttribute("aria-pressed", S.locked); lb.setAttribute("aria-label", S.locked ? "Unlock the canvas" : "Lock the canvas"); lb.innerHTML = window.BuilderChrome.lockIcon(S.locked); }
    cv.classList.toggle("is-locked", S.locked);
    if (v === "find") center("lookup");
    if (v === "play") center("main_menu");
    if (v === "drop") center("handover");
    if (v === "debug") center("lookup");
    if (v === "dense") { S.selected = "return_menu"; later(() => center("return_menu", 0.85)); }
    if (v === "choose") { S.selected = "topics"; S.choosing = "topics"; center("topics"); }
    if (v === "exit") { S.selected = null; S.edge = "topics:6"; S.edgeAt = "chip"; center("topics"); }
    if (v === "line") { S.selected = null; S.edge = "topics:5"; center("topics"); }
    render();
    if (v === "last") {
      const m = byId("main_menu");
      m.outs[0].skipped = true; m.outs[2].skipped = true;
      S.selected = "main_menu"; S.choosing = R3 ? null : "main_menu"; center("main_menu");
      render();
      later(() => openLastPop(m, 1, null));
    }
  };
  $("#scenario").addEventListener("change", (e) => setScenario(e.target.value));

  const themeBtn = $("#theme");
  const paintTheme = () => {
    themeBtn.innerHTML = `${icon(theme === "dark" ? "sun" : "moon", 16)}<span class="mk-hide-s">${theme === "dark" ? "Light" : "Dark"}</span>`;
    themeBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    root.querySelectorAll("a[data-keep]").forEach((a) => { const u = new URL(a.getAttribute("href"), location.href); u.searchParams.set("theme", theme); a.setAttribute("href", u.pathname.split("/").pop() + u.search); });
  };
  themeBtn.addEventListener("click", () => { theme = theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = theme; store.set("theme", theme); paintTheme(); later(drawEdges); });
  paintTheme();

  /* ---------- views + gallery ---------- */
  const setView = (v) => {
    root.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-selected", b.dataset.view === v));
    root.querySelectorAll("[data-view-pane]").forEach((p) => (p.hidden = p.dataset.viewPane !== v));
    root.querySelectorAll(".mk-flow-only").forEach((p) => (p.hidden = v !== "flow"));
    if (v === "states") renderGallery();
    else later(() => { drawEdges(); placeOverlay(); });
  };
  const G = (id, over) => {
    const s = clone(window.FLOW2.steps.find((x) => x.id === id));
    s.outs.forEach((o) => delete o.skipped);
    delete s.skipped;
    return Object.assign(s, over || {});
  };
  const offAt = (s, idx) => { idx.forEach((i) => (s.outs[i].skipped = true)); return s; };
  const GALLERY = [
    ["Resting", "One way out. Type above, name below, one handle.", () => [[G("ask_order"), []]]],
    ["Hover", "", () => [[G("ask_order"), ["is-hover"]]]],
    R3 ? ["Selected", "Quick actions above it. With several exits there's no Skip here: each exit has its own.", () => [[G("main_menu"), ["is-selected"], { toolbar: true }], [G("ask_order"), ["is-selected"], { toolbar: true }]]]
      : ["Selected", "Quick actions above it; Preview first.", () => [[G("main_menu"), ["is-selected"], { toolbar: true }]]],
    ["Start step", "The badge sits on the card's top-left edge, and the card gets a green outline.", () => [[G("welcome"), []]]],
    ["End step", "The same badge, in the text colour: chats stop here.", () => [[G("bye"), []]]],
    ["3 buttons", "Each button sits right above its own handle and line, in the same colour. Long text ends with “…”; the tooltip has all of it.", () => [[G("main_menu"), []]]],
    ["Yes / No", "Condition and working-hours branches keep their meaning: green for yes, rose for no.", () => [[G("order_found"), []], [G("hours"), []]]],
    ["6 rows", "Too many for words: numbered chips, and the words move onto the lines.", () => [[G("return_menu"), []]]],
    ["10 rows", "WhatsApp's most for a list. Handles sit 34 px apart (today: about 23 px).", () => [[G("topics"), []]]],
    R3 ? ["An exit is picked", "Click a button or row, or its label on the line: Skip and Delete for that one exit.", () => [[G("main_menu"), [], { exitBar: 1 }], [offAt(G("topics"), [6]), [], { exitBar: 6 }]]]
      : ["Choosing what to skip", "The ban button is pressed; every chip becomes a switch.", () => [[offAt(G("topics"), [6]), ["is-selected", "is-choosing"], { toolbar: true, choosing: true }]]],
    ["Skipped exits", "Crossed out, grey, with the ban sign; their lines turn into ghosts.", () => [[offAt(G("topics"), [6]), []], [offAt(G("main_menu"), [2]), []]]],
    ["The last exit left", "It can't be skipped. The step offers to skip itself instead.", () => [[offAt(G("main_menu"), [0, 2]), R3 ? [] : ["is-selected", "is-choosing"], { choosing: !R3, lastPop: 1 }]]],
    ["Skipped step", "Dashed outline, no fill, says where chats go instead.", () => [[G("tag_return", { skipped: true }), [], { next: "Follow-up note… → Hand over to the support team", nextTitle: "Hand over to the support team" }]]],
    ["Skipped, selected", "The ban button stays pressed; its tooltip reads “Turn back on”.", () => [[G("tag_return", { skipped: true }), ["is-selected"], { toolbar: true, nextTitle: "Hand over to the support team" }]]],
    ["Skipped start step", "Chats start at the next step that is on.", () => [[G("welcome", { skipped: true }), [], { nextTitle: "Are we open right now? Check the support…", startNote: true }]]],
    ["Skipped, saves a reply", "A later step reads what it saves: a warning.", () => [[G("ask_order", { skipped: true }), ["is-warn"], { nextTitle: "Look up the order in Shopify", warnVar: "order_id" }]]],
    ["Not reached", "Only a skipped exit led here.", () => [[G("gift_msg"), ["is-unreached"]]]],
    ["Problem from Debug", "Red is kept for problems.", () => [[G("lookup"), ["is-error"], { error: "Shopify isn't connected" }]]],
    ["Find in flow", "A match, the current match, a step that doesn't match.", () => [[G("ask_order"), ["is-found"]], [G("lookup"), ["is-found", "is-found-current"]], [G("photo_ask"), ["is-dim"]]]],
    ["Play is here", "", () => [[G("main_menu"), ["is-playing"]]]],
    ["Drop target", "Drawing a new line: the step it will join.", () => [[G("handover"), ["is-drop"]]]],
    ["Renaming", "", () => [[G("ask_order"), ["is-selected", "is-renaming"], { renaming: true }]]],
    ["Canvas locked", "Preview still works; the rest say why they're off.", () => [[G("main_menu"), ["is-selected"], { toolbar: true, locked: true }]]],
  ];
  const galleryStep = (s, cls, o = {}) => {
    const sc = { errors: {}, found: null, unreached: new Map() };
    const prev = { sel: S.selected, ch: S.choosing, lk: S.locked, steps };
    if (o.choosing) S.choosing = s.id;
    S.locked = !!o.locked;
    let inner;
    if (S.look === "after") {
      // Resolve the note against the real flow, then show what the gallery asks for
      inner = afterStep(s, { error: o.error || "" });
      if (s.skipped) {
        const note = o.startNote ? `Chats start at <b>${esc(o.nextTitle)}</b>` : o.nextTitle ? `Goes to <b>${esc(o.nextTitle)}</b>` : "Nothing comes next: the chat ends here";
        inner = inner.replace(/(<div class="c2-note">[\s\S]*?<span>)[\s\S]*?(<\/span><\/div>)/, `$1${note}$2`);
        inner = inner.replace(/<div class="c2-note is-warn">[\s\S]*?<\/div>/, "");
        if (o.warnVar) inner = inner.replace(/(<\/span><\/div>)(\s*<\/div>)/, `$1<div class="c2-note is-warn">${icon("warning", 13)}<span><code>{{${o.warnVar}}}</code> stays empty</span></div>$2`);
      }
    } else inner = beforeStep(s, { error: o.error || "" });
    let tb = o.toolbar ? toolbarHtml(s, true) : "";
    if (o.exitBar !== undefined) {
      const x = s.outs[o.exitBar];
      tb = `<div class="tb eb is-r3 is-static" role="note"><span class="eb-name"><b>${o.exitBar + 1}</b>“${esc(x.label)}”</span><span class="tb-sep" aria-hidden="true"></span><span class="tb-b has-text${x.skipped ? " is-on" : ""}">${icon("ban", 18)}<span>${x.skipped ? "Turn back on" : "Skip"}</span></span><span class="tb-b has-text is-danger">${icon("trash", 18)}<span>Delete</span></span></div>`;
      s = clone(s); s.__pick = o.exitBar;
    }
    const lastPop = o.lastPop !== undefined ? `<div class="pop is-static" role="note"><h2>“${esc(s.outs[o.lastPop].label)}” is the last ${noun(s, 1)} on</h2><p>If it's skipped too, chats would have nowhere to go from <b>${esc(s.title)}</b>.</p><p>Skip the whole step instead? It sends nothing, and chats go straight to <b>Why would you like to return it?</b></p><div class="pop-act"><span class="bd-btn bd-btn-text">Keep it on</span><span class="bd-btn bd-btn-primary">${icon("ban", 16)}Skip the step</span></div></div>` : "";
    if (s.__pick !== undefined) inner = inner.replace(new RegExp(`(class="c2-x[^"]*is-pick)([^"]*" data-chip="${s.__pick}")`), "$1 is-on$2");
    S.choosing = prev.ch; S.locked = prev.lk;
    const cl = stepClasses(s, sc, cls).replace(/\bis-(selected|warn|choosing)\b/g, "") + " " + cls.join(" ");
    let html = `<div class="gal-step${lastPop ? " has-pop" : ""}">${tb}<div class="${cl}" style="position:relative;left:auto;top:auto">${inner}</div>${lastPop}</div>`;
    if (o.renaming) html = html.replace(/(<[^>]*class="[^"]*st-title[^"]*"[^>]*>)[\s\S]*?(<\/span>)/, `$1<input class="st-input" aria-label="Step name (example)" value="${esc(s.title)}">$2`);
    return html;
  };
  // The open question, both ways: the customer's list with "Gift cards" skipped
  const rows = ["Delivery charges", "Cash on delivery", "Bulk or corporate orders", "Care instructions for wooden…", "Warranty", "Store locations", "Gift cards", "Assembly service", "Payment failed but money wa…", "Talk to a person"];
  window.C2Customer = () => `<div class="cu-pair">
    <div class="cu"><h3>A · Left out <small>Recommended</small></h3><div class="cu-phone"><div class="cu-bub">What's it about?</div>
      <div class="cu-list">${rows.filter((r) => r !== "Gift cards").map((r) => `<div class="cu-row"><span>${r}</span><i></i></div>`).join("")}</div></div>
      <p>9 rows. Nothing to tap that goes nowhere, and WhatsApp has no greyed-out row.</p></div>
    <div class="cu"><h3>B · Shown, does nothing</h3><div class="cu-phone"><div class="cu-bub">What's it about?</div>
      <div class="cu-list">${rows.map((r) => `<div class="cu-row${r === "Gift cards" ? " is-off" : ""}"><span>${r}</span><i></i></div>`).join("")}</div>
      <div class="cu-reply">Gift cards</div><div class="cu-bot">⚠️ ChatFlow Error! Node not connected to next node</div></div>
      <p>WhatsApp can't grey out a row, so the customer can still tap it. Today the bot then sends this error.</p></div>
  </div>`;
  const customer = () => `<div class="gal-row gal-cust"><div class="gal-label"><b>What the customer gets</b><span>Open question: a skipped row or button, left out or shown?</span></div>
    <div class="gal-stage">${window.C2Customer ? window.C2Customer() : ""}</div></div>`;
  const panel = (th) => `<div class="gal-panel" data-theme="${th}"><h2>${th === "light" ? "Light" : "Dark"}</h2>${GALLERY.map(([t, d, f]) => `
      <div class="gal-row"><div class="gal-label"><b>${t}</b>${d ? `<span>${d}</span>` : ""}</div>
      <div class="gal-stage">${f().map(([s, c, o]) => galleryStep(s, c, o)).join("")}</div></div>`).join("")}
      ${S.look === "after" ? customer() : ""}
      <div class="gal-row gal-far"><div class="gal-label"><b>Zoomed out to 40%</b><span>${R3 ? "The type stays (icon and name), with the exit colours and the dashed skip outline. Below 30% only the icon is left: the type would be under 6 px." : "Type icon, colour bars and the dashed skip outline still tell steps apart."}</span></div>
      <div class="gal-stage"><div class="gal-farbox" data-far="1">${["welcome", "main_menu", "ask_order", "order_found", "topics", "tag_return", "bye"].map((id) => galleryStep(id === "topics" ? offAt(G(id), [6]) : G(id, id === "tag_return" ? { skipped: true } : {}), [], { nextTitle: "Hand over to the support team" })).join("")}</div></div></div>
    </div>`;
  const renderGallery = () => {
    const gal = $("#gal");
    $("#gal-h").textContent = S.look === "after" ? `C, round ${ROUND}: every state` : "Today's steps: every state";
    gal.innerHTML = panel("light") + panel("dark");
    gal.querySelectorAll(".st [tabindex], .gal-step button").forEach((n) => n.setAttribute("tabindex", "-1"));
    gal.querySelectorAll(".gal-step .st").forEach((n) => n.removeAttribute("tabindex"));
  };

  /* ---------- start ---------- */
  window.addEventListener("resize", () => { placeOverlay(); later(drawEdges); });
  root.querySelectorAll("[data-look]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.look === S.look));
  root.querySelectorAll("[data-lines]").forEach((b) => { b.setAttribute("aria-pressed", b.dataset.lines === S.lines); b.disabled = S.look === "before"; });
  window.BuilderChrome.wirePanel(root, () => { drawEdges(); placeOverlay(); window.BuilderChrome.minimap(root, steps, S, cv); });
  render();
  later(() => {
    const z = params.get("zoom");
    fit();
    if (z) zoomTo(+z / 100);
    const sel = params.get("sel") ?? "topics";
    if (sel && byId(sel)) { S.selected = sel; if (!z) center(sel, Math.max(S.k, window.innerWidth < 600 ? 0.7 : 0.9)); render(); }
    if (S.scenario !== "edit") setScenario(S.scenario);
    if (params.get("view") === "states") setView("states");
  });
  window.MK = { R3, S, steps: () => steps, render, select, selectEdge, fit, zoomTo, setScenario, setView, setLook, setLines, act, toggleExit };
})();
