/* ?decor=example-demo — proves the stage wiring. Draws an outline in each slot and logs ctx. */
(function () {
  function box(cls, label) {
    var el = document.createElement("div");
    el.className = "demo-box " + cls;
    el.textContent = label;
    return el;
  }

  window.FestiveDecor = {
    notes:
      "<h3>example / demo</h3>" +
      "<p>Wiring check only: each slot gets a dashed outline with its name.</p>" +
      "<ul><li>pink: <code>data-area=\"hero\"</code> / <code>\"mobile-top\"</code></li>" +
      "<li>blue: the panel edge (<code>--panel-edge</code>)</li>" +
      "<li>orange: <code>headerLantern</code>, green: <code>headerLights</code>, violet: <code>greeting</code></li></ul>",

    mount: function (slots, ctx) {
      console.log("[example-demo] mount", ctx);
      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        var top = slots.public.querySelector('[data-area="mobile-top"]');
        if (hero) hero.appendChild(box("demo-area", "public · hero"));
        if (top) top.appendChild(box("demo-area", "public · mobile-top"));
        if (!ctx.isMobile) slots.public.appendChild(box("demo-edge", ""));
      }
      if (slots.headerLantern) slots.headerLantern.appendChild(box("demo-lantern", "lantern"));
      if (slots.headerLights) slots.headerLights.appendChild(box("demo-lights", "lights"));
      if (slots.greeting) {
        var d = ctx.date.toISOString().slice(0, 10);
        slots.greeting.appendChild(
          box("demo-greeting", "greeting · " + ctx.page + " · Hello " + ctx.name + " · " + d + " · " + ctx.theme + (ctx.reducedMotion ? " · reduced motion" : ""))
        );
      }
    },
  };
})();
