/* Site behaviour. No dependencies, no inline handlers (CSP-safe). */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  var DAY_NAMES = { sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday" };

  document.addEventListener("DOMContentLoaded", function () {
    initHeader(); initNav(); initReveals(); initCounters(); initMarquee();
    initTabs(); initForms(); initHours(); initBoard(); initLineup();
    var y = document.querySelector("[data-year]");
    if (y) y.textContent = String(new Date().getFullYear());
  });

  function initHeader() {
    var h = document.querySelector("[data-header]");
    if (!h) return;
    var on = function () { h.classList.toggle("is-scrolled", window.scrollY > 12); };
    on(); window.addEventListener("scroll", on, { passive: true });
  }

  function initNav() {
    var t = document.querySelector("[data-nav-toggle]"), nav = document.querySelector("[data-nav]");
    if (!t || !nav) return;
    var set = function (o) { t.setAttribute("aria-expanded", String(o)); nav.classList.toggle("is-open", o); };
    t.addEventListener("click", function () { set(t.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && t.getAttribute("aria-expanded") === "true") { set(false); t.focus(); }
    });
  }

  /* Scroll reveals, staggered 100ms inside each parent */
  function initReveals() {
    var items = document.querySelectorAll(".reveal"), groups = new Map();
    items.forEach(function (el) {
      var p = el.parentElement, n = groups.get(p) || 0;
      el.style.setProperty("--i", String(n)); groups.set(p, n + 1);
    });
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); }); return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Count-ups from 0 to data-count when scrolled into view */
  function initCounters() {
    var els = document.querySelectorAll("[data-count]");
    if (!els.length || reduceMotion.matches || !("IntersectionObserver" in window)) return;
    var fmt = function (el, v) {
      var d = parseInt(el.dataset.decimals || "0", 10);
      var s = v.toFixed(d);
      if (el.dataset.comma !== undefined) s = Number(s).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
      return (el.dataset.prefix || "") + s + (el.dataset.suffix || "");
    };
    var run = function (el) {
      var target = parseFloat(el.dataset.count), start = null;
      var step = function (t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / 1800, 1);
        el.textContent = fmt(el, target * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.6 });
    els.forEach(function (el) {
      var sr = document.createElement("span");
      sr.className = "visually-hidden"; sr.textContent = fmt(el, parseFloat(el.dataset.count));
      el.after(sr); el.setAttribute("aria-hidden", "true"); el.textContent = fmt(el, 0); io.observe(el);
    });
  }

  function initMarquee() {
    document.querySelectorAll("[data-marquee-toggle]").forEach(function (btn) {
      var wrap = btn.closest(".marquee");
      btn.addEventListener("click", function () {
        var paused = wrap.classList.toggle("is-paused");
        btn.setAttribute("aria-pressed", String(paused));
        btn.textContent = paused ? "Play" : "Pause";
      });
    });
  }

  /* Accessible tabs: [data-tabs] > [role=tablist] > [role=tab][aria-controls] */
  function initTabs() {
    document.querySelectorAll("[data-tabs]").forEach(function (root) {
      var tabs = Array.prototype.slice.call(root.querySelectorAll("[role=tab]"));
      var select = function (tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      };
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { select(t); });
        t.addEventListener("keydown", function (e) {
          var n = null;
          if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
          if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
          if (e.key === "Home") n = tabs[0];
          if (e.key === "End") n = tabs[tabs.length - 1];
          if (n) { e.preventDefault(); select(n, true); }
        });
      });
    });
  }

  /* Demo forms: client-side checks + honeypot. Nothing is sent anywhere. */
  function initForms() {
    document.querySelectorAll("form[data-demo-form]").forEach(function (form) {
      var status = form.querySelector("[data-form-status]");
      form.setAttribute("novalidate", "");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var hp = form.querySelector("[name=company_website]");
        if (hp && hp.value) return;
        var firstBad = null;
        form.querySelectorAll("[required]").forEach(function (f) {
          var err = document.getElementById(f.id + "-error");
          var val = (f.value || "").trim();
          var ok = f.type === "checkbox" ? f.checked : val.length > 0 && val.length <= 500;
          if (ok && f.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
          if (ok && f.type === "tel") ok = val.replace(/\D/g, "").length >= 10;
          if (ok && f.type === "date") ok = !isNaN(Date.parse(val)) && new Date(val + "T23:59") >= new Date();
          f.setAttribute("aria-invalid", String(!ok));
          if (err) err.hidden = ok;
          if (!ok && !firstBad) firstBad = f;
        });
        if (firstBad) { firstBad.focus(); if (status) status.textContent = "Please fix the highlighted fields."; return; }
        if (status) status.textContent = form.dataset.success || "Thanks! This is a demo, so nothing was sent yet.";
        form.reset();
      });
    });
  }

  /* ------------------------------------------------------------------
     Hours: owner edits data/hours.json. Works out open/closed in
     Central Time and fills [data-status-text] + [data-hours-list].
     ------------------------------------------------------------------ */
  function initHours() {
    var list = document.querySelector("[data-hours-list]");
    var pill = document.querySelector("[data-status-text]");
    if (!list && !pill) return;
    fetch("data/hours.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) { renderHours(data, list, pill); })
      .catch(function () { /* static fallback text stays */ });
  }

  function nowParts(tz) {
    var f = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false, year: "numeric", month: "2-digit", day: "2-digit" });
    var p = {}; f.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var day = DAYS.indexOf(p.weekday.toLowerCase().slice(0, 3));
    var h = parseInt(p.hour, 10) % 24;
    return { day: day, mins: h * 60 + parseInt(p.minute, 10), date: p.year + "-" + p.month + "-" + p.day };
  }
  function toMins(s) { var a = s.split(":"); return parseInt(a[0], 10) * 60 + parseInt(a[1], 10); }
  function label(s) {
    var m = toMins(s), h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12; return h + (mm ? ":" + String(mm).padStart(2, "0") : "") + " " + ap;
  }

  function renderHours(data, list, pill) {
    var tz = data.timezone || "America/Chicago", w = data.weekly || {}, n = nowParts(tz);
    if (list) {
      list.textContent = "";
      [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
        var k = DAYS[d], slot = w[k], li = document.createElement("li");
        if (d === n.day) li.className = "is-today";
        var a = document.createElement("span"); a.textContent = DAY_NAMES[k];
        var b = document.createElement("span"); b.textContent = slot ? label(slot.open) + " to " + label(slot.close) : "Closed";
        li.append(a, b);
        if (d === n.day) { var t = document.createElement("span"); t.className = "visually-hidden"; t.textContent = " (today)"; a.append(t); }
        list.append(li);
      });
    }
    if (!pill) return;
    var ex = (data.exceptions || []).filter(function (e) { return e.date === n.date; })[0];
    var today = w[DAYS[n.day]];
    var root = pill.closest("[data-status]");
    var set = function (txt, open) { pill.textContent = txt; if (root) root.classList.toggle("is-open", !!open); };
    if (ex && ex.closed) return set("Closed today: " + (ex.label || "holiday"), false);
    if (today && n.mins >= toMins(today.open) && n.mins < toMins(today.close)) {
      return set((data.openWord || "Open now") + ", until " + label(today.close), true);
    }
    if (today && n.mins < toMins(today.open)) return set("Opens today at " + label(today.open), false);
    for (var i = 1; i <= 7; i++) {
      var d = (n.day + i) % 7, s = w[DAYS[d]];
      if (s) return set("Closed now. Opens " + (i === 1 ? "tomorrow" : DAY_NAMES[DAYS[d]]) + " at " + label(s.open), false);
    }
  }

  /* Pit board: data/board.json {updated, items:[{name, status: "on"|"low"|"out", note}]} */
  function initBoard() {
    var ul = document.querySelector("[data-board]");
    if (!ul) return;
    fetch("data/board.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) {
      var words = { on: "On the pit", low: "Going fast", out: "Sold out" };
      ul.textContent = "";
      (d.items || []).forEach(function (it) {
        var li = document.createElement("li"); li.className = "b-" + it.status;
        var n = document.createElement("span"); n.className = "b-name"; n.textContent = it.name;
        var s = document.createElement("span"); s.className = "b-status"; s.textContent = words[it.status] || it.status;
        li.append(n, s); ul.append(li);
      });
      var up = document.querySelector("[data-board-updated]");
      if (up && d.updated) up.textContent = d.updated;
    }).catch(function () {});
  }

  /* Truck lineup: data/trucks.json {timezone, trucks:[{name, food, days:["wed",...], note}]} */
  function initLineup() {
    var today = document.querySelector("[data-lineup-today]"), week = document.querySelector("[data-lineup-week]");
    if (!today && !week) return;
    fetch("data/trucks.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) {
      var n = nowParts(d.timezone || "America/Chicago"), key = DAYS[n.day];
      var card = function (t) {
        var li = document.createElement("li"); li.className = "truck";
        var h = document.createElement("h3"); h.textContent = t.name;
        var f = document.createElement("p"); f.className = "truck-food"; f.textContent = t.food;
        li.append(h, f);
        if (t.note) { var x = document.createElement("p"); x.className = "truck-note"; x.textContent = t.note; li.append(x); }
        return li;
      };
      if (today) {
        today.textContent = "";
        var on = (d.trucks || []).filter(function (t) { return (t.days || []).indexOf(key) > -1; });
        if (!on.length) { var li = document.createElement("li"); li.className = "truck truck-none"; li.textContent = "No trucks scheduled today. Check back tomorrow."; today.append(li); }
        on.forEach(function (t) { today.append(card(t)); });
        var lbl = document.querySelector("[data-lineup-day]");
        if (lbl) lbl.textContent = DAY_NAMES[key];
      }
      if (week) {
        week.textContent = "";
        [1, 2, 3, 4, 5, 6, 0].forEach(function (i) {
          var k = DAYS[i], row = document.createElement("tr");
          if (i === n.day) row.className = "is-today";
          var th = document.createElement("th"); th.scope = "row"; th.textContent = DAY_NAMES[k];
          var td = document.createElement("td");
          var names = (d.trucks || []).filter(function (t) { return (t.days || []).indexOf(k) > -1; }).map(function (t) { return t.name; });
          td.textContent = names.length ? names.join(" · ") : "No trucks";
          row.append(th, td); week.append(row);
        });
      }
    }).catch(function () {});
  }
})();
