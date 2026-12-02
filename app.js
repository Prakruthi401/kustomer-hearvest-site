(function () {
  var API = "https://kustomer-hearvest-api.prakruthigowda2005.workers.dev/";
  var KEY = "kh_form";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  // Step 1: save the form when the user continues
  var form = document.querySelector("form.formcard");
  var go = document.getElementById("khgo");
  if (go) {
    go.addEventListener("click", function (ev) {
      var v = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; };
      var nm = v("khname"), em = v("khemail"), ph = v("khphone"), idea = v("khidea"), er = document.getElementById("kherr");
      var msg = !nm ? "Please enter your name." : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) ? "Please enter a valid email." : ph.replace(/\D/g, "").length < 10 ? "Please enter your phone number (at least 10 digits)." : idea.length < 10 ? "Please describe your idea in question 1 (at least 10 characters)." : "";
      if (msg) { ev.preventDefault(); if (er) er.textContent = msg; return; }
      var tok = ""; for (var q = 0; q < 12; q++) tok += "abcdefghijkmnpqrstuvwxyz23456789".charAt(Math.floor(Math.random() * 32));
      try { sessionStorage.setItem("kh_pay", JSON.stringify({ txn: "FREE" + tok, email: em, name: nm, phone: ph })); } catch (x) {}
      var sel = form.querySelectorAll("select");
      var areas = form.querySelectorAll("textarea");
      var labels = {};
      form.querySelectorAll("label.fld").forEach(function (l) {
        var lab = l.querySelector(".lab"), f = l.querySelector("input[type=text],textarea");
        if (lab && f && f.value.trim()) labels[lab.textContent.replace("*", "").trim()] = f.value.trim();
      });
      var main = [];
      for (var i = 0; i < 5 && i < areas.length; i++) {
        var q = areas[i].closest("label").querySelector(".lab").textContent.replace("*", "").trim();
        main.push(q + " " + areas[i].value.trim());
      }
      var rest = Object.keys(labels).filter(function (k) { return !/^[1-5]\./.test(k) && !/name|email/i.test(k); }).map(function (k) { return k + ": " + labels[k]; });
      var data = {
        name: nm, phone: ph, category: sel[0] ? sel[0].value : "", stage: sel[1] ? sel[1].value : "",
        answers: main, competitors: rest.slice(0, 3).join(" | "), links: rest.slice(3, 5).join(" | "), plan: rest.slice(5).join(" | ")
      };
      try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
    });
  }
  // Step 3: build the real report
  var rep = document.querySelector("article.report");
  if (!rep) return;
  var raw, pay; try { raw = sessionStorage.getItem(KEY); pay = JSON.parse(sessionStorage.getItem("kh_pay") || "null"); } catch (e) {}
  if (!raw || !pay) { var hd0 = document.querySelector(".fl-head"); if (hd0) { hd0.querySelector("h1").textContent = "Your report is not ready"; hd0.querySelector("p").textContent = "Please fill the form first."; } rep.innerHTML = '<header><a class="btn btn-red" href="diagnostic.html">Start here</a></header>'; return; }
  try { var o = JSON.parse(raw); o.txn = pay.txn; o.email = pay.email; o.name = pay.name; o.phone = pay.phone; raw = JSON.stringify(o); } catch (e) {}
  var hd = document.querySelector(".fl-head"); if (hd) { hd.querySelector("h1").textContent = "Your Brand Diagnostic"; hd.querySelector("p").textContent = "Written by AI from your answers. Not checked by a person."; }
  var keep = [rep.querySelector(".reach"), rep.querySelector(".upsell")];
  var box = document.createElement("div");
  box.innerHTML = '<header><h2>Writing your Brand Diagnostic...</h2><p class="fine">This takes about 20 seconds. Please keep this page open.</p></header>';
  rep.innerHTML = ""; rep.appendChild(box);
  function done(html) { box.innerHTML = html; keep.forEach(function (k) { if (k) rep.appendChild(k); }); }
  fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: raw })
    .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
    .then(function (x) {
      if (!x.ok) { done('<header><h2>We could not write your report just now</h2><p>' + esc(x.j.error || "Please try again in a few minutes.") + '</p><a class="btn btn-red" href="diagnostic.html">Back to the form</a></header>'); return; }
      var d = x.j, sc = d.scores || {};
      var names = { product: "Product", brand: "Brand", pricing: "Price", reach: "Reach", trust: "Trust", differentiation: "Stands out" };
      var li = function (a) { return (a || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join(""); };
      var comps = (d.competitors || []).map(function (c) { return '<div class="cmp"><b>' + esc(c.type) + "</b><small>" + esc(c.how_you_stand_out) + "</small></div>"; }).join("");
      done(
        '<header><span class="eg">AI-written from your answers</span><h2>Your Brand Diagnostic</h2><p class="fine">Keep this page open or save a screenshot.</p></header>' +
        '<div class="verdict"><span class="tag">Verdict</span><p>' + esc(d.verdict) + "</p></div>" +
        '<div class="planbox"><span class="tag">Your actual problem</span><p>' + esc(d.actual_problem) + "</p></div>" +
        '<div class="rwgrid"><div><h3 class="rh">Doing right</h3><ul class="rw good">' + li(d.doing_right) + '</ul></div><div><h3 class="rh">Doing wrong</h3><ul class="rw bad">' + li(d.doing_wrong) + "</ul></div></div>" +
        '<h3 class="rh">Scores</h3><div class="mini-scores">' + Object.keys(names).map(function (k) { return "<div><span>" + names[k] + "</span><b>" + esc(sc[k]) + "/10</b></div>"; }).join("") + "</div>" +
        '<h3 class="rh">Who to target</h3><div class="compbox"><div class="cmp"><b>Best fit</b><small>' + esc(d.best_fit_customer) + '</small></div><div class="cmp"><b>Avoid for now</b><small>' + esc(d.avoid_customer) + "</small></div></div>" +
        '<h3 class="rh">Competitors and how you stand out</h3><div class="compbox">' + comps + "</div>" +
        '<h3 class="rh">Ask your customers</h3><ul class="checks">' + li(d.customer_questions) + "</ul>" +
        '<p class="fine">' + esc(d.limits || "The AI works from your answers. It cannot verify that people will buy.") + "</p>"
      );
    })
    .catch(function () { done('<header><h2>We could not reach the report service</h2><p>Please try again in a few minutes.</p><a class="btn btn-red" href="diagnostic.html">Back to the form</a></header>'); });
})();

// 3D hero tilt and scroll reveal (no libraries)
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var art = document.querySelector(".hero-art");
  if (reduce) return;
  document.documentElement.classList.add("js3d");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    document.querySelectorAll(".sec h2,.sec .sub,.banner,.plan,.feat,.sec.dark>div").forEach(function (n) { io.observe(n); });
  } else { document.querySelectorAll(".js3d *").forEach(function (n) { n.classList.add("in"); }); }
  if (!art) return;
  var hero = document.querySelector(".hero"), active = 0, visible = true, px = 0, py = 0, last = 0;
  function aim(x, y) { var r = hero.getBoundingClientRect(); px = (x - r.left) / r.width - 0.5; py = (y - r.top) / r.height - 0.5; active = Date.now(); }
  hero.addEventListener("pointermove", function (e) { aim(e.clientX, e.clientY); }, { passive: true });
  hero.addEventListener("touchmove", function (e) { var t = e.touches[0]; if (t) aim(t.clientX, t.clientY); }, { passive: true });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(hero);
  function tick(t) {
    requestAnimationFrame(tick);
    if (!visible || t - last < 30) return; last = t;
    var ry, rx;
    if (Date.now() - active < 2500) { ry = px * 22; rx = -py * 16; }
    else { ry = 8 * Math.sin(t / 1900); rx = 4 * Math.cos(t / 2400); }
    art.style.setProperty("--ry", ry.toFixed(2) + "deg"); art.style.setProperty("--rx", rx.toFixed(2) + "deg");
  }
  requestAnimationFrame(tick);
})();
