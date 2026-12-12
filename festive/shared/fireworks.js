/* Diwali baseline effects, shared by every mock: fireworks + sparkler cursor.
   Plain-JS port of wesite/components/Fireworks.tsx and Diwali/SparklerCursor.tsx.

   Usage (after the DOM is ready):
     DiwaliBase.start({
       fireworks: true,          // default true
       sparkler: true,           // default true
       fireworksBounds: el,      // optional: launch only above this element's box (e.g. the hero photo)
       fireworksBlend: "lighter" // "lighter" over dark/photo backgrounds (glow), "source-over" over white UI
       fireworksGap: [650, 1600] // ms between launches
     });

   Both canvases are fixed, pointer-events:none, and render nothing under
   prefers-reduced-motion. The sparkler only runs for a real mouse. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rand = (a, b) => Math.random() * (b - a) + a;
  const pick = (l) => l[Math.floor(Math.random() * l.length)];

  const makeCanvas = (z) => {
    const c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    c.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:${z}`;
    document.body.appendChild(c);
    const ctx = c.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const size = { w: 0, h: 0 };
    const resize = () => {
      size.w = window.innerWidth;
      size.h = window.innerHeight;
      c.width = Math.round(size.w * dpr);
      c.height = Math.round(size.h * dpr);
      c.style.width = size.w + "px";
      c.style.height = size.h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    return { c, ctx, size };
  };

  /* ── Fireworks ─────────────────────────────────────────────────────── */
  const PALETTE = [
    [255, 196, 64], [255, 92, 120], [96, 165, 250], [167, 139, 250],
    [52, 211, 153], [255, 255, 255], [255, 140, 56],
  ];
  const GRAVITY = 0.045;
  const FRICTION = 0.975;

  function fireworks(opts) {
    const { ctx, size } = makeCanvas(9998);
    const blend = opts.fireworksBlend || "lighter";
    const gap = opts.fireworksGap || [650, 1600];
    const bounds = opts.fireworksBounds || null;
    const rockets = [];
    let sparks = [];
    let nextLaunch = performance.now() + 400;
    let raf = 0, sleep = 0, last = performance.now();

    const area = () => {
      if (!bounds) return { left: 0, right: size.w, top: 0, bottom: size.h };
      const r = bounds.getBoundingClientRect();
      return { left: r.left, right: r.right, top: Math.max(r.top, 0), bottom: Math.min(r.bottom, size.h) };
    };

    const launch = () => {
      const a = area();
      const h = a.bottom - a.top;
      if (h < 80) return;
      const x = rand(a.left + (a.right - a.left) * 0.12, a.right - (a.right - a.left) * 0.12);
      const targetY = rand(a.top + h * 0.1, a.top + h * 0.42);
      rockets.push({
        x, y: a.bottom + 10, vx: rand(-0.6, 0.6),
        vy: -Math.sqrt(2 * GRAVITY * 1.6 * (a.bottom - targetY)),
        targetY, color: pick(PALETTE),
      });
    };

    const explode = (r) => {
      const count = Math.round(rand(65, 95));
      const kind = Math.random();
      const ring = kind < 0.25;
      const second = kind > 0.7 ? pick(PALETTE) : null;
      const power = rand(3.2, 5.2);
      for (let i = 0; i < count && sparks.length < 900; i++) {
        const angle = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
        const speed = ring ? power : power * Math.sqrt(Math.random());
        sparks.push({
          x: r.x, y: r.y, px: r.x, py: r.y,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          life: 1, decay: rand(0.011, 0.02), size: rand(1.2, 2.2),
          color: second && i % 2 ? second : r.color, twinkle: Math.random() < 0.25,
        });
      }
    };

    const frame = (now) => {
      raf = 0;
      const step = Math.min((now - last) / 16.67, 3);
      last = now;
      if (now >= nextLaunch) {
        launch();
        if (Math.random() < 0.2) launch();
        nextLaunch = now + rand(gap[0], gap[1]);
      }
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0,0,0,${Math.min(0.28 * step, 1)})`;
      ctx.fillRect(0, 0, size.w, size.h);
      ctx.globalCompositeOperation = blend;
      ctx.lineCap = "round";

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        const px = r.x, py = r.y;
        r.vy += GRAVITY * step; r.x += r.vx * step; r.y += r.vy * step;
        ctx.strokeStyle = `rgba(${r.color[0]},${r.color[1]},${r.color[2]},0.9)`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(r.x, r.y); ctx.stroke();
        if (r.vy >= -0.4 || r.y <= r.targetY) { explode(r); rockets.splice(i, 1); }
      }
      const drag = Math.pow(FRICTION, step);
      for (const s of sparks) {
        s.px = s.x; s.py = s.y;
        s.vx *= drag; s.vy = s.vy * drag + GRAVITY * step;
        s.x += s.vx * step; s.y += s.vy * step;
        s.life -= s.decay * step;
        const flicker = s.twinkle ? (Math.random() < 0.5 ? 0.25 : 1) : 1;
        ctx.strokeStyle = `rgba(${s.color[0]},${s.color[1]},${s.color[2]},${Math.max(s.life, 0) * flicker})`;
        ctx.lineWidth = s.size;
        ctx.beginPath(); ctx.moveTo(s.px, s.py); ctx.lineTo(s.x, s.y); ctx.stroke();
      }
      sparks = sparks.filter((s) => s.life > 0 && s.y < size.h + 20);

      if (rockets.length || sparks.length) raf = requestAnimationFrame(frame);
      else {
        ctx.clearRect(0, 0, size.w, size.h);
        sleep = setTimeout(start, Math.max(nextLaunch - performance.now(), 0));
      }
    };
    function start() {
      clearTimeout(sleep); sleep = 0;
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    const stop = () => { cancelAnimationFrame(raf); clearTimeout(sleep); raf = 0; sleep = 0; };
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    if (!document.hidden) start();
  }

  /* ── Sparkler cursor ───────────────────────────────────────────────── */
  const SPARK_COLORS = [[255, 214, 102], [255, 244, 214], [255, 166, 77], [255, 196, 64]];

  function sparkler() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const { ctx, size } = makeCanvas(9999);
    let sparks = [], raf = 0, last = 0, lastX = null, lastY = null;

    const emit = (x, y, n) => {
      for (let i = 0; i < n && sparks.length < 260; i++) {
        const a = rand(0, Math.PI * 2), sp = rand(0.4, 2.6);
        sparks.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.6, life: 1,
          decay: rand(0.03, 0.06), size: rand(0.8, 1.8), color: pick(SPARK_COLORS),
        });
      }
    };
    const frame = (now) => {
      const step = last ? Math.min((now - last) / 16.67, 3) : 1;
      last = now;
      ctx.clearRect(0, 0, size.w, size.h);
      ctx.globalCompositeOperation = "source-over";
      ctx.lineCap = "round";
      for (const s of sparks) {
        const px = s.x, py = s.y;
        s.vx *= Math.pow(0.94, step);
        s.vy = s.vy * Math.pow(0.94, step) + 0.08 * step;
        s.x += s.vx * step; s.y += s.vy * step;
        s.life -= s.decay * step;
        ctx.strokeStyle = `rgba(${s.color[0]},${s.color[1]},${s.color[2]},${Math.max(s.life, 0)})`;
        ctx.lineWidth = s.size;
        ctx.beginPath(); ctx.moveTo(px - s.vx * 1.5, py - s.vy * 1.5); ctx.lineTo(s.x, s.y); ctx.stroke();
      }
      sparks = sparks.filter((s) => s.life > 0);
      if (sparks.length) raf = requestAnimationFrame(frame);
      else { raf = 0; last = 0; ctx.clearRect(0, 0, size.w, size.h); }
    };
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const x = e.clientX, y = e.clientY;
      if (lastX !== null) {
        const steps = Math.min(Math.floor(Math.hypot(x - lastX, y - lastY) / 12), 6);
        for (let i = 1; i <= steps; i++) {
          const t = i / (steps + 1);
          emit(lastX + (x - lastX) * t, lastY + (y - lastY) * t, 1);
        }
      }
      emit(x, y, 3);
      lastX = x; lastY = y;
      if (!raf) raf = requestAnimationFrame(frame);
    }, { passive: true });
    document.addEventListener("pointerleave", () => { lastX = null; lastY = null; });
  }

  window.DiwaliBase = {
    start(opts = {}) {
      if (reduce.matches) return;
      if (opts.fireworks !== false) fireworks(opts);
      if (opts.sparkler !== false) sparkler();
    },
  };
})();
