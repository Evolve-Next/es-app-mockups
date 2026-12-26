/* The builder harness every option shares. It fills the canvas, panel and toolbar, and runs a working undo, redo and
   history over sample steps. Options only write their header markup and bind to it with data attributes:

     [data-undo]            undo one step; disabled, aria-label and the tooltip follow the state
     [data-redo]            redo one step
     [data-history-open]    opens the history list under itself; value = start | center | end (how it lines up)
     [data-save]            Save; marks the current step as the last saved version
     [data-flow-name]       the flow's name text
     [data-flow-limit]      "Consumed n of 500 Nodes"
     [data-problems]        shown only when the flow has problems; [data-problems-label] gets "3 problems"
     [data-unsaved-count]   the number of steps since the last save (hidden at 0)
     [data-last-action]     the current step, e.g. "Deleted ‘Old greeting’"
     [data-tip]             a MUI-style tooltip on hover or focus (the undo and redo buttons get theirs set for them)

   <html> gets data-can-undo, data-can-redo, data-dirty and data-list-open ("true"/"false") for CSS.
   Query: ?theme=dark &dir=rtl &state=fresh|editing|undone|saved|problems &name=long &open=history
   Keys: ⌘Z / Ctrl+Z undo, ⌘⇧Z / Ctrl+Y redo, ⌘S / Ctrl+S save, Esc closes the list. */
(function () {
  const q = new URLSearchParams(location.search);
  const root = document.documentElement;
  root.dataset.theme = q.get("theme") === "dark" ? "dark" : "light";
  root.dir = q.get("dir") === "rtl" ? "rtl" : "ltr";
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  const icon = window.icon;

  // <i data-icon="UndoRounded" class="UndoIcon"></i> in the markup becomes that MUI icon, keeping its classes
  document.querySelectorAll("i[data-icon]").forEach((el) => {
    const t = document.createElement("template");
    t.innerHTML = icon(el.dataset.icon, el.className);
    const svg = t.content.firstElementChild;
    svg.setAttribute("aria-hidden", "true");
    el.replaceWith(svg);
  });

  // ── Sample flow: generic, no customer content ─────────────────────────
  const NAMES = {
    short: "Order support",
    long: "Festive offers – order tracking, returns and store locator (Hindi + English)",
  };
  const ENTRIES = [
    { kind: "opened", text: "Opened the flow", at: "10:02" },
    { kind: "added", text: "Added ‘Order status’", at: "10:04" },
    { kind: "connected", text: "Connected ‘Welcome’ → ‘Main menu’", at: "10:05" },
    { kind: "edited", text: "Edited ‘Main menu’", at: "10:07" },
    { kind: "moved", text: "Moved ‘Talk to us’", at: "10:08" },
    { kind: "renamed", text: "Renamed ‘Step 6’ to ‘Returns’", at: "10:10" },
    { kind: "deleted", text: "Deleted ‘Old greeting’", at: "10:11" },
  ];
  const KIND_ICON = {
    opened: "FolderOpenOutlined",
    added: "AddBoxOutlined",
    connected: "LinkRounded",
    edited: "EditOutlined",
    moved: "OpenWithRounded",
    renamed: "DriveFileRenameOutlineOutlined",
    deleted: "DeleteOutlineRounded",
  };
  const STATES = {
    fresh: { length: 1, index: 0, saved: 0, problems: 0 },
    editing: { length: 7, index: 6, saved: 0, problems: 0 },
    undone: { length: 7, index: 3, saved: 0, problems: 0 },
    saved: { length: 7, index: 6, saved: 6, problems: 0 },
    problems: { length: 7, index: 6, saved: 2, problems: 3 },
  };
  const start = STATES[q.get("state")] || STATES.editing;
  const flow = {
    entries: ENTRIES.slice(0, start.length),
    index: start.index,
    saved: start.saved,
    problems: start.problems,
  };

  // Steps on the canvas: x is a share of the canvas width, y is px from the top
  const NODES = [
    { id: "welcome", label: "Welcome", icon: "ChatBubbleOutlineRounded", x: 0.5, y: 90, start: true },
    { id: "old", label: "Old greeting", icon: "ChatBubbleOutlineRounded", x: 0.78, y: 90, until: 6 },
    { id: "menu", label: "Main menu", icon: "SmartButtonOutlined", x: 0.5, y: 220 },
    { id: "order", label: "Order status", icon: "ListAltOutlined", x: 0.24, y: 350, from: 1 },
    { id: "returns", label: "Step 6", renamed: "Returns", renamedAt: 5, icon: "DescriptionOutlined", x: 0.5, y: 350 },
    { id: "talk", label: "Talk to us", icon: "HeadsetMicOutlined", x: 0.76, y: 350, movedAt: 4, movedY: 470 },
    { id: "stores", label: "Store locator", icon: "LocationOnOutlined", x: 0.5, y: 480 },
  ];
  const EDGES = [
    ["welcome", "menu", 2],
    ["menu", "order", 1],
    ["menu", "returns"],
    ["menu", "talk"],
    ["returns", "stores"],
  ];

  // ── Page body: canvas, the panel's tab, the panel ─────────────────────
  const body = document.querySelector("[data-builder-body]");
  if (body) {
    const panelItems = [
      ["ChatBubbleOutlineRounded", "Text message"],
      ["SmartButtonOutlined", "Button message"],
      ["ListAltOutlined", "List message"],
      ["PhotoLibraryOutlined", "Media message"],
      ["LocationOnOutlined", "Ask for location"],
      ["ScheduleOutlined", "Delay"],
    ];
    body.innerHTML = `
      <div class="Canvas" data-canvas>
        <svg class="Edges" data-edges aria-hidden="true"></svg>
        ${NODES.map(
          (n) => `<div class="Node${n.start ? " is-start" : ""}" data-node="${n.id}">
            ${n.start ? '<span class="NodeStart">START</span>' : ""}${icon(n.icon)}<span data-node-label>${n.label}</span>
          </div>`,
        ).join("")}
        <div class="Controls" aria-hidden="true"><span>${icon("Add")}</span><span>${icon("Remove")}</span><span>${icon(
          "FitScreenOutlined",
        )}</span><span>${icon("LockOutlined")}</span></div>
        <div class="Minimap" aria-hidden="true"></div>
        <div class="Toolbar" aria-hidden="true">
          <span>${icon("SettingsRounded")}Settings</span>
          <span>${icon("BugReportOutlined")}Debug</span>
          <span>${icon("PlayArrowRounded")}Play</span>
          <span>${icon("AccountTreeOutlined")}Arrange</span>
          <span>${icon("KeyboardRounded")}Shortcuts</span>
        </div>
      </div>
      <div class="TabAnchor"><button class="PanelTab" type="button" aria-expanded="true" aria-controls="flow-node-panel" data-tip="Hide the node panel">${icon(
        "ChevronRightRounded",
      )}<span>Nodes</span></button></div>
      <aside class="Panel" id="flow-node-panel" aria-label="Create a Node">
        <div class="PanelHead"><h2>Create a Node</h2></div>
        <div class="PanelBody">
          <div class="PanelGroup">Messages ${icon("KeyboardArrowUpRounded")}</div>
          ${panelItems.map(([i, t]) => `<div class="PanelItem">${icon(i)}${t}</div>`).join("")}
          <div class="PanelGroup">Actions ${icon("KeyboardArrowDownRounded")}</div>
        </div>
      </aside>`;
    const tab = body.querySelector(".PanelTab");
    const panel = body.querySelector(".Panel");
    if (innerWidth < 900) {
      panel.classList.add("is-folded");
      tab.setAttribute("aria-expanded", "false");
    }
    tab.addEventListener("click", () => {
      const open = tab.getAttribute("aria-expanded") !== "true";
      tab.setAttribute("aria-expanded", String(open));
      panel.classList.toggle("is-folded", !open);
      panel.classList.toggle("is-open-narrow", open && innerWidth < 900);
      tab.dataset.tip = open ? "Hide the node panel" : "Show the node panel";
      drawCanvas();
    });
  }

  // ── Tooltip ───────────────────────────────────────────────────────────
  const tip = document.createElement("div");
  tip.className = "Tip";
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  document.body.append(tip);
  let tipFor = null;
  const showTip = (el) => {
    const text = el.dataset.tip;
    if (!text || popover.contains(el)) return;
    tipFor = el;
    tip.textContent = text;
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const w = tip.offsetWidth;
    tip.style.left = `${Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2))}px`;
    tip.style.top = `${r.bottom + 6}px`;
  };
  const hideTip = () => {
    tipFor = null;
    tip.hidden = true;
  };
  document.addEventListener("pointerover", (e) => {
    const el = e.target.closest("[data-tip]");
    if (el && el !== tipFor) showTip(el);
    else if (!el) hideTip();
  });
  document.addEventListener("focusin", (e) => {
    const el = e.target.closest("[data-tip]");
    if (el && el.matches(":focus-visible")) showTip(el);
  });
  document.addEventListener("focusout", hideTip);
  // Disabled buttons get no pointer events; their wrapper carries the tooltip (MUI does the same with a <span>)
  const tipTarget = (el) => (el.parentElement && el.parentElement.matches("[data-tip-wrap]") ? el.parentElement : el);

  // ── History list ──────────────────────────────────────────────────────
  const popover = document.createElement("div");
  popover.className = "HistoryPaper";
  popover.id = "flow-history-menu-paper";
  popover.hidden = true;
  document.body.append(popover);
  let anchor = null;

  const rowNote = (i) => {
    const note = i === flow.index ? "Current" : i > flow.index ? "Undone · click to redo up to here" : "Click to go back to here";
    return i === flow.saved ? `${note} · Last saved version` : note;
  };
  const renderList = () => {
    const unsaved = flow.index !== flow.saved;
    const rows = flow.entries.map((entry, i) => ({ entry, i })).reverse();
    popover.innerHTML = `
      <div class="HistoryHead">${unsaved ? "History · unsaved edits" : "History"}</div>
      <ul class="HistoryList" id="flow-history-menu" role="menu" aria-label="History">
        ${rows
          .map(
            ({ entry, i }) => `
          ${i === flow.index ? '<li class="HistoryHere" role="presentation">You are here</li>' : ""}
          <li class="HistoryRow${i > flow.index ? " HistoryUndone" : ""}" role="menuitemradio" aria-checked="${
            i === flow.index
          }" tabindex="${i === flow.index ? 0 : -1}" data-jump="${i}">
            <span class="HistoryIcon" aria-hidden="true">${icon(KIND_ICON[entry.kind])}</span>
            <span class="HistoryTitle">${entry.text}</span>
            <span class="HistoryNote">${rowNote(i)}</span>
            <time class="HistoryTime">${entry.at}</time>
          </li>`,
          )
          .join("")}
      </ul>
      <div class="HistoryFoot"><span>This session only · an undo is an unsaved change until you Save</span><span class="HistoryEsc"><kbd>Esc</kbd> close</span></div>`;
  };
  const place = () => {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    const w = popover.offsetWidth;
    let align = anchor.dataset.historyOpen || "center";
    if (root.dir === "rtl") align = align === "start" ? "end" : align === "end" ? "start" : align;
    let left = align === "start" ? r.left : align === "end" ? r.right - w : r.left + r.width / 2 - w / 2;
    left = Math.max(16, Math.min(innerWidth - w - 16, left));
    popover.style.left = `${left}px`;
    popover.style.top = `${r.bottom + 8}px`;
    popover.style.maxHeight = `${innerHeight - r.bottom - 24}px`;
    popover.style.overflow = "auto";
  };
  const openList = (el) => {
    hideTip();
    anchor = el;
    renderList();
    popover.hidden = false;
    place();
    sync();
    const current = popover.querySelector('[aria-checked="true"]');
    if (current) current.focus({ preventScroll: true });
  };
  const closeList = (refocus) => {
    if (!anchor) return;
    const was = anchor;
    anchor = null;
    popover.hidden = true;
    sync();
    if (refocus) was.focus();
  };
  popover.addEventListener("click", (e) => {
    const row = e.target.closest("[data-jump]");
    if (!row) return;
    const was = anchor;
    closeList();
    api.jump(Number(row.dataset.jump));
    was && was.focus();
  });
  popover.addEventListener("keydown", (e) => {
    const rows = [...popover.querySelectorAll("[data-jump]")];
    const at = rows.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = rows[(at + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length];
      next && next.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      document.activeElement.click();
    }
  });
  document.addEventListener("pointerdown", (e) => {
    if (anchor && !popover.contains(e.target) && !anchor.contains(e.target)) closeList();
  });
  addEventListener("resize", () => {
    place();
    drawCanvas();
  });

  // ── Canvas ────────────────────────────────────────────────────────────
  function drawCanvas() {
    const canvas = document.querySelector("[data-canvas]");
    if (!canvas) return;
    const w = canvas.clientWidth;
    const scale = w < 600 ? 0.8 : 1;
    const pos = {};
    NODES.forEach((n) => {
      const el = canvas.querySelector(`[data-node="${n.id}"]`);
      const shown = (n.from === undefined || flow.index >= n.from) && (n.until === undefined || flow.index < n.until);
      const x = n.x * w;
      const y = (n.movedAt !== undefined && flow.index >= n.movedAt ? n.movedY : n.y) * scale;
      pos[n.id] = shown ? { x, y } : null;
      el.classList.toggle("is-gone", !shown);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.scale = String(scale);
      el.querySelector("[data-node-label]").textContent =
        n.renamedAt !== undefined && flow.index >= n.renamedAt ? n.renamed : n.label;
    });
    const half = 23 * scale;
    canvas.querySelector("[data-edges]").innerHTML = EDGES.filter(([a, b, at]) => pos[a] && pos[b] && (at === undefined || flow.index >= at))
      .map(([a, b]) => {
        const p = pos[a];
        const c = pos[b];
        const y1 = p.y + half;
        const y2 = c.y - half;
        const mid = (y1 + y2) / 2;
        return `<path d="M${p.x} ${y1} V${mid} H${c.x} V${y2}"/>`;
      })
      .join("");
  }
  const flash = (i) => {
    const entry = flow.entries[i];
    if (!entry) return;
    const m = entry.text.match(/‘([^’]+)’/);
    if (!m) return;
    const node = NODES.find((n) => n.label === m[1] || n.renamed === m[1]);
    const el = node && document.querySelector(`[data-node="${node.id}"]`);
    if (!el) return;
    el.classList.add("is-flash");
    setTimeout(() => el.classList.remove("is-flash"), 700);
  };

  // ── Snackbar ──────────────────────────────────────────────────────────
  let snackTimer;
  const snack = (text) => {
    let el = document.querySelector(".Snack");
    if (!el) {
      el = document.createElement("div");
      el.className = "Snack";
      el.setAttribute("role", "status");
      document.body.append(el);
    }
    el.innerHTML = `${icon("CheckCircleOutlineRounded")}<span>${text}</span>`;
    el.hidden = false;
    clearTimeout(snackTimer);
    snackTimer = setTimeout(() => (el.hidden = true), 2200);
  };

  // ── Sync the header to the state ──────────────────────────────────────
  function sync() {
    const canUndo = flow.index > 0;
    const canRedo = flow.index < flow.entries.length - 1;
    const hasHistory = flow.entries.length > 1;
    const dirty = flow.index !== flow.saved;
    const undoTip = canUndo ? `Undo: ${flow.entries[flow.index].text}` : "Nothing to undo";
    const redoTip = canRedo ? `Redo: ${flow.entries[flow.index + 1].text}` : "Nothing to redo";
    const keys = { undo: isMac ? "⌘Z" : "Ctrl+Z", redo: isMac ? "⌘⇧Z" : "Ctrl+Y" };
    root.dataset.canUndo = canUndo;
    root.dataset.canRedo = canRedo;
    root.dataset.dirty = dirty;
    root.dataset.listOpen = anchor !== null;
    document.querySelectorAll("[data-undo]").forEach((el) => {
      el.disabled = !canUndo;
      el.setAttribute("aria-label", undoTip);
      el.setAttribute("aria-keyshortcuts", "Control+Z Meta+Z");
      tipTarget(el).dataset.tip = canUndo ? `${undoTip}  ${keys.undo}` : undoTip;
    });
    document.querySelectorAll("[data-redo]").forEach((el) => {
      el.disabled = !canRedo;
      el.setAttribute("aria-label", redoTip);
      el.setAttribute("aria-keyshortcuts", "Control+Shift+Z Meta+Shift+Z Control+Y");
      tipTarget(el).dataset.tip = canRedo ? `${redoTip}  ${keys.redo}` : redoTip;
    });
    document.querySelectorAll("[data-history-open]").forEach((el) => {
      el.disabled = !hasHistory;
      el.setAttribute("aria-haspopup", "menu");
      el.setAttribute("aria-expanded", String(anchor === el));
      if (anchor === el) el.setAttribute("aria-controls", "flow-history-menu");
      else el.removeAttribute("aria-controls");
      if (!el.hasAttribute("data-keep-label")) el.setAttribute("aria-label", hasHistory ? "History" : "No history yet");
      if (!el.hasAttribute("data-keep-tip")) tipTarget(el).dataset.tip = hasHistory ? "History" : "No history yet";
    });
    document.querySelectorAll("[data-unsaved-count]").forEach((el) => {
      const n = Math.abs(flow.index - flow.saved);
      el.textContent = String(n);
      el.hidden = n === 0;
    });
    document.querySelectorAll("[data-last-action]").forEach((el) => {
      el.textContent = flow.entries[flow.index].text;
    });
    const name = NAMES[q.get("name") === "long" ? "long" : "short"];
    document.querySelectorAll("[data-flow-name]").forEach((el) => {
      el.textContent = name;
      el.title = name;
    });
    const nodes = NODES.filter(
      (n) => (n.from === undefined || flow.index >= n.from) && (n.until === undefined || flow.index < n.until),
    ).length;
    document.querySelectorAll("[data-flow-limit]").forEach((el) => (el.textContent = `Consumed ${nodes} of 500 Nodes`));
    document.querySelectorAll("[data-problems]").forEach((el) => (el.hidden = flow.problems === 0));
    document.querySelectorAll("[data-problems-label]").forEach((el) => (el.textContent = `${flow.problems} problems`));
    if (anchor) {
      renderList();
      place();
    }
    if (tipFor && document.contains(tipFor)) showTip(tipFor);
    drawCanvas();
  }

  // ── Actions ───────────────────────────────────────────────────────────
  const api = {
    flow,
    undo() {
      if (flow.index === 0) return;
      flash(flow.index);
      flow.index -= 1;
      sync();
    },
    redo() {
      if (flow.index >= flow.entries.length - 1) return;
      flow.index += 1;
      sync();
      flash(flow.index);
    },
    jump(i) {
      flow.index = Math.max(0, Math.min(flow.entries.length - 1, i));
      sync();
      flash(flow.index);
    },
    save() {
      flow.saved = flow.index;
      // Saving drops the steps that were undone, as the app does when a new edit follows an undo
      flow.entries = flow.entries.slice(0, flow.index + 1);
      sync();
      snack("Saved");
    },
    open: openList,
    close: closeList,
    sync,
  };
  window.Flow = api;

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-undo],[data-redo],[data-history-open],[data-save]");
    if (!el || el.disabled) return;
    if (el.matches("[data-undo]")) api.undo();
    else if (el.matches("[data-redo]")) api.redo();
    else if (el.matches("[data-save]")) api.save();
    else if (anchor === el) closeList();
    else openList(el);
  });
  document.addEventListener("keydown", (e) => {
    const mod = e.metaKey || e.ctrlKey;
    const key = e.key.toLowerCase();
    if (e.key === "Escape" && anchor) {
      e.preventDefault();
      closeList(true);
    } else if (mod && key === "z") {
      e.preventDefault();
      e.shiftKey ? api.redo() : api.undo();
    } else if (mod && key === "y") {
      e.preventDefault();
      api.redo();
    } else if (mod && key === "s") {
      e.preventDefault();
      api.save();
    }
  });

  sync();
  if (q.get("open") === "history") {
    const el = document.querySelector("[data-history-open]:not(:disabled)");
    // Open after layout, so the list lines up with its trigger
    if (el) requestAnimationFrame(() => openList(el));
  }
  document.fonts && document.fonts.ready.then(() => {
    place();
    drawCanvas();
    document.body.dataset.ready = "true";
  });
})();
