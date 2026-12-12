/* New Year · D · "Page one": a tear-off desk calendar and the year laid out as a ruler. The last leaves of the
   old year thin out day by day, and on 1 January the 31st is torn off to show page one. No fireworks, confetti or
   clock. Plain script, no build. */
(function () {
  "use strict";

  var P = "ny-d-";
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  function el(tag, cls, parent, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function daysIn(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
  }

  /* Where we are: "ahead" (any day before New Year's Eve), "eve" (31 Dec) or "new" (January) */
  function readDate(date) {
    var y = date.getFullYear();
    var m = date.getMonth();
    var d = date.getDate();
    var doy = Math.round((new Date(y, m, d) - new Date(y, 0, 1)) / 86400000) + 1;
    var total = daysIn(y);
    return {
      phase: m === 0 ? "new" : m === 11 && d === 31 ? "eve" : "ahead",
      year: y,
      next: m === 0 ? y : y + 1,
      month: m,
      day: d,
      dow: date.getDay(),
      doy: doy,
      total: total,
      left: total - doy,
      frac: doy / total,
    };
  }

  function leafHtml(cls, month, year, day, dow) {
    return '<div class="' + P + "leaf " + cls + '">' +
      '<span class="' + P + 'leaf-month">' + MONTHS[month] + " " + year + "</span>" +
      '<b class="' + P + 'leaf-day">' + day + "</b>" +
      '<span class="' + P + 'leaf-dow">' + DAYS[dow] + "</span></div>";
  }

  /* The calendar block: brass binding, the stack of leaves still to come, today's leaf, and on 1 January the old
     31st on top, which is torn away once. Sized in em, so one component serves hero, header and greeting. */
  function calendar(info, still, extra) {
    var pages = info.phase === "new" ? 6 : Math.min(6, Math.max(1, info.left + 1));
    var html = '<div class="' + P + "cal " + P + info.phase + " " + (extra || "") + '" style="--pages:' + pages + '" aria-hidden="true">' +
      '<div class="' + P + 'stack"></div>' +
      leafHtml(P + "today", info.month, info.year, info.day, info.dow);
    if (info.phase === "new" && info.day === 1 && !still) {
      var eve = new Date(info.year - 1, 11, 31);
      html += leafHtml(P + "old", 11, info.year - 1, 31, eve.getDay());
    }
    return html + '<div class="' + P + 'bind"><i></i><i></i></div></div>';
  }

  /* The year as a ruler: twelve months, a gold fill up to today, and a marker */
  function ruler(info, dir) {
    var letters = "";
    for (var i = 0; i < 12; i++) {
      letters += '<span style="--i:' + i + '"' + (i === info.month ? ' class="' + P + 'now"' : "") + ">" + MONTHS[i].charAt(0) + "</span>";
    }
    var label = info.phase === "new"
      ? "Day " + info.doy + " of " + info.total
      : info.left === 0 ? "Last day of " + info.year : info.left + (info.left === 1 ? " day" : " days") + " to " + info.next;
    return '<div class="' + P + "ruler " + P + "ruler-" + dir + '" style="--f:' + info.frac.toFixed(4) + '" aria-hidden="true">' +
      '<div class="' + P + 'ticks"></div><div class="' + P + 'fill"></div>' +
      '<div class="' + P + 'months">' + letters + "</div>" +
      '<div class="' + P + 'mark"><i></i><span>' + label + "</span></div></div>";
  }

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  var CLOSE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4Z" fill="currentColor"/></svg>';

  function greeting(slot, ctx) {
    var timer = null;
    var mountedAt = Date.now();

    function render(date) {
      if (timer) { clearInterval(timer); timer = null; }
      slot.innerHTML = "";
      var info = readDate(date);
      var still = ctx.reducedMotion;
      var card = el("div", P + "greeting " + P + "g-" + info.phase + (still ? " " + P + "still" : ""), slot);
      card.setAttribute("role", "status");
      el("span", P + "g-cal", card, calendar(info, still, P + "mini"));

      var name = escapeHtml(ctx.name);
      var text;
      if (info.phase === "new") {
        text = "<b>Happy New Year, " + name + "!</b> Page " + info.doy + " of " + info.total +
          ". Here’s to quicker replies and customers who keep coming back.";
      } else if (info.phase === "eve") {
        text = "<b>Happy New Year’s Eve, " + name + "!</b> " + info.next + ' begins in <span class="' + P + 'count" role="timer" aria-live="off"></span>. ' +
          "Close the laptop a little early tonight.";
      } else {
        text = "<b>Here’s to " + info.next + ", " + name + "!</b> " +
          (info.left === 1 ? "One day" : info.left + " days") + " left on this year’s calendar, and the next page is yours to write.";
      }
      el("p", P + "g-text", card, text);

      var close = el("button", P + "g-close", card, CLOSE_SVG);
      close.type = "button";
      close.setAttribute("aria-label", "Dismiss");
      close.addEventListener("click", function () {
        if (timer) clearInterval(timer);
        card.classList.add(P + "leaving");
        setTimeout(function () { card.remove(); }, still ? 0 : 220);
      });

      // New Year's Eve: count down to the user's local midnight, then turn the page. The interval only rewrites
      // one text node, stops at midnight and on dismiss. Reduced motion: minutes only, updated once a minute.
      if (info.phase === "eve") {
        var out = card.querySelector("." + P + "count");
        var midnight = new Date(date.getFullYear() + 1, 0, 1).getTime();
        var tick = function () {
          var ms = midnight - date.getTime() - (Date.now() - mountedAt);
          if (ms <= 0) { render(new Date(midnight + 1000)); return; }
          var s = Math.floor(ms / 1000);
          var h = Math.floor(s / 3600);
          var m = Math.floor((s % 3600) / 60);
          out.textContent = still ? (h ? h + " h " : "") + (m + 1) + " min" : pad(h) + ":" + pad(m) + ":" + pad(s % 60);
        };
        tick();
        timer = setInterval(tick, still ? 30000 : 1000);
      }
    }

    render(ctx.date);
  }

  window.FestiveDecor = {
    notes:
      "<h3>New Year · D · Page one</h3>" +
      "<p>Fireworks, confetti and a clock are taken by A, B and C, and all three are about midnight. This one is about the <i>year</i>: a tear-off desk calendar, the kind that sits by a shop's till, and the twelve months laid out as a ruler. It is calmer than a party, it has a reason to change every day of the window, and the turn of the year gets one small physical moment: the 31st is torn off.</p>" +
      "<p>Colours: gold <code>#D9A93A</code> / <code>#F3D27A</code>, champagne paper <code>#FBF4E4</code>, midnight navy <code>#14213D</code>, brass <code>#9C7424</code>; the 1 January numeral is brand blue (<code>--primary-main</code>). Card chrome uses theme tokens.</p>" +
      "<ul>" +
      "<li><b>Public · desk calendar</b> (HTML + CSS, one <code>Calendar</code> component sized in em, <b>M</b>): shows the real date from <code>ctx.date</code>. 27–30 Dec: the stack of leaves underneath thins by a page a day. 31 Dec: the last leaf lifts at the corner, waiting. 1 Jan: the old 31st is torn off once (1.5s) to show a gold-edged page one. A midnight wash sits behind it so it reads on any hero photo. Reduced motion: no lift, no tear, the right leaf is simply there.</li>" +
      "<li><b>Public · year ruler</b> (CSS gradients, <b>S</b>): down the seam in place of string lights: month ticks and initials, a gold fill from January to today that grows once on load, a diamond at today, and a label pinned at the top reading “4 days to 2027” / “Last day of 2026” / “Day 1 of 365”. Under 900px the ruler runs across the top of the form with a small calendar at the right. Reduced motion: fill is already at today.</li>" +
      "<li><b>Header · calendar leaf</b> (same component, <b>S</b>): a 30px leaf with today's number in place of the lantern; tears once on 1 Jan. Nothing swings. Dark mode: paper stays champagne, with a hairline so it doesn't glare.</li>" +
      "<li><b>Header · year ruler</b> (same component, horizontal, <b>S</b>): the header's bottom edge becomes the ruler; the marker glows softly. ≥820px only, 16px deep. Light mode uses brass ticks, dark mode gold. Reduced motion: no glow, no grow.</li>" +
      "<li><b>Greeting</b> (Diwali card layout + the calendar component, <b>M</b>): copy follows the date. 27–30 Dec: “Here's to 2027” with days left. 31 Dec: a live countdown to local midnight (one text node, <code>role=timer</code>, stops at midnight and then re-renders as 1 Jan). 1 Jan: “Happy New Year” and page 1 of 365. No numbers other than the date and the countdown: an earlier “% of year done” meter was removed because on a metrics dashboard a percentage reads as usage or quota. About 62px tall on desktop; the close button is a 40px target. No canvas burst on purpose; the tear is the moment. Reduced motion: countdown shows hours and minutes, updated every 30s.</li>" +
      "</ul>" +
      "<p><b>Fonts:</b> the numerals use Playfair Display from Google Fonts in the mockup; in React, ship the ten digits as a subset or SVG.</p>" +
      "<p><b>Try:</b> <code>?date=2026-12-28</code>, <code>2026-12-31</code>, <code>2027-01-01</code>. <b>Mockup vs React:</b> Dismiss lasts for the page view here; in React it persists for the season, and the tear plays once per session.</p>",

    mount: function (slots, ctx) {
      var info = readDate(ctx.date);
      var still = ctx.reducedMotion;
      var stillCls = still ? " " + P + "still" : "";

      if (slots.public) {
        var hero = slots.public.querySelector('[data-area="hero"]');
        if (hero) {
          var scene = el("div", P + "hero" + stillCls, hero);
          el("div", P + "wash", scene);
          el("div", P + "calwrap", scene, calendar(info, still, P + "big"));
        }
        el("div", P + "seam" + stillCls, slots.public, ruler(info, "v"));
        var top = el("div", P + "mobile" + stillCls, slots.public, ruler(info, "h"));
        el("div", P + "mcal", top, calendar(info, still, P + "small"));
      }

      if (slots.headerLantern) {
        el("span", P + "hang" + stillCls, slots.headerLantern, calendar(info, still, P + "small")).setAttribute("aria-hidden", "true");
      }
      if (slots.headerLights) el("div", P + "edge" + stillCls, slots.headerLights, ruler(info, "h"));
      if (slots.greeting) greeting(slots.greeting, ctx);
    },
  };
})();
