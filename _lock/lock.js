// Unlock runtime for every published page. Public file: it must never contain or hint at the passwords.
//
// Each page carries { b: content key id, it: PBKDF2 iterations, w: wrapped content keys, f: encrypted page }.
// The password unwraps the build's content key (one wrap per password); the content key is kept in
// sessionStorage, so the unlock lasts for this tab only: reloads and pages opened in the same tab reuse it,
// a new tab asks again. "Remember me on this browser" also keeps it in localStorage, until Lock is pressed or
// the yearly re-key gives the pages a new key. The password itself is never stored.
//
// Freshness: GitHub Pages lets browsers reuse a page for 10 minutes, and a normal reload doesn't revalidate the
// pages inside a showcase's iframes. Each page also carries r, the release (deploy) it was built in; before
// showing anything it asks version.json (never cached) for the live release, and a page from an older release
// refetches itself and reloads. An open tab checks again when it regains focus and offers a Reload.
(() => {
  "use strict";

  const STORE = "es-mockups:keys";
  const FILE_INFO = new TextEncoder().encode("es-mockups/file/v1");
  const subtle = window.crypto && window.crypto.subtle;
  const dataEl = document.getElementById("es-lock-data");
  const data = dataEl ? JSON.parse(dataEl.textContent) : null;
  const self = document.currentScript && document.currentScript.src;
  const VERSION_URL = self ? new URL("../version.json", self).href : null;
  const RELEASE_MEMO = "es-mockups:release";

  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const b64 = (bytes) => btoa(String.fromCharCode.apply(null, bytes));

  // Storage access can throw (blocked site data, some private windows): the page then just asks again next time.
  function storage(name) {
    try {
      return window[name];
    } catch {
      return null;
    }
  }

  function readFrom(store) {
    try {
      return (store && JSON.parse(store.getItem(STORE))) || {};
    } catch {
      return {};
    }
  }

  function writeTo(store, keys) {
    try {
      if (!store) return;
      if (Object.keys(keys).length) store.setItem(STORE, JSON.stringify(keys));
      else store.removeItem(STORE);
    } catch {
      // see storage()
    }
  }

  const tab = storage("sessionStorage");
  const browser = storage("localStorage");
  const readKeys = () => ({ ...readFrom(browser), ...readFrom(tab) });

  // Keep the last few content keys, so a page cached from an older key (last year's, or a seedless local deploy) still opens.
  function addKey(store, build, raw) {
    const keys = readFrom(store);
    delete keys[build];
    keys[build] = b64(raw);
    const ids = Object.keys(keys);
    while (ids.length > 3) delete keys[ids.shift()];
    writeTo(store, keys);
  }

  function saveKey(build, raw, remember) {
    addKey(tab, build, raw);
    if (remember) addKey(browser, build, raw);
    else writeTo(browser, {});
  }

  function forgetKey(build) {
    for (const store of [tab, browser]) {
      const keys = readFrom(store);
      delete keys[build];
      writeTo(store, keys);
    }
  }

  async function decryptBlob(raw, blob) {
    const [salt, iv, ct] = blob;
    const base = await subtle.importKey("raw", raw, "HKDF", false, ["deriveKey"]);
    const key = await subtle.deriveKey(
      { name: "HKDF", hash: "SHA-256", salt: unb64(salt), info: FILE_INFO },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"],
    );
    const gz = await subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, key, unb64(ct));
    const stream = new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).text();
  }

  async function unwrap(password) {
    const base = await subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
    return Promise.any(
      data.w.map(async ([salt, iv, ct]) => {
        const kek = await subtle.deriveKey(
          { name: "PBKDF2", hash: "SHA-256", salt: unb64(salt), iterations: data.it },
          base,
          { name: "AES-GCM", length: 256 },
          false,
          ["decrypt"],
        );
        return new Uint8Array(await subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, kek, unb64(ct)));
      }),
    );
  }

  // Release ids are base-36 build times, so "newer" is a number comparison.
  const isNewer = (live, mine) => parseInt(live, 36) > parseInt(mine, 36);

  // A page and its iframes load together: they share one answer for a few seconds instead of asking each.
  async function liveRelease(useMemo) {
    if (useMemo) {
      try {
        const memo = JSON.parse(tab.getItem(RELEASE_MEMO));
        if (memo && Date.now() - memo.at < 5000) return memo.v;
      } catch {
        // no memo
      }
    }
    const res = await fetch(`${VERSION_URL}?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { v } = await res.json();
    try {
      tab.setItem(RELEASE_MEMO, JSON.stringify({ v, at: Date.now() }));
    } catch {
      // no memo
    }
    return v;
  }

  // Resolves true when this page is from an older release and a fresh copy is loading instead.
  async function refreshIfStale() {
    if (!data.r || !VERSION_URL) return false;
    let live;
    try {
      live = await Promise.race([liveRelease(true), new Promise((_, fail) => setTimeout(fail, 2500))]);
    } catch {
      return false; // offline or slow: show what we have
    }
    if (!isNewer(live, data.r)) return false;
    // Once per release and URL (showcases load one page with several queries), so a slow CDN can't loop.
    const tried = `es-mockups:refreshed:${location.pathname}${location.search}`;
    try {
      if (tab.getItem(tried) === live) return false;
      tab.setItem(tried, live);
    } catch {
      return false;
    }
    try {
      await fetch(location.href, { cache: "reload" }); // replaces the cached copy the reload would reuse
    } catch {
      // the reload still revalidates a top-level page
    }
    location.reload();
    return true;
  }

  function showUpdatePrompt() {
    const host = document.createElement("div");
    host.setAttribute("data-es-mockups-update", "");
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>
      :host { all: initial; position: fixed; z-index: 2147483647; left: 50%; bottom: 20px; transform: translateX(-50%); max-width: calc(100vw - 32px); font: 500 14px/1.4 Roboto, system-ui, -apple-system, "Segoe UI", sans-serif; }
      .t { display: flex; align-items: center; gap: 12px; padding: 8px 8px 8px 16px; border-radius: 12px; background: #24272c; color: #f8fafc; box-shadow: 0 12px 32px -12px #0000008c; }
      button { min-height: 36px; border: 0; border-radius: 8px; font: inherit; cursor: pointer; }
      .r { padding: 0 14px; background: #12b0ee; color: #0f172a; font-weight: 600; }
      .x { width: 36px; background: transparent; color: #cbd5e1; font-size: 20px; line-height: 1; }
      .x:hover { color: #f8fafc; }
      button:focus-visible { outline: 2px solid #32c5ff; outline-offset: 2px; }
    </style><div class="t" role="status"><span>New version available.</span><button class="r" type="button">Reload</button><button class="x" type="button" aria-label="Dismiss">×</button></div>`;
    root.querySelector(".r").addEventListener("click", () => location.reload());
    root.querySelector(".x").addEventListener("click", () => host.remove());
    document.body.appendChild(host);
  }

  // Top window only: one prompt per tab, not one per iframe.
  function watchForUpdates() {
    let top = false;
    try {
      top = window.top === window;
    } catch {
      // cross-origin parent
    }
    if (!top || !data.r || !VERSION_URL) return;
    let shown = false;
    const check = async () => {
      if (shown || document.visibilityState !== "visible") return;
      try {
        if (isNewer(await liveRelease(false), data.r)) {
          shown = true;
          showUpdatePrompt();
        }
      } catch {
        // try again later
      }
    };
    setInterval(check, 60_000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
  }

  // document.open() drops listeners added before it, so the watcher starts after the page is written.
  function render(html) {
    document.open();
    document.write(html);
    document.close();
    watchForUpdates();
  }

  // Used by the index page to load its encrypted search index with the key from this tab.
  window.esMockups = {
    async fetchText(url) {
      const res = await fetch(url, { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.json();
      const key = readKeys()[blob.b];
      if (!key) throw new Error("locked");
      return decryptBlob(unb64(key), blob.f);
    },
    lock() {
      writeTo(tab, {});
      writeTo(browser, {});
      location.reload();
    },
  };

  const lock = document.getElementById("lock");
  const form = document.getElementById("lock-form");
  const input = document.getElementById("lock-pw");
  const msg = document.getElementById("lock-msg");
  const submit = document.getElementById("lock-submit");
  const reveal = document.getElementById("lock-reveal");
  const intro = document.getElementById("lock-intro");
  const remember = document.getElementById("lock-remember");
  const note = document.getElementById("lock-note");

  function setMessage(text, isError) {
    msg.textContent = text;
    msg.classList.toggle("is-error", Boolean(isError));
    if (isError) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function showForm(note) {
    if (note) intro.textContent = note;
    lock.hidden = false;
    input.focus();
  }

  if (!data || !subtle || typeof DecompressionStream === "undefined") {
    lock.hidden = false;
    form.hidden = true;
    document.getElementById("lock-unsupported").hidden = false;
    return;
  }

  function paintNote() {
    note.textContent = remember.checked
      ? "Stays unlocked on this browser until you press Lock or the password changes."
      : "Stays unlocked in this tab until you close it.";
  }
  // Someone who chose to be remembered keeps that choice when the yearly re-key asks again.
  remember.checked = Object.keys(readFrom(browser)).length > 0;
  paintNote();
  remember.addEventListener("change", paintNote);

  reveal.addEventListener("click", () => {
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    reveal.setAttribute("aria-pressed", String(show));
    reveal.textContent = show ? "Hide" : "Show";
    input.focus();
  });

  input.addEventListener("input", () => {
    if (input.hasAttribute("aria-invalid")) setMessage("", false);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = input.value;
    if (!password) {
      setMessage("Enter the password.", true);
      input.focus();
      return;
    }
    form.setAttribute("aria-busy", "true");
    submit.disabled = true;
    submit.textContent = "Unlocking…";
    setMessage("", false);
    let raw;
    try {
      raw = await unwrap(password);
    } catch {
      form.removeAttribute("aria-busy");
      submit.disabled = false;
      submit.textContent = "Unlock";
      setMessage("That password didn't work. Check it and try again.", true);
      input.select();
      input.focus();
      return;
    }
    saveKey(data.b, raw, remember.checked);
    render(await decryptBlob(raw, data.f));
  });

  (async () => {
    if (await refreshIfStale()) return;
    const keys = readKeys();
    const saved = keys[data.b];
    if (!saved) {
      showForm(
        Object.keys(keys).length ? "The mockups were re-keyed since you last unlocked them. Enter the password again." : "",
      );
      return;
    }
    decryptBlob(unb64(saved), data.f).then(render, () => {
      forgetKey(data.b);
      showForm();
    });
  })();
})();
