/* Mockup chrome shared by every direction page.

   Chrome.init({
     eyebrow: "Direction A", title: "Command palette",
     states: { empty(), typing(), results(), noResults(), jumped() },   // each direction resets + applies a state
     how: {
       intro: "html",
       keys: [["⌘F|Ctrl F", "Open search"], …],   // "|" splits key caps; Mac/Windows forms are picked automatically
       canvas: ["what happens on the canvas", …],
       focus: "html for the Cmd/Ctrl+F focus rule",
       questions: ["open question", …],
     },
   }) -> { frame }          // mount the builder into Chrome.frame
   Chrome.start()           // call once the direction is set up: applies ?w=820&theme=dark&state=results&how=1
   ?motion=reduce           // set on load (in init): html[data-motion="reduce"], Builder.reducedMotion() is true,
                            // so the reduced-motion version can be reviewed without changing the OS setting
   Chrome.setState(id), Chrome.setWidth(1440|820), Chrome.setTheme("light"|"dark")
   Chrome.onReset(fn)       // called before every state change, so the direction can close its UI
*/
(function () {
  const STATES = [
    ["empty", "Empty"],
    ["typing", "Typing"],
    ["results", "Results"],
    ["noResults", "No results"],
    ["jumped", "Jumped"],
  ];
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const store = {
    get(k) {
      try {
        return localStorage.getItem("chatflow-search:" + k);
      } catch (e) {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("chatflow-search:" + k, v);
      } catch (e) {}
    },
  };
  const ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/></svg>';
  const HELP = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/></svg>';

  let opts = {};
  let resetFns = [];
  let current = null;
  const el = {};

  const keyCaps = (spec) => {
    const parts = spec.split("|");
    const pick = parts.length > 1 ? (isMac ? parts[0] : parts[1]) : parts[0];
    return pick
      .split(" + ")
      .map((k) => `<kbd class="mk-kbd">${k}</kbd>`)
      .join("");
  };

  function init(o) {
    opts = o;
    if (new URLSearchParams(location.search).get("motion") === "reduce") document.documentElement.dataset.motion = "reduce";
    const how = o.how || {};
    document.body.insertAdjacentHTML(
      "afterbegin",
      `<header class="mk-chrome" id="mk-chrome">
        <a class="mk-back" href="./">${ARROW}All directions</a>
        <div class="mk-title"><span class="mk-eyebrow">${o.eyebrow || ""}</span><h1>${o.title || ""}</h1></div>
        <span class="mk-focus" id="mk-focus" aria-live="polite"></span>
        <div class="mk-group" role="group" aria-label="State"><span class="mk-group-label" aria-hidden="true">State</span>
          <div class="mk-seg" id="mk-states">${STATES.map(([id, l]) => `<button type="button" data-state="${id}" aria-pressed="false">${l}</button>`).join("")}</div></div>
        <div class="mk-group" role="group" aria-label="Frame width"><span class="mk-group-label" aria-hidden="true">Width</span>
          <div class="mk-seg" id="mk-width"><button type="button" data-w="1440" aria-pressed="true">1440</button><button type="button" data-w="820" aria-pressed="false">820</button></div></div>
        <button type="button" class="mk-btn" id="mk-theme" aria-pressed="false">${MOON}<span>Dark</span></button>
        <button type="button" class="mk-btn" id="mk-how-btn" aria-expanded="false" aria-controls="mk-how">${HELP}How it works</button>
      </header>
      <section class="mk-how" id="mk-how" hidden aria-label="How it works">
        ${how.intro ? `<p class="mk-how-intro">${how.intro}</p>` : ""}
        <div class="mk-how-grid">
          <div><h2>Keyboard</h2><dl class="mk-keys">${(how.keys || []).map(([k, d]) => `<dt>${keyCaps(k)}</dt><dd>${d}</dd>`).join("")}</dl></div>
          <div><h2>On the canvas</h2><ul>${(how.canvas || []).map((x) => `<li>${x}</li>`).join("")}</ul></div>
          <div><h2>${isMac ? "⌘F" : "Ctrl F"}: when search opens</h2>${how.focus || ""}</div>
          <div><h2>Open questions</h2><ul>${(how.questions || []).map((x) => `<li>${x}</li>`).join("")}</ul></div>
        </div>
      </section>
      <div class="mk-stage"><div class="mk-frame" id="mk-frame" data-width="1440"></div></div>`,
    );
    el.frame = document.getElementById("mk-frame");
    el.chrome = document.getElementById("mk-chrome");
    el.focus = document.getElementById("mk-focus");
    document.getElementById("mk-states").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b) setState(b.dataset.state);
    });
    document.getElementById("mk-width").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b) setWidth(Number(b.dataset.w));
    });
    document.getElementById("mk-theme").addEventListener("click", () =>
      setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"),
    );
    const hb = document.getElementById("mk-how-btn");
    hb.addEventListener("click", () => toggleHow());
    const syncH = () => document.documentElement.style.setProperty("--mk-chrome-h", el.chrome.offsetHeight + "px");
    new ResizeObserver(syncH).observe(el.chrome);
    document.addEventListener("focusin", updateFocus);
    document.addEventListener("focusout", () => setTimeout(updateFocus, 0));
    setTheme(initialTheme(), true);
    updateFocus();
    return { frame: el.frame };
  }

  function initialTheme() {
    const q = new URLSearchParams(location.search).get("theme");
    if (q) return q;
    const s = store.get("theme");
    if (s) return s;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function toggleHow(force) {
    const hb = document.getElementById("mk-how-btn");
    const panel = document.getElementById("mk-how");
    const open = force ?? panel.hidden;
    panel.hidden = !open;
    hb.setAttribute("aria-expanded", String(open));
  }

  function updateFocus() {
    const a = document.activeElement;
    const inBuilder = a && a.closest && a.closest(".bd");
    const tf = window.Builder && window.Builder.isTextField(a);
    const own = a && a.closest && a.closest("[data-search-ui]");
    const k = isMac ? "⌘F" : "Ctrl F";
    let mode = "browser";
    let txt;
    if (own) {
      mode = "search";
      txt = `<b>In search</b> · ${k} selects the query`;
    } else if (inBuilder && !tf) {
      mode = "search";
      txt = `<b>Canvas focused</b> · ${k} opens search`;
    } else if (inBuilder && tf) {
      txt = `<b>Text field</b> · ${k} is browser find`;
    } else {
      txt = `<b>Outside builder</b> · ${k} is browser find`;
    }
    el.focus.dataset.mode = mode;
    el.focus.innerHTML = txt;
  }

  function setTheme(t, silent) {
    document.documentElement.dataset.theme = t;
    const b = document.getElementById("mk-theme");
    b.setAttribute("aria-pressed", String(t === "dark"));
    b.querySelector("span").textContent = "Dark";
    if (!silent) store.set("theme", t);
    opts.onTheme && opts.onTheme(t);
  }

  // Scale the frame down (CSS zoom) when the window is narrower than the frame, so the whole builder is visible
  function fitFrame() {
    const stage = el.frame && el.frame.parentElement;
    if (!stage) return;
    const w = Number(el.frame.dataset.width) || 1440;
    const scale = Math.min(1, (stage.clientWidth - 32) / (w + 2));
    el.frame.style.zoom = scale < 1 ? String(Math.round(scale * 1000) / 1000) : "";
  }
  window.addEventListener("resize", () => fitFrame());

  function setWidth(w) {
    el.frame.dataset.width = String(w);
    fitFrame();
    document.querySelectorAll("#mk-width button").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.w) === w)));
    store.set("width", String(w));
    if (window.Builder && window.Builder.root) window.Builder.setWidth(w);
    opts.onWidth && opts.onWidth(w);
    if (current) setTimeout(() => setState(current), 30);
  }

  function setState(id) {
    current = id;
    document.querySelectorAll("#mk-states button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.state === id)));
    resetFns.forEach((f) => f(id));
    const fn = opts.states && opts.states[id];
    if (fn) fn();
  }

  function start() {
    const q = new URLSearchParams(location.search);
    const w = Number(q.get("w") || store.get("width") || 1440);
    el.frame.dataset.width = String(w);
    fitFrame();
    document.querySelectorAll("#mk-width button").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.w) === w)));
    if (window.Builder && window.Builder.root) window.Builder.setWidth(w);
    if (q.get("how") === "1") toggleHow(true);
    const s = q.get("state");
    if (s) setTimeout(() => setState(s), 120);
  }

  window.Chrome = {
    init,
    start,
    setState,
    setWidth,
    setTheme,
    toggleHow,
    onReset: (fn) => resetFns.push(fn),
    clearState() {
      current = null;
      document.querySelectorAll("#mk-states button").forEach((b) => b.setAttribute("aria-pressed", "false"));
    },
    get frame() {
      return el.frame;
    },
    isMac,
  };
})();
