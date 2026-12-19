/* Calendar booking notifications: data, editor, pickers and validation for simplified C. */
(function () {
  const params = new URLSearchParams(location.search);
  const STATES = [
    { id: "default", label: "Set up" },
    { id: "empty", label: "Nothing set up" },
    { id: "no-templates", label: "No approved templates" },
    { id: "no-whatsapp", label: "WhatsApp not connected" },
    { id: "unmapped", label: "Variable not mapped" },
    { id: "edit-existing", label: "Edit a calendar" },
    { id: "template-deleted", label: "Edit: template deleted, WhatsApp disconnected" },
    { id: "low-wallet", label: "Edit: low wallet" },
    { id: "duplicate-reminder", label: "Duplicate reminder" },
    { id: "max-reminders", label: "5 reminders (the most)" },
    { id: "recipients-search", label: "Recipient search" },
  ];
  const state = STATES.some((s) => s.id === params.get("state")) ? params.get("state") : "default";
  const theme = params.get("theme") === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  const editMode = ["edit-existing", "template-deleted", "low-wallet"].includes(state);
  const whatsappOff = state === "no-whatsapp" || state === "template-deleted";
  const noTemplates = state === "no-templates";
  const lowWallet = state === "low-wallet";
  // Showcase deep links: &open=client-booking | client-r1 | team-booking | recipients, &tab=notifications
  let openParam = params.get("open");
  const tabParam = params.get("tab");

  const ROUTES = {
    "wa-settings": "/business/chatbot-platforms/wa/settings",
    templates: "/business/chatbot-platforms/wa/template-messages",
    wallet: "/all-payments/wallet",
  };

  // Approved WhatsApp templates (ChooseTemplate lists status APPROVED only), with their components
  const TEMPLATES = [
    {
      id: 11, name: "booking_confirmed", category: "Utility", language: "English",
      header: { format: "TEXT", text: "Booking confirmed: {{1}}" },
      body: "Hi {{1}}, your {{2}} is booked for {{3}}.\n\nSee you then,\n{{4}}",
      footer: "Reply STOP to opt out",
      buttons: [{ type: "URL", text: "Join meeting", url: "https://meet.google.com/{{1}}" }],
    },
    {
      id: 12, name: "meeting_reminder", category: "Utility", language: "English",
      body: "Hi {{1}}, a quick reminder: your {{2}} starts at {{3}}.",
      buttons: [{ type: "URL", text: "Join meeting", url: "https://meet.google.com/{{1}}" }],
    },
    {
      id: 13, name: "team_new_booking", category: "Utility", language: "English",
      header: { format: "TEXT", text: "New booking: {{1}}" },
      body: "{{1}} ({{2}}) booked {{3}}.\nEmail: {{4}}\nNotes: {{5}}",
    },
    {
      id: 14, name: "team_meeting_soon", category: "Utility", language: "English",
      body: "{{1}} with {{2}} starts at {{3}}.\nJoin: {{4}}",
    },
    {
      id: 16, name: "booking_confirmed_hi", category: "Utility", language: "Hindi",
      header: { format: "DOCUMENT" },
      body: "नमस्ते {{1}}, आपकी {{2}} {{3}} के लिए बुक हो गई है।",
    },
    {
      id: 15, name: "diwali_offer", category: "Marketing", language: "English",
      header: { format: "IMAGE" },
      body: "Hi {{1}}! Get 20% off this week at {{2}}.",
      buttons: [{ type: "QUICK_REPLY", text: "Tell me more" }],
    },
  ];
  const DELETED_TPL = { id: 9, name: "booking_confirmation_old" };

  // What a variable can be filled with: the booking's own data. `opt`: may be empty, so the card asks what to send then.
  const FIELD_GROUPS = [
    { label: "Client", items: [
      { k: "client_name", l: "Client name" },
      { k: "client_phone", l: "Client phone" },
      { k: "client_email", l: "Client email", opt: true, def: "Not given", note: "Empty when the client skips it on the booking page." },
      { k: "client_notes", l: "Notes from the client", opt: true, def: "None", note: "Empty when the client leaves no notes." },
    ] },
    { label: "Meeting", items: [
      { k: "date", l: "Date" },
      { k: "time", l: "Time" },
      { k: "date_time", l: "Date and time" },
      { k: "duration", l: "Duration" },
      { k: "meet_link", l: "Meeting link", opt: true, def: "No link yet", note: "Only when a Google Meet link was created for the booking." },
    ] },
    { label: "Calendar", items: [
      { k: "calendar_title", l: "Calendar title" },
      { k: "business_name", l: "Business name" },
      { k: "booking_link", l: "Booking page link" },
    ] },
  ];
  const FIELD = {};
  FIELD_GROUPS.forEach((g) => g.items.forEach((i) => (FIELD[i.k] = i)));
  // A sample booking for the preview; the client left no notes, so the preview shows "If empty, send"
  const SAMPLE = {
    client_name: "Priya Sharma", client_phone: "+91 98765 43210", client_email: "priya.sharma@example.com", client_notes: "",
    date: "Fri, 12 Dec", time: "4:30 pm", date_time: "Fri, 12 Dec, 4:30 pm", duration: "30 min",
    meet_link: "kfp-wzrd-gyx", calendar_title: "Product demo", business_name: "Sunrise Dental",
    booking_link: "book.easysocial.io/sunrise/product-demo",
  };

  const HOST = { id: 1, name: "Rahul Verma", initials: "RV", phone: "+91 98111 20304" };
  const MEMBERS = ["Neha Kapoor", "Arjun Mehta", "Sara Khan", "Kabir Shah", "Meera Iyer", "Rohan Das", "Aisha Patel", "Dev Malhotra", "Nisha Rao", "Vikram Joshi", "Tara Bose", "Ishaan Roy", "Maya Sen", "Karan Gill", "Anaya Nair", "Aditya Jain", "Zoya Khan", "Rehan Ali", "Diya Kapoor", "Samar Gupta", "Ira Thomas", "Neil D'Souza", "Riya Menon", "Omar Sheikh"].map((name, i) => ({ id: i + 2, name, initials: name.split(" ").map((x) => x[0]).join(""), phone: i === 2 ? null : `+91 98${String(10000000 + i * 137).slice(0, 8)}` }));

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const f = (k, fb) => (fb === undefined ? { f: k } : { f: k, fb });

  // ── Config ────────────────────────────────────────────────────────────────
  let CFG = null;
  let rseq = 0;
  const node = (o) => Object.assign({ kind: "booking", enabled: false, value: 30, unit: "minutes", tpl: null, map: {}, drafts: {} }, o);
  const reminder = (who, value, unit, o = {}) => node(Object.assign({ id: `${who}-r${++rseq}`, kind: "reminder", value, unit }, o));
  const clientReminderMap = () => ({ b1: f("client_name"), b2: f("calendar_title"), b3: f("time"), u1: f("meet_link", "No link yet") });
  const on12 = () => ({ enabled: true, tpl: 12, map: clientReminderMap() });

  function makeConfig() {
    const blank = ["empty", "no-templates", "no-whatsapp"].includes(state);
    if (blank) {
      CFG = {
        client: { enabled: false, booking: node({ id: "client-booking" }), reminders: [] },
        team: { enabled: false, recipients: [HOST.id], booking: node({ id: "team-booking" }), reminders: [] },
      };
      return CFG;
    }
    CFG = {
      client: {
        enabled: true,
        booking: node({
          id: "client-booking", enabled: true, tpl: 11,
          map: { h1: f("calendar_title"), b1: f("client_name"), b2: f("calendar_title"), b3: f("date_time"), b4: f("business_name"), u1: f("meet_link", "No link yet") },
        }),
        reminders: [reminder("client", 1, "hours", on12()), reminder("client", 10, "minutes", on12())],
      },
      team: {
        enabled: true,
        recipients: [HOST.id, 2],
        booking: node({
          id: "team-booking", enabled: true, tpl: 13,
          map: { h1: f("calendar_title"), b1: f("client_name"), b2: f("client_phone"), b3: f("date_time"), b4: f("client_email", "Not given"), b5: f("client_notes", "None") },
        }),
        reminders: [],
      },
    };
    if (state === "unmapped") delete CFG.client.booking.map.b3;
    if (state === "template-deleted") CFG.client.booking.tpl = DELETED_TPL.id;
    if (state === "duplicate-reminder") CFG.client.reminders = [reminder("client", 1, "hours", on12()), reminder("client", 60, "minutes", on12())];
    if (state === "recipients-search") openParam = "recipients";
    if (state === "max-reminders") {
      CFG.client.reminders = [[1, "days"], [3, "hours"], [1, "hours"], [30, "minutes"], [10, "minutes"]].map(([v, u]) => reminder("client", v, u, on12()));
    }
    return CFG;
  }

  const templates = noTemplates || whatsappOff ? [] : TEMPLATES;
  const tplById = (id) => TEMPLATES.find((t) => t.id === id) || null;
  const isDeleted = (n) => Boolean(n.tpl) && !tplById(n.tpl);
  const allNodes = (cfg = CFG) => ["client", "team"].flatMap((w) => [cfg[w].booking, ...cfg[w].reminders].map((n) => ({ n, who: w })));
  function findNode(cfg, id) {
    const hit = allNodes(cfg).find((x) => x.n.id === id);
    return hit || {};
  }

  // The template's variables, in the order Step2 shows them: header, body, URL button suffix
  function slotsOf(t) {
    if (!t) return [];
    const out = [];
    const nums = (s) => [...new Set((s.match(/\{\{(\d+)\}\}/g) || []).map((m) => Number(m.slice(2, -2))))].sort((a, b) => a - b);
    if (t.header) {
      if (t.header.format === "TEXT") {
        if (t.header.text.includes("{{1}}")) out.push({ key: "h1", kind: "header", title: "Header", tag: "{{1}}" });
      } else out.push({ key: "hm", kind: "media", media: t.header.format.toLowerCase(), title: "Header", tag: t.header.format.toLowerCase() });
    }
    nums(t.body).forEach((d) => out.push({ key: "b" + d, kind: "body", title: "Body", tag: `{{${d}}}` }));
    (t.buttons || []).forEach((b, i) => {
      if (b.type === "URL" && b.url.includes("{{1}}")) out.push({ key: "u" + (i + 1), kind: "button", title: `Button: ${b.text}`, tag: "{{1}}", base: b.url.replace("{{1}}", "") });
    });
    return out;
  }
  const unmapped = (n) => slotsOf(tplById(n.tpl)).filter((s) => {
    if (s.kind === "media") return false;
    const m = n.map[s.key];
    return !m || m.f === undefined;
  });
  const noFallback = (n) => slotsOf(tplById(n.tpl)).filter((s) => {
    const m = n.map[s.key];
    return m && m.f && ["client_email", "client_notes", "meet_link"].includes(m.f) && !(m.fb || "").trim();
  });

  // ── Reminder time ────────────────────────────────────────────────────────
  const toMinutes = (n) => Number(n.value) * (n.unit === "days" ? 1440 : n.unit === "hours" ? 60 : 1);
  const unitLabel = (n) => {
    const one = Number(n.value) === 1;
    return n.unit === "days" ? (one ? "day" : "days") : n.unit === "hours" ? (one ? "hour" : "hours") : one ? "minute" : "minutes";
  };
  const timeLabel = (n) => `${n.value} ${unitLabel(n)}`;
  const whenLabel = (n) => (n.kind === "booking" ? "On booking" : `${timeLabel(n)} before`);
  const MAX_REMINDERS = 5;
  const MAX_MINUTES = 7 * 1440;
  function timeErrors(n) {
    if (n.kind !== "reminder") return [];
    const v = Number(n.value);
    if (!(v >= 1) || !Number.isInteger(v)) return ["Enter a whole number, 1 or more"];
    if (toMinutes(n) > MAX_MINUTES) return ["Reminders go up to 7 days before the meeting"];
    const { who } = findNode(CFG, n.id);
    const twin = who && CFG[who].reminders.find((r) => r !== n && toMinutes(r) === toMinutes(n));
    if (twin) return [`Same time as the "${timeLabel(twin)} before" reminder`];
    return [];
  }

  // Problems: errors stop Save; warnings only inform
  function problems(n) {
    const out = timeErrors(n).map((msg) => ({ msg: msg.startsWith("Same time") ? "Same time as another reminder" : msg, level: "err" }));
    const owner = findNode(CFG, n.id);
    if (audienceEnabled(n)) {
      if (isDeleted(n)) out.push({ msg: "Template deleted", level: "err" });
      else if (!n.tpl) out.push({ msg: "Pick a template", level: "err" });
      else {
        const u = unmapped(n).length;
        if (u) out.push({ msg: u === 1 ? "1 variable not mapped" : `${u} variables not mapped`, level: "err" });
        if (noFallback(n).length) out.push({ msg: "Add a fallback value", level: "err" });
      }
      if (whatsappOff) out.push({ msg: "Paused: WhatsApp disconnected", level: "warn" });
    }
    return out;
  }
  function audienceEnabled(n) {
    const owner = findNode(CFG, n.id);
    return n.enabled && (!owner.who || CFG[owner.who].enabled);
  }
  const errorsOf = (n) => problems(n).filter((p) => p.level === "err");

  function rowStatus(n) {
    const t = tplById(n.tpl);
    const ps = problems(n);
    const err = ps.find((p) => p.level === "err");
    if (err && (audienceEnabled(n) || err.msg.startsWith("Same") || err.msg.startsWith("Rem") || err.msg.startsWith("Enter"))) {
      const missing = unmapped(n)[0];
      const fallback = noFallback(n)[0];
      const text = !n.tpl ? "Pick a template" : missing ? `Map ${missing.tag} in the ${missing.title.toLowerCase()}` : fallback ? `Add a fallback for ${fallback.tag}` : err.msg;
      return { cls: "err", icon: "error", text };
    }
    const owner = findNode(CFG, n.id);
    if (owner.who && !CFG[owner.who].enabled) return { cls: "", text: isDeleted(n) ? "Template deleted" : t ? t.name : "Pick a template" };
    const w = ps.find((p) => p.level === "warn");
    if (w) return { cls: "warn", icon: "warning_amber", text: `${w.msg}${t ? " · " + t.name : ""}` };
    return { cls: "", wa: true, text: t.name };
  }
  const statusHTML = (st) => `<span class="t2 ${st.cls}">${st.wa ? WA_SVG : ""}${st.icon ? `<span class="mi">${st.icon}</span>` : ""}<span>${esc(st.text)}</span></span>`;

  function firstProblem(cfg, av) {
    if (av && !av.title.trim()) return { where: "availability" };
    const hit = allNodes(cfg).find((x) => errorsOf(x.n).length);
    return hit ? { where: "notifications", n: hit.n, who: hit.who } : null;
  }
  function notifErrorCount(cfg) { return allNodes(cfg).filter((x) => errorsOf(x.n).length).length; }

  // ── Small parts ───────────────────────────────────────────────────────────
  const WA_SVG = '<svg class="wa-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.75 13.96c.25.13.41.2.46.3.06.11.04.61-.21 1.18-.2.56-1.24 1.1-1.7 1.12-.46.02-.47.36-2.96-.73-2.49-1.09-3.99-3.75-4.11-3.92-.12-.17-.96-1.38-.92-2.61.05-1.22.69-1.8.95-2.04.24-.26.51-.29.68-.26h.47c.15 0 .36-.06.55.45l.69 1.87c.06.13.1.28.01.44l-.27.41-.39.42c-.12.12-.26.25-.12.5.12.26.62 1.09 1.32 1.78.91.88 1.71 1.17 1.95 1.3.24.14.39.12.54-.04l.81-.94c.19-.25.35-.19.58-.11l1.67.88M12 2a10 10 0 0 1 10 10 10 10 0 0 1-10 10c-1.97 0-3.8-.57-5.35-1.55L2 22l1.55-4.65A9.969 9.969 0 0 1 2 12 10 10 0 0 1 12 2m0 2a8 8 0 0 0-8 8c0 1.72.54 3.31 1.46 4.61L4.5 19.5l2.89-.96A7.95 7.95 0 0 0 12 20a8 8 0 0 0 8-8 8 8 0 0 0-8-8z"/></svg>';
  const switchHTML = ({ id, act = "toggle", checked, disabled, label, inputId, sm, extra = "" }) =>
    `<span class="switch${sm ? " sm" : ""}"><input type="checkbox"${inputId ? ` id="${inputId}"` : ""} data-act="${act}" data-id="${id}"${extra}${checked ? " checked" : ""}${disabled ? " disabled" : ""}${label ? ` aria-label="${esc(label)}"` : ""}><span class="track"></span><span class="thumb"></span></span>`;
  // "API needed": a real button; its tooltip opens on hover, focus and tap
  const apiChip = (tip, label = "API needed") =>
    `<button type="button" class="chip api" data-tip="${esc(tip)}">${label}<span class="mi o" aria-hidden="true">info</span></button>`;
  const routeLink = (route, inner, cls = "link") =>
    `<a class="${cls}" href="${ROUTES[route]}" target="_blank" rel="noopener" data-route="${route}">${inner}<span class="mi" aria-hidden="true">open_in_new</span><span class="sr-only"> (opens in a new tab)</span></a>`;
  const NEW_TAB_HINT = "Opens in a new tab, so your changes here stay.";

  const TIPS = {
    save: "API needed · Save notifications with the calendar\nFor each calendar, a list of notifications. Each one has: who it's for (client or team), when (on booking, or a number of minutes, hours or days before the meeting, up to 7 days; at most 5 reminders each for client and team), on or off, the approved WhatsApp template, and for each template variable (header, body, URL button) either a booking field (with the text to send when that field is empty) or fixed text; a replacement header file if one was chosen.\nThe list comes back when the calendar is opened to edit, with each template's current status (approved, deleted, rejected).",
    send: "API needed · Send them\nOn booking: send the client and team messages as soon as the booking is saved.\nReminders: send at meeting start minus the set time; skip a reminder whose time has already passed when the booking is made.\nFill each variable from the booking (client name, phone, email, notes; date and time in the calendar's time zone; duration; Google Meet link; calendar title; business name; booking page link); send the “If empty, send” text when a field is empty.\nPause, don't drop, while WhatsApp is disconnected or the wallet is empty.",
    team: "API needed · Team recipients\nFor each calendar, the team members who get the team messages. The calendar owner is always on it. Each person gets them on the mobile number on their profile.\nNeeds: the team members list (already available, with whether each has a mobile number) and saving the chosen ones with the calendar.",
  };

  function alertsHTML() {
    const out = [];
    if (whatsappOff) {
      out.push(`<div class="alert warn" role="status"><span class="mi o">info</span><div>
        <b>${editMode ? "WhatsApp is disconnected: nothing is being sent" : "Connect WhatsApp to send notifications"}</b>
        <p>${editMode
          ? "Booking messages go out from your WhatsApp Business number. Connect it again to resume them. Until then you can still look at each message, turn it off or delete a reminder."
          : "Booking messages go out from your WhatsApp Business number. Connect it, or upgrade from the free trial, to turn these on."}</p>
        <div class="actions">${routeLink("wa-settings", `${WA_SVG.replace('class="wa-ico"', 'class="wa-ico" style="fill:currentColor"')}Connect WhatsApp`, "btn contained sm")}</div>
        <div class="hint"><span class="mi o">tab</span>${NEW_TAB_HINT}</div></div></div>`);
    }
    if (noTemplates) {
      out.push(`<div class="alert" role="status"><span class="mi o">info</span><div><b>No approved WhatsApp templates yet</b>
        <p>Each notification uses a template WhatsApp has approved. Create one; once it's approved, pick it here.</p>
        <div class="actions">${routeLink("templates", "Create a template", "btn outlined primary sm")}</div>
        <div class="hint"><span class="mi o">tab</span>${NEW_TAB_HINT}</div></div></div>`);
    }
    if (lowWallet) {
      out.push(`<div class="alert warn" role="status"><span class="mi o">account_balance_wallet</span><div><b>Your wallet is almost empty: ₹42 left</b>
        <p>Each WhatsApp message is paid from your wallet. When it's empty, booking messages pause until you add money.</p>
        <div class="actions">${routeLink("wallet", "Add money", "btn outlined primary sm")}</div>
        <div class="hint"><span class="mi o">tab</span>${NEW_TAB_HINT}</div></div></div>`);
    }
    return out.join("");
  }

  // ── Preview (TemplatePreview) ─────────────────────────────────────────────
  function valHTML(n, key, tag) {
    const m = n.map[key];
    if (m && m.f) {
      const v = SAMPLE[m.f];
      if (v) return `<span class="val" title="${esc(FIELD[m.f].l)}">${esc(v)}</span>`;
      if ((m.fb || "").trim()) return `<span class="val fb" title="${esc(FIELD[m.f].l)} is empty in this booking, so this is sent">${esc(m.fb)}</span>`;
      return `<span class="val missing">empty</span>`;
    }
    if (m && (m.t || "").trim()) return `<span class="val static">${esc(m.t)}</span>`;
    return `<span class="val missing">${tag}</span>`;
  }
  function previewHTML(n) {
    const t = tplById(n.tpl);
    if (!t) return `<div class="wa-preview"><div class="when">${isDeleted(n) ? "The template was deleted, so there's nothing to show" : "Pick a template to see the message"}</div></div>`;
    const sub = (s, prefix) => esc(s).replace(/\{\{(\d+)\}\}/g, (_, d) => valHTML(n, prefix + d, `{{${d}}}`));
    let head = "";
    if (t.header && t.header.format === "TEXT") head = `<div class="hdr">${sub(t.header.text, "h")}</div>`;
    else if (t.header) {
      const fmt = t.header.format.toLowerCase();
      const file = n.map.hm && n.map.hm.file;
      head = `<div class="media"><div><span class="mi o">${fmt === "image" ? "image" : fmt === "video" ? "movie" : "description"}</span>${file ? esc(file) : `The template's ${fmt}`}</div></div>`;
    }
    const btns = (t.buttons || []).map((b) => `<div class="wa-btn"><span class="mi">${b.type === "URL" ? "open_in_new" : "reply"}</span>${esc(b.text)}</div>`).join("");
    const when = n.kind === "booking" ? "Sent right after booking" : `Sent ${timeLabel(n)} before the meeting`;
    return `<div class="wa-preview"><div class="when">${when} · sample booking</div><div class="wa-bubble">${head}
      <div class="body">${sub(t.body, "b")}</div>${t.footer ? `<div class="foot">${esc(t.footer)}</div>` : ""}
      <div class="time">4:01 pm</div>${btns}</div></div>`;
  }

  // ── Editor: on/off, time, template, variables, preview ────────────────────
  function audienceLine(who, n) {
    const to = who === "client" ? "To the client" : "To your team";
    return `${to} · ${n.kind === "reminder" ? `${timeLabel(n)} before the meeting` : "right after someone books"}`;
  }
  function editorHTML(n, who, opts = {}) {
    const id = n.id;
    const t = tplById(n.tpl);
    const deleted = isDeleted(n);
    const parts = [];
    if (n.kind === "reminder") {
      const errs = timeErrors(n);
      const units = ["minutes", "hours", "days"].map((u) => `<option value="${u}"${u === n.unit ? " selected" : ""}>${u[0].toUpperCase() + u.slice(1)}</option>`).join("");
      parts.push(`<section class="ed-sec"><h3><span class="mi o">alarm</span>When</h3>
        <div class="when-row"><div class="tf${errs.length ? " error" : ""}"><label for="v-${id}">Time</label><input id="v-${id}" type="number" inputmode="numeric" min="1" max="${n.unit === "days" ? 7 : n.unit === "hours" ? 168 : 10080}" data-act="value" data-id="${id}" value="${esc(n.value)}"${errs.length ? ` aria-invalid="true" aria-describedby="ve-${id}"` : ""}></div>
        <div class="tf"><label for="u-${id}">Unit</label><select id="u-${id}" data-act="unit" data-id="${id}">${units}</select><span class="mi caret">arrow_drop_down</span></div>
        <span class="muted">before</span></div>
        ${errs.length ? `<div class="helper error" id="ve-${id}"><span class="mi">error</span>${esc(errs[0])}</div>` : ""}
        <div class="helper">Not sent if the booking is made less than ${timeLabel(n)} before the meeting.</div>
        <div class="del-row"><button type="button" class="btn text danger sm" data-del="${id}"><span class="mi o">delete</span>Delete reminder</button></div></section>`);
    }
    // Template (ChooseTemplate: searchable Autocomplete of approved templates)
    const ph = whatsappOff ? "Connect WhatsApp to see templates" : templates.length ? "Type to search" : "No approved templates yet";
    const tplErr = audienceEnabled(n) && (!n.tpl || deleted);
    const draftFrom = n.lastTpl && n.lastTpl !== n.tpl && tplById(n.lastTpl);
    parts.push(`<section class="ed-sec"><h3><span class="mi o">chat</span>WhatsApp template</h3>
      <div class="ac"><div class="tf${tplErr ? " error" : ""}"><label for="tpl-${id}">Template <span class="req">*</span></label>
        <input id="tpl-${id}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="cbn-menu" autocomplete="off" data-ac="${id}" value="${t ? esc(t.name) : ""}" placeholder="${ph}"${tplErr ? ` aria-invalid="true"` : ""}><span class="mi caret">arrow_drop_down</span></div></div>
      ${deleted ? `<div class="err-line"><span class="mi">warning</span><span>Previously selected template (${esc(DELETED_TPL.name)}) is deleted. ${whatsappOff ? "Connect WhatsApp to pick another, or turn this off." : "Choose another, or turn this off."}</span></div>` : ""}
      ${!deleted && !t && audienceEnabled(n) ? `<div class="helper error"><span class="mi">error</span>Pick a template.</div>` : ""}
      ${draftFrom ? `<p class="draft-note"><span class="mi o">history</span>What you set for ${esc(draftFrom.name)} is kept: pick it again to get it back.</p>` : ""}
      <div class="create-tpl">${routeLink("templates", "Create a new template")}<small>${NEW_TAB_HINT}</small></div></section>`);
    if (t) {
      const slots = slotsOf(t);
      if (slots.length) parts.push(`<section class="ed-sec"><h3><span class="mi o">data_object</span>Fill the variables</h3>
        <p class="ed-note">Each one is filled from the booking when the message is sent.</p>${slots.map((s) => varCardHTML(n, s)).join("")}</section>`);
    }
    parts.push(`<section class="ed-sec"><h3><span class="mi o">visibility</span>Preview</h3><div data-pv="${id}">${previewHTML(n)}</div></section>`);
    return `<div class="ed">${parts.join("")}</div>`;
  }

  function varCardHTML(n, s) {
    const id = n.id;
    const m = n.map[s.key] || {};
    const k = s.key;
    if (s.kind === "media") {
      const replace = m.replace;
      return `<div class="var-card"><div class="var-head"><b>${s.title}</b><span class="var-tag">${s.tag}</span>
        <label class="custom">Replace file${switchHTML({ id, act: "replace", checked: replace, sm: true, extra: ` data-var="${k}"` })}</label></div>
        ${replace
          ? `<div class="drop"><span class="mi o">upload_file</span>${m.file ? `<b>${esc(m.file)}</b> · <button type="button" class="link" data-file="${id}" data-var="${k}">Choose another</button>` : `Drag &amp; drop a${s.media === "image" ? "n" : ""} ${s.media}, or <button type="button" class="link" data-file="${id}" data-var="${k}">choose a file</button>`}</div>`
          : `<p class="ed-note">The template's own ${s.media} is sent.</p>`}</div>`;
    }
    const miss = audienceEnabled(n) && unmapped(n).some((x) => x.key === k);
    const fld = m.f && FIELD[m.f];
    const requiredFallback = ["client_email", "client_notes", "meet_link"].includes(m.f);
    const fbMiss = audienceEnabled(n) && fld && requiredFallback && !(m.fb || "").trim();
    const sample = fld ? SAMPLE[m.f] : "";
    return `<div class="var-card${miss || fbMiss ? " error" : ""}"><div class="var-head"><b>${s.title}</b><span class="var-tag">${s.tag}</span></div>
      <div class="tf${miss ? " error" : ""}"><label id="fl-${id}-${k}">Booking field</label>
        <button type="button" class="sel-btn" id="fs-${id}-${k}" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="fl-${id}-${k} fs-${id}-${k}" data-fieldsel="${id}" data-var="${k}">${fld ? `${esc(fld.l)}${fld.opt ? "<small>(may be empty)</small>" : ""}` : '<span class="ph">Choose a field</span>'}</button><span class="mi caret">arrow_drop_down</span></div>
      ${s.kind === "button" ? `<div class="helper">Goes after ${esc(s.base)}</div>` : ""}
      ${miss ? `<div class="helper error"><span class="mi">error</span>Map ${s.tag} in the ${s.title.toLowerCase()}.</div>` : ""}
      ${fld && sample ? `<div class="var-sample">In the sample booking: <b>${esc(s.kind === "button" ? s.base + sample : sample)}</b></div>` : ""}
      ${fld ? `<div class="tf fb${fbMiss ? " error" : ""}"><label for="fb-${id}-${k}">Fallback value${requiredFallback ? ' <span class="req">*</span>' : ""}</label><input id="fb-${id}-${k}" data-act="fb" data-id="${id}" data-var="${k}" value="${esc(m.fb || "")}" placeholder="${esc(fld.def || "Optional")}"${fbMiss ? ' aria-invalid="true"' : ""}></div><div class="helper${fbMiss ? " error" : ""}">${fbMiss ? `<span class="mi">error</span>Add a fallback for ${s.tag}.` : esc(fld.note || "Used when this booking field is empty.")}</div>` : ""}</div>`;
  }

  // ── Team recipients ───────────────────────────────────────────────────────
  function recipientsLabel(cfg) {
    const names = cfg.team.recipients.map((id) => (id === HOST.id ? HOST : MEMBERS.find((m) => m.id === id)).name);
    return names.length === 1 ? `${names[0]} (calendar owner)` : `${names[0]} (owner) and ${names.length === 2 ? names[1] : names.length - 1 + " more"}`;
  }
  let recipientsQuery = "";
  let recipientsLimit = 10;
  function recipientsHTML(cfg) {
    const query = state === "recipients-search" ? (recipientsQuery || "a") : recipientsQuery;
    const matches = [HOST, ...MEMBERS].filter((m) => !query || m.name.toLowerCase().includes(query));
    const shown = matches.slice(0, recipientsLimit);
    return `<p class="ed-note"><span class="mi o">info</span>Sent to each member's mobile number on their profile.</p>
      <div class="selected-members">${cfg.team.recipients.map((id) => { const m = id === HOST.id ? HOST : MEMBERS.find((x) => x.id === id); return `<span class="chip person"><span class="av">${m.initials}</span>${m.name}</span>`; }).join("")}</div>
      <div class="tf recipient-search"><label for="member-search">Search team members</label><input id="member-search" type="search" data-member-search value="${query}" placeholder="Search by name"></div>
      <ul class="n-list members">${shown.map((m) => {
        const owner = m.id === HOST.id;
        const why = owner ? "The calendar owner always gets these" : m.phone ? m.phone : '<span class="warn-text"><span class="mi o" aria-hidden="true">warning_amber</span>No mobile number on their profile, so they won\'t get these</span>';
        return `<li><label class="member"><span class="av" aria-hidden="true">${m.initials}</span><span class="grow">${m.name}${owner ? " · Calendar owner" : ""}<small id="mw-${m.id}">${why}</small></span>
          <input class="cb" type="checkbox" data-member="${m.id}" aria-describedby="mw-${m.id}"${cfg.team.recipients.includes(m.id) ? " checked" : ""}${owner ? " disabled" : ""}></label></li>`;
      }).join("")}</ul>${shown.length < matches.length ? `<button type="button" class="btn outlined sm" data-load-members>Load more</button>` : `<p class="ed-note">Showing ${shown.length} of ${matches.length} members</p>`}`;
  }

  // ── Availability step as shipped (PR #1908) ───────────────────────────────
  const DAYS = [["Mon", "monday"], ["Tue", "tuesday"], ["Wed", "wednesday"], ["Thu", "thursday"], ["Fri", "friday"], ["Sat", "saturday"], ["Sun", "sunday"]];
  function makeAvail() {
    const wk = () => [{ from: "09:00", to: "13:00" }, { from: "14:00", to: "18:00" }];
    return {
      title: "Product demo", desc: "A 30-minute walk-through of EasySocial for your clinic.", slot: "30", titleErr: false,
      days: { monday: wk(), tuesday: wk(), wednesday: wk(), thursday: wk(), friday: [{ from: "09:00", to: "13:00" }], saturday: null, sunday: null },
      dates: ["2026-12-25", "2027-01-26"], parallel: false, count: "",
    };
  }
  const fmtDate = (d) => new Date(d + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  function availabilityHTML(av, { stepHeading } = {}) {
    const slots = ["15", "30", "45", "60", "75", "90"].map((v) => `<option value="${v}"${v === av.slot ? " selected" : ""}>${v} Minutes</option>`).join("");
    return `${stepHeading ? '<h3 class="av-title">Step 3: Set Availability</h3>' : ""}
      <h3 class="av-title">Booking page title and description</h3>
      <p class="av-hint">The title shows on the booking page and wherever its link is shared. The description is optional.</p>
      <div class="av-fields"><div><div class="tf${av.titleErr ? " error" : ""}" id="av-title-tf"><label for="av-title">Title <span class="req">*</span></label>
        <input id="av-title" data-av="title" maxlength="255" required value="${esc(av.title)}"${av.titleErr ? ' aria-invalid="true" aria-describedby="av-title-err"' : ""}></div>
        ${av.titleErr ? '<div class="helper error" id="av-title-err"><span class="mi">error</span>Add a title for the booking page</div>' : ""}</div>
        <div class="tf"><label for="av-desc">Description</label><textarea id="av-desc" rows="3" data-av="desc" maxlength="2000">${esc(av.desc)}</textarea></div></div>
      <h3 class="av-title">Define Slot duration for meeting</h3>
      <div class="field" style="margin-top:12px"><div class="tf"><label for="av-slot">Slot Duration</label><select id="av-slot" data-av="slot">${slots}</select><span class="mi caret">arrow_drop_down</span></div></div>
      <h3 class="av-title">Daily Availability</h3>
      <div class="days">${DAYS.map(([label, v]) => {
        const ranges = av.days[v];
        const on = Array.isArray(ranges);
        return `<div class="day"><div class="day-head"><b>${label}</b><span class="switch"><input type="checkbox" aria-label="${label}" data-av-day="${v}"${on ? " checked" : ""}><span class="track"></span><span class="thumb"></span></span></div>
          ${on ? `<div class="day-body">${ranges.length ? `<div class="ranges">${ranges.map((r, i) => `<span class="chip del">${r.from} – ${r.to}<button type="button" aria-label="Remove ${label} ${r.from} to ${r.to}" data-av-delrange="${v}" data-i="${i}"><span class="mi">cancel</span></button></span>`).join("")}</div>` : ""}
            ${ranges.length < 5 ? `<div class="add-range"><div class="tf"><label for="from-${v}">From</label><input id="from-${v}" type="time" data-av-from="${v}"></div><div class="tf"><label for="to-${v}">to</label><input id="to-${v}" type="time" data-av-to="${v}"></div><button type="button" class="btn outlined" data-av-addrange="${v}">Add Range</button></div>` : ""}</div>` : ""}</div>`;
      }).join("")}</div>
      <div class="section-card"><h3 class="av-title" style="margin-top:0">Unavailable dates</h3>
        <p class="av-hint">Select dates when your business will be unavailable for bookings — such as national holidays, public closures, or any planned days off.</p>
        <div class="date-row"><div class="tf"><label for="av-date">Select Date</label><input id="av-date" type="date" data-av-date></div><button type="button" class="btn outlined" data-av-adddate>Add date</button></div>
        ${av.dates.length ? `<div class="ranges">${av.dates.map((d, i) => `<span class="chip del">${fmtDate(d)}<button type="button" aria-label="Remove ${fmtDate(d)}" data-av-deldate="${i}"><span class="mi">cancel</span></button></span>`).join("")}</div>` : ""}</div>
      <hr class="divider">
      <div class="toggle-row"><b>Allow parallel bookings</b><span class="switch"><input type="checkbox" aria-label="Allow parallel bookings" data-av="parallel"${av.parallel ? " checked" : ""}><span class="track"></span><span class="thumb"></span></span></div>
      ${av.parallel ? `<div class="field" style="margin-top:16px"><div class="tf"><label for="av-count">Overbook Count *</label><select id="av-count" data-av="count"><option value="">Select count</option>${[2, 3, 4, 5].map((c) => `<option${String(c) === av.count ? " selected" : ""}>${c}</option>`).join("")}</select><span class="mi caret">arrow_drop_down</span></div></div>` : ""}`;
  }
  function bindAvailability(root, av, rerender) {
    root.addEventListener("input", (e) => {
      const el = e.target;
      if (el.dataset.av === "title") {
        av.title = el.value;
        if (av.titleErr && el.value.trim()) { av.titleErr = false; el.closest(".tf").classList.remove("error"); el.removeAttribute("aria-invalid"); document.getElementById("av-title-err")?.remove(); }
      }
      if (el.dataset.av === "desc") av.desc = el.value;
    });
    root.addEventListener("change", (e) => {
      const el = e.target;
      if (el.dataset.av === "slot") av.slot = el.value;
      else if (el.dataset.av === "parallel") { av.parallel = el.checked; av.count = ""; return rerender(); }
      else if (el.dataset.av === "count") av.count = el.value;
      else if (el.dataset.avDay) {
        const v = el.dataset.avDay;
        if (!el.checked) av.days[v] = null;
        else {
          // Like the app: copy the nearest active day's ranges
          const src = DAYS.map((d) => av.days[d[1]]).find((r) => Array.isArray(r) && r.length);
          av.days[v] = src ? src.map((r) => ({ ...r })) : [];
        }
        rerender();
      }
    });
    root.addEventListener("click", (e) => {
      const t = e.target;
      const del = t.closest("[data-av-delrange]");
      if (del) { av.days[del.dataset.avDelrange].splice(Number(del.dataset.i), 1); return rerender(); }
      const add = t.closest("[data-av-addrange]");
      if (add) {
        const v = add.dataset.avAddrange;
        const from = root.querySelector(`[data-av-from="${v}"]`).value;
        const to = root.querySelector(`[data-av-to="${v}"]`).value;
        if (from && to && to > from) { av.days[v].push({ from, to }); rerender(); } else snack("Pick a From and a to time, with to after From.");
        return;
      }
      const dd = t.closest("[data-av-deldate]");
      if (dd) { av.dates.splice(Number(dd.dataset.avDeldate), 1); return rerender(); }
      if (t.closest("[data-av-adddate]")) {
        const d = root.querySelector("[data-av-date]").value;
        if (d && !av.dates.includes(d)) { av.dates.push(d); rerender(); } else if (d) snack("This date is already added.");
      }
    });
  }

  // ── Wizard chrome: stepper, tabs, footer (the app's rules) ────────────────
  const STEP_LABELS = ["Google", "Calendar", "Availability", "Notifications"];
  function stepperHTML(labels, active) {
    return `<ol class="stepper" aria-label="Steps">${labels.map((l, i) => `<li class="step ${i < active ? "done" : i === active ? "on" : ""}"${i === active ? ' aria-current="step"' : ""}><span class="dot" aria-hidden="true">${i < active ? '<span class="mi">check</span>' : i + 1}</span>${l}</li>`).join("")}</ol>`;
  }
  function tabsHTML(tab, { notifOn = 0, avErr = false, notifErr = false } = {}) {
    const tabBtn = (id, icon, label, extra) => `<button type="button" role="tab" id="tab-${id}" aria-controls="tp-${id}" aria-selected="${tab === id}" tabindex="${tab === id ? 0 : -1}" data-tab="${id}"><span class="mi o" aria-hidden="true">${icon}</span>${label}${extra}</button>`;
    const dot = '<span class="dot-err" role="img" aria-label="needs attention"></span>';
    return `<div class="tabs" role="tablist" aria-label="Calendar settings">${tabBtn("availability", "schedule", "Availability", avErr ? dot : "")}${tabBtn("notifications", "notifications", "Notifications", (notifOn ? `<span class="count">${notifOn} on</span>` : "") + (notifErr ? dot : ""))}</div>`;
  }
  function bindTabs(root, select) {
    root.addEventListener("keydown", (e) => {
      const t = e.target.closest('[role="tab"]');
      if (!t) return;
      const tabs = [...root.querySelectorAll('[role="tab"]')];
      const i = tabs.indexOf(t);
      const to = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
      if (to < 0) return;
      e.preventDefault();
      select(tabs[to].dataset.tab);
      document.getElementById(tabs[to].id)?.focus();
    });
  }
  // Footer: Cancel (outlined) + Next on the first step; Back (outlined) + Next later; Back + Save on the last; edit: Cancel + Update
  function footerHTML({ edit, step, last }) {
    const left = edit || step === 0
      ? '<button type="button" class="btn outlined lg" data-cancel><span class="mi">close</span>Cancel</button>'
      : '<button type="button" class="btn outlined lg" data-back><span class="mi">west</span>Back</button>';
    const right = edit
      ? '<button type="button" class="btn contained lg" data-save>Update<span class="mi">east</span></button>'
      : last
        ? '<button type="button" class="btn contained lg" data-save>Save<span class="mi">east</span></button>'
        : '<button type="button" class="btn contained lg" data-next>Next<span class="mi">east</span></button>';
    return `<div class="d-foot">${left}${right}</div>`;
  }
  const stubHTML = (step) => `<div class="sec-title"><h2>${step === 0 ? "Google login" : "Step 2: choose a calendar"}</h2></div>
    <p class="sec-hint">Unchanged from the app. Press Next to reach ${step === 0 ? "the calendar step" : "Availability"}.</p>`;

  // ── Tooltip ───────────────────────────────────────────────────────────────
  const tip = document.createElement("div");
  tip.className = "tip";
  tip.id = "cbn-tip";
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  let tipPinned = null;
  function showTip(el) {
    tip.textContent = el.dataset.tip;
    tip.hidden = false;
    el.setAttribute("aria-describedby", "cbn-tip");
    const r = el.getBoundingClientRect();
    tip.style.maxWidth = Math.min(320, innerWidth - 16) + "px";
    const tr = tip.getBoundingClientRect();
    const left = Math.min(Math.max(8, r.left + r.width / 2 - tr.width / 2), innerWidth - tr.width - 8);
    let top = r.bottom + 8;
    if (top + tr.height > innerHeight - 8) top = Math.max(8, r.top - tr.height - 8);
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }
  const hideTip = () => { tip.hidden = true; tipPinned = null; };
  document.addEventListener("mouseover", (e) => { const el = e.target.closest("[data-tip]"); if (el && !tipPinned) showTip(el); });
  document.addEventListener("mouseout", (e) => { if (e.target.closest("[data-tip]") && !tipPinned) tip.hidden = true; });
  document.addEventListener("focusin", (e) => { const el = e.target.closest("[data-tip]"); if (el) showTip(el); });
  document.addEventListener("focusout", (e) => { if (e.target.closest("[data-tip]") && !tipPinned) tip.hidden = true; });

  // ── Snackbar ──────────────────────────────────────────────────────────────
  const snackEl = document.createElement("div");
  snackEl.className = "snack";
  snackEl.setAttribute("role", "status");
  snackEl.hidden = true;
  let snackTimer = null;
  function snack(msg, action) {
    snackEl.innerHTML = `<span class="grow">${esc(msg)}</span>${action ? `<button type="button" data-snack-act>${esc(action.label)}</button>` : ""}<button type="button" class="x" data-snack-x aria-label="Dismiss"><span class="mi">close</span></button>`;
    snackEl.hidden = false;
    snackEl.onclick = (e) => {
      if (e.target.closest("[data-snack-act]")) { snackEl.hidden = true; action.onClick(); }
      if (e.target.closest("[data-snack-x]")) snackEl.hidden = true;
    };
    clearTimeout(snackTimer);
    snackTimer = setTimeout(() => (snackEl.hidden = true), action ? 8000 : 5000);
  }

  // ── Listbox menu (MUI Select with ListSubheader / Autocomplete popup) ─────
  const menuEl = document.createElement("ul");
  menuEl.className = "menu";
  menuEl.id = "cbn-menu";
  menuEl.setAttribute("role", "listbox");
  menuEl.hidden = true;
  let M = null;
  const isOpt = (it) => it && !it.sub && !it.empty;
  function openMenu(anchor, items, onPick, { label } = {}) {
    M = { anchor, items, onPick, active: -1 };
    const sel = items.findIndex((i) => isOpt(i) && i.selected);
    M.active = sel >= 0 ? sel : items.findIndex(isOpt);
    if (label) menuEl.setAttribute("aria-label", label);
    anchor.setAttribute("aria-expanded", "true");
    anchor.setAttribute("aria-controls", "cbn-menu");
    drawMenu();
    placeMenu();
  }
  function drawMenu() {
    menuEl.innerHTML = M.items.map((it, i) => it.sub
      ? `<li class="sub" role="presentation">${esc(it.sub)}</li>`
      : it.empty ? `<li class="empty" role="presentation">${it.empty}</li>`
        : `<li role="option" id="cbn-opt-${i}" data-i="${i}" aria-selected="${Boolean(it.selected)}"${i === M.active ? ' class="active"' : ""}>${it.html}</li>`).join("");
    menuEl.hidden = false;
    if (M.active >= 0) {
      M.anchor.setAttribute("aria-activedescendant", "cbn-opt-" + M.active);
      menuEl.querySelector(".active")?.scrollIntoView({ block: "nearest" });
    } else M.anchor.removeAttribute("aria-activedescendant");
  }
  function placeMenu() {
    if (!M) return;
    const r = M.anchor.getBoundingClientRect();
    const below = innerHeight - r.bottom - 12;
    const above = r.top - 12;
    const up = below < 220 && above > below;
    const w = Math.min(Math.max(r.width, 240), innerWidth - 16);
    menuEl.style.width = w + "px";
    menuEl.style.left = Math.min(r.left, innerWidth - w - 8) + "px";
    menuEl.style.maxHeight = Math.min(340, up ? above : below) + "px";
    if (up) { menuEl.style.top = "auto"; menuEl.style.bottom = innerHeight - r.top + 4 + "px"; }
    else { menuEl.style.bottom = "auto"; menuEl.style.top = r.bottom + 4 + "px"; }
  }
  function closeMenu(focusAnchor) {
    if (!M) return;
    const a = M.anchor;
    a.setAttribute("aria-expanded", "false");
    a.removeAttribute("aria-activedescendant");
    menuEl.hidden = true;
    M = null;
    if (focusAnchor) a.focus();
  }
  function pickMenu(i) {
    const it = M.items[i];
    const cb = M.onPick;
    closeMenu(false);
    cb(it.value);
  }
  menuEl.addEventListener("mousedown", (e) => e.preventDefault());
  menuEl.addEventListener("click", (e) => { const li = e.target.closest('[role="option"]'); if (li && M) pickMenu(Number(li.dataset.i)); });
  document.addEventListener("keydown", (e) => {
    if (!M) {
      if (e.key === "Escape" && !tip.hidden) hideTip();
      return;
    }
    const opts = M.items.map((it, i) => (isOpt(it) ? i : -1)).filter((i) => i >= 0);
    const pos = opts.indexOf(M.active);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!opts.length) return;
      M.active = opts[e.key === "ArrowDown" ? Math.min(pos + 1, opts.length - 1) : Math.max(pos - 1, 0)];
      drawMenu();
    } else if (e.key === "Enter" || (e.key === " " && M.anchor.tagName === "BUTTON")) {
      if (M.active >= 0) { e.preventDefault(); pickMenu(M.active); }
    } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeMenu(true); }
    else if (e.key === "Tab") closeMenu(false);
  }, true);
  document.addEventListener("click", (e) => {
    if (M && !e.target.closest("#cbn-menu") && e.target !== M.anchor) closeMenu(false);
    // API chip tooltip: tap/click pins it open; a second tap closes it
    const chip = e.target.closest("[data-tip]");
    if (chip) { if (tipPinned === chip) hideTip(); else { showTip(chip); tipPinned = chip; } }
    else if (tipPinned) hideTip();
    const a = e.target.closest("[data-route]");
    if (a) { e.preventDefault(); snack(`In the app this opens ${ROUTES[a.dataset.route]} in a new tab.`); }
  });
  document.addEventListener("scroll", (e) => { if (M && e.target !== menuEl) placeMenu(); if (tipPinned) hideTip(); }, true);
  addEventListener("resize", () => { closeMenu(false); hideTip(); });

  const fieldItems = (sel) => FIELD_GROUPS.flatMap((g) => [{ sub: g.label }, ...g.items.map((i) => ({
    value: i.k, selected: i.k === sel,
    html: `<span>${esc(i.l)}${i.opt ? " <small>(may be empty)</small>" : ""}${i.k === "meet_link" ? '<br><small>Only when a Google Meet link was created</small>' : ""}</span>`,
  }))]);
  function templateItems(n, q) {
    if (!templates.length) return [{ empty: whatsappOff ? "Connect WhatsApp to see your templates." : "No approved templates yet." }];
    const list = templates.filter((t) => !q || t.name.toLowerCase().includes(q.toLowerCase()));
    if (!list.length) return [{ empty: "Template not found." }];
    return list.map((t) => ({
      value: t.id, selected: t.id === n.tpl,
      html: `<span class="opt-name">${esc(t.name)}</span>`,
    }));
  }
  function setTemplate(n, id) {
    if (id === n.tpl) return;
    if (n.tpl) n.drafts[n.tpl] = n.map;
    n.lastTpl = n.tpl;
    n.tpl = id;
    n.map = n.drafts[id] || {};
  }

  // ── Shared form actions; the page re-renders after each change ────────────
  function sortReminders(cfg) {
    ["client", "team"].forEach((w) => cfg[w].reminders.sort((a, b) => toMinutes(b) - toMinutes(a)));
  }
  function addReminder(cfg, who) {
    if (cfg[who].reminders.length >= MAX_REMINDERS) return null;
    const used = cfg[who].reminders.map(toMinutes);
    const offsets = [5, 10, 15, 30, 60, 120, 180, 360, 720, 1440, 2880, 4320, 7200, 10080];
    let pick = offsets.find((m) => !used.includes(m));
    if (!pick) { pick = 1; while (used.includes(pick)) pick += 1; }
    const unit = pick >= 1440 ? "days" : pick >= 60 ? "hours" : "minutes";
    const n = reminder(who, unit === "days" ? pick / 1440 : unit === "hours" ? pick / 60 : pick, unit, { enabled: true });
    cfg[who].reminders.push(n); // sorted when it's closed, not while it's being edited
    return n;
  }
  function bindActions(root, cfg, rerender, hooks = {}) {
    // Re-render and put focus back on the same control
    const rr = () => {
      const id = document.activeElement && document.activeElement.id;
      rerender();
      if (id) document.getElementById(id)?.focus({ preventScroll: true });
    };
    const livePreview = (n) => document.querySelectorAll(`[data-pv="${n.id}"]`).forEach((p) => (p.innerHTML = previewHTML(n)));
    root.addEventListener("input", (e) => {
      const el = e.target;
      if (el.dataset.memberSearch !== undefined) { recipientsQuery = el.value.toLowerCase(); recipientsLimit = 10; rr(); return; }
      const { n } = findNode(cfg, el.dataset.id || el.dataset.ac);
      if (!n) return;
      if (el.dataset.act === "fb") { n.map[el.dataset.var].fb = el.value; livePreview(n); }
      if (el.dataset.ac) {
        const items = templateItems(n, el.value.trim());
        if (M && M.anchor === el) { M.items = items; M.active = items.findIndex(isOpt); drawMenu(); }
        else openMenu(el, items, (v) => { setTemplate(n, v); rr(); }, { label: "Templates" });
      }
    });
    root.addEventListener("change", (e) => {
      const el = e.target;
      if (el.dataset.member) {
        const id = Number(el.dataset.member);
        cfg.team.recipients = el.checked ? [...cfg.team.recipients, id] : cfg.team.recipients.filter((x) => x !== id);
        return rr();
      }
      const act = el.dataset.act;
      if (act === "group") { cfg[el.dataset.id].enabled = el.checked; return rr(); }
      const { n } = findNode(cfg, el.dataset.id);
      if (!act || !n) return;
      if (act === "replace") n.map[el.dataset.var] = el.checked ? { replace: true } : undefined;
      if (act === "text" || act === "fb") { /* already stored on input; re-render for the error state */ }
      if (act === "value") n.value = el.value === "" ? "" : Number(el.value);
      if (act === "unit") n.unit = el.value;
      hooks.onChange && hooks.onChange(n, act);
      rr();
    });
    root.addEventListener("click", (e) => {
      const t = e.target;
      if (t.closest("[data-load-members]")) { recipientsLimit += 10; return rr(); }
      const fs = t.closest("[data-fieldsel]");
      if (fs) {
        if (M && M.anchor === fs) return closeMenu(false);
        const { n } = findNode(cfg, fs.dataset.fieldsel);
        const k = fs.dataset.var;
        return openMenu(fs, fieldItems(n.map[k] && n.map[k].f), (v) => {
          const prev = n.map[k] || {};
          n.map[k] = FIELD[v].opt ? { f: v, fb: prev.fb !== undefined && FIELD[prev.f] && FIELD[prev.f].opt ? prev.fb : FIELD[v].def } : { f: v };
          rr();
        }, { label: "Booking fields" });
      }
      const ac = t.closest("[data-ac]");
      if (ac && !M) {
        const { n } = findNode(cfg, ac.dataset.ac);
        return openMenu(ac, templateItems(n, ""), (v) => { setTemplate(n, v); rr(); }, { label: "Templates" });
      }
      const file = t.closest("[data-file]");
      if (file) {
        const { n } = findNode(cfg, file.dataset.file);
        n.map[file.dataset.var] = { replace: true, file: "clinic-visit-guide.pdf" };
        return rr();
      }
      const del = t.closest("[data-del]");
      if (del) {
        const { n, who } = findNode(cfg, del.dataset.del);
        const list = cfg[who].reminders;
        const i = list.indexOf(n);
        list.splice(i, 1);
        hooks.onDelete && hooks.onDelete(n);
        rerender();
        snack(`Reminder deleted (${timeLabel(n)} before)`, { label: "Undo", onClick: () => { list.splice(Math.min(i, list.length), 0, n); hooks.onUndo && hooks.onUndo(n); rerender(); } });
      }
    });
    root.addEventListener("keydown", (e) => {
      const el = e.target;
      if (M) return;
      if (el.dataset.fieldsel && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); el.click(); }
      if (el.dataset.ac && e.key === "ArrowDown") { e.preventDefault(); el.click(); }
    });
    // Leaving the template search without picking puts the chosen name back
    root.addEventListener("focusout", (e) => {
      const el = e.target;
      if (!el.dataset || !el.dataset.ac) return;
      setTimeout(() => {
        if (M && M.anchor === el) closeMenu(false);
        const { n } = findNode(cfg, el.dataset.ac);
        const t = n && tplById(n.tpl);
        if (el.isConnected) el.value = t ? t.name : "";
      }, 0);
    });
  }

  // ── Design notes panel (mockup chrome) ────────────────────────────────────
  const API_LIST = [
    ["Save notifications with the calendar", TIPS.save.split("\n").slice(1).join(" ")],
    ["Team recipients", TIPS.team.split("\n").slice(1).join(" ")],
    ["Send on booking and before the meeting", TIPS.send.split("\n").slice(1).join(" ")],
    ["Booking changes", "When a booking is cancelled or moved, drop or move its pending reminders, so nobody gets a reminder for a meeting that isn't happening."],
  ];
  const QUESTIONS = [
    "Allow Marketing templates at all? The mockup lists them with a warning; the other choice is to hide them.",
    "Limits proposed: 5 reminders each for client and team, up to 7 days before. Does the api agree?",
    "A team member with no mobile number on their profile: the list says they won't get these. Block ticking them instead?",
    "Booked 10 minutes before the meeting with a 30-minute reminder: skip it (proposed, and said in the hint) or send at once?",
    "The Join meeting button's {{1}} goes after a fixed base URL (https://meet.google.com/). With no Meet link, the “If empty, send” text lands in that URL. Should calendars without Meet links hide the field instead?",
    "Date and time in the calendar's time zone or the client's? The booking page shows the client's.",
    "Should the booking page tell the client they'll get WhatsApp messages (a consent line under the phone field)?",
    "Wallet empty: do paused messages go out when money is added, or are they dropped once the meeting time passes?",
    "WhatsApp reconnected with a different number: saved templates won't exist there. Show them as deleted (as here)?",
  ];
  function mountNotes(direction) {
    const tab = document.createElement("button");
    tab.className = "notes-tab";
    tab.type = "button";
    tab.textContent = "Design notes";
    const panel = document.createElement("aside");
    panel.className = "notes";
    panel.setAttribute("aria-label", "Design notes");
    const link = (s) => { const p = new URLSearchParams(location.search); p.set("state", s); p.delete("open"); p.delete("tab"); return "?" + p.toString(); };
    panel.innerHTML = `<div class="row"><h2 class="grow">${direction.title}</h2>
        <button type="button" class="icon-btn" data-close aria-label="Close notes"><span class="mi">close</span></button></div>
      <h3>State</h3><div class="row" style="flex-wrap:wrap;gap:6px">${STATES.map((s) => `<a class="chip" style="text-decoration:none;${s.id === state ? "background:var(--primary-soft);color:var(--primary-ink);border-color:var(--primary-line)" : ""}" href="${link(s.id)}">${s.label}</a>`).join("")}</div>
      <h3>Theme</h3><div class="seg" role="group"><button type="button" data-theme-set="light" aria-pressed="${theme === "light"}">Light</button><button type="button" data-theme-set="dark" aria-pressed="${theme === "dark"}">Dark</button></div>
      <h3>This direction</h3><ul>${direction.notes.map((x) => `<li>${x}</li>`).join("")}</ul>
      <h3>Interaction and validation</h3><ul>
        <li>Footer as the app's: Cancel + Next on the first step, Back + Next after, Back + Save on the last; edit: Cancel + Update. Never three buttons.</li>
        <li>Save / Update checks Title (Availability) first, then every notification, and goes to the first problem.</li>
        <li>Reminders: number + minutes / hours / days, up to 7 days, at most 5 per audience. Add reminder chooses the first free offset from 5m, 10m, 15m, 30m, 1h, 2h, 3h, 6h, 12h, 1d, 2d, 3d, 5d, 7d, then the first unused whole-minute offset. Duplicate edits show an inline error.</li>
        <li>Template: searchable picker of approved templates, name only, plus Create a new template in a new tab. Category and language selectors are intentionally out of scope and are a pattern to reuse later.</li>
        <li>Variables map only to booking fields. Each mapped field has a fallback input; fallback is required for client email, client notes and meeting link, optional otherwise. No custom-value mode.</li>
        <li>Each audience group has one switch. No per-notification switches; disabled group rows are dim but stay openable.</li>
        <li>Links to WhatsApp settings, templates and the wallet open in a new tab so drawer edits aren't lost.</li></ul>
      <h3>Reused from the app</h3><ul>
        <li>Template picker: searchable approved template names, “Create a new template” link, and deleted warning.</li>
        <li>Variable cards with booking-field mapping and fallback values. Media headers retain Replace file.</li>
        <li>Side panel: <code>NewEvent</code>'s <code>PreviewCollapse</code> + <code>ExtendedDrawer</code> (360px).</li>
        <li>Field picker: MUI <code>Select</code> with <code>ListSubheader</code> groups. Preview: <code>TemplatePreview</code>. Switches: <code>IOSSwitch</code>.</li></ul>
      <h3>API needed</h3><ol>${API_LIST.map(([h, b]) => `<li><b>${h}.</b> ${b}</li>`).join("")}</ol>
      <p>Assumed available: whether WhatsApp is connected, the approved templates list, the team members list, the wallet balance.</p>
      <h3>Pattern to reuse later</h3><p>Template category and language selectors may help when template lists grow; they are out of scope for this approved direction.</p>
      <h3>Colour gaps</h3><ul><li>Brand blue <code>--primary-main</code> #12b0ee is 2.48:1 on white: below AA for white text on primary buttons, stepper numbers and links. That's the app's look, kept; no darker primary token exists.</li><li>The switch's off track is hard-coded in <code>IOSSwitch</code> (#E9E9EA / #39393D); shown with <code>--bg-light-grey</code>.</li></ul>`;
    document.body.append(tab, panel);
    tab.addEventListener("click", () => { panel.classList.add("open"); panel.querySelector("[data-close]").focus(); });
    panel.querySelector("[data-close]").addEventListener("click", () => { panel.classList.remove("open"); tab.focus(); });
    panel.querySelectorAll("[data-theme-set]").forEach((b) => b.addEventListener("click", () => {
      const p = new URLSearchParams(location.search);
      p.set("theme", b.dataset.themeSet);
      location.search = p.toString();
    }));
  }

  const PAGE_HTML = `<div class="page" aria-hidden="true"><div class="page-top"><img src="../_static/images/svg/icon.svg" alt=""><b>Integrations</b><span class="muted">/ Google Calendar</span></div>
    <div class="page-body"><div class="page-card"><h2><span class="mi" style="color:var(--google-blue)">event</span>Google Calendar</h2>
    <p>Let clients book time with your team from a booking page.</p>
    <div class="page-row"><span class="mi">calendar_month</span><b>Product demo</b><span>30 min · Mon–Fri</span></div>
    <div class="page-row"><span class="mi">calendar_month</span><b>Clinic consultation</b><span>60 min · Mon–Sat</span></div></div></div></div>
    <div class="backdrop"></div>`;

  document.addEventListener("DOMContentLoaded", () => document.body.append(tip, snackEl, menuEl));

  window.CBN = {
    params, state, theme, STATES, TEMPLATES, templates, FIELD_GROUPS, FIELD, SAMPLE, HOST, MEMBERS, TIPS, WA_SVG, PAGE_HTML, ROUTES,
    STEP_LABELS, MAX_REMINDERS, NEW_TAB_HINT,
    editMode, whatsappOff, noTemplates, lowWallet, openParam, tabParam,
    makeConfig, makeAvail, tplById, slotsOf, problems, errorsOf, rowStatus, statusHTML, firstProblem, notifErrorCount,
    whenLabel, timeLabel, previewHTML, editorHTML, audienceLine, recipientsHTML, recipientsLabel, availabilityHTML, bindAvailability,
    stepperHTML, tabsHTML, bindTabs, footerHTML, stubHTML, alertsHTML, apiChip, routeLink, switchHTML, snack, closeMenu,
    bindActions, findNode, allNodes, addReminder, sortReminders, mountNotes, esc,
  };
})();
