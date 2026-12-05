/* OptOut Helper. No network calls, no analytics. State lives in localStorage only. */
(function () {
  "use strict";
  var D = window.OOH_DATA;
  var KEY = "optouthelper.v1";
  var $ = function (id) { return document.getElementById(id); };

  var DOMAINS = {
    spokeo: "spokeo.com", whitepages: "whitepages.com", beenverified: "beenverified.com",
    truepeoplesearch: "truepeoplesearch.com", fastpeoplesearch: "fastpeoplesearch.com", intelius: "intelius.com",
    instantcheckmate: "instantcheckmate.com", truthfinder: "truthfinder.com", radaris: "radaris.com",
    mylife: "mylife.com", peoplefinders: "peoplefinders.com", usphonebook: "usphonebook.com",
    thatsthem: "thatsthem.com", nuwber: "nuwber.com", searchpeoplefree: "searchpeoplefree.com"
  };

  /* ---------- storage ---------- */
  var state = { profile: { first: "", last: "", city: "", state: "" }, done: {}, urls: "", reply: "", built: false };
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === "object") {
          state.profile = Object.assign(state.profile, o.profile || {});
          state.done = o.done || {};
          state.urls = typeof o.urls === "string" ? o.urls : "";
          state.reply = typeof o.reply === "string" ? o.reply : "";
          state.built = !!o.built;
        }
      }
    } catch (e) { /* storage unavailable: run in memory */ }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  /* ---------- tiny DOM helper ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function list(tag, items) { return el(tag, {}, items.map(function (t) { return el("li", { text: t }); })); }
  function ext(href, text, cls) { return el("a", { href: href, target: "_blank", rel: "noopener noreferrer", "class": cls || "" , text: text }); }

  /* ---------- profile ---------- */
  function norm() {
    var p = state.profile;
    return {
      first: p.first.trim(), last: p.last.trim(), city: p.city.trim(), state: p.state,
      stateName: D.STATES[p.state] || ""
    };
  }
  function valid() { var n = norm(); return !!(n.first && n.last && n.state && D.STATES[n.state]); }
  function fullName() { var n = norm(); return (n.first + " " + n.last).trim(); }

  function googleLink(site) {
    var n = norm();
    var where = n.city ? '"' + n.city + ", " + n.state + '"' : '"' + n.stateName + '"';
    var qs = '"' + fullName() + '" ' + where + " site:" + DOMAINS[site.id];
    return "https://www.google.com/search?q=" + encodeURIComponent(qs);
  }

  /* ---------- checklist ---------- */
  var filter = "all";
  function renderSites() {
    var ol = $("sites"); ol.textContent = "";
    var n = norm();
    var shown = 0;
    D.SITES.forEach(function (s) {
      var done = !!state.done[s.id];
      if ((filter === "todo" && done) || (filter === "done" && !done)) return;
      shown++;
      var cb = el("input", { type: "checkbox", "class": "check", id: "done-" + s.id, "aria-label": "Mark " + s.name + " as done" });
      cb.checked = done;
      cb.addEventListener("change", function () {
        if (cb.checked) state.done[s.id] = true; else delete state.done[s.id];
        save(); updateProgress();
        if (filter !== "all") renderSites(); else li.classList.toggle("done", cb.checked);
      });

      var tags = [el("span", { "class": "tag", text: "⏱ " + s.time })];
      if (s.status === "unstable") tags.push(el("span", { "class": "tag warn", text: "Status uncertain" }));
      if (s.status === "blocked") tags.push(el("span", { "class": "tag plain", text: "Bot-protected: couldn't auto-check" }));

      var actions = [ext(s.optOut, "Open opt-out page ↗", "btn primary small")];
      if (s.search) {
        actions.push(ext(s.search(n), "Find my listing ↗", "btn small"));
        actions.push(ext(googleLink(s), "or via Google", "via"));
      } else {
        actions.push(ext(googleLink(s), "Find my listing via Google ↗", "btn small"));
      }
      actions.push(el("button", { type: "button", "class": "linkbtn", text: "Write a letter", onclick: function () { pickSite(s.id, true); } }));

      var body = el("div", { "class": "details-body" }, [
        el("div", {}, [el("h4", { text: "Steps" }), list("ol", s.steps)]),
        el("div", {}, [el("h4", { text: "What it asks for" }), list("ul", s.asks)]),
        el("div", { "class": "full" }, [el("h4", { text: "Tips" }), list("ul", s.tips)]),
        el("p", { "class": "verified full", text: "Checked " + D.CHECKED_ON + ". " + s.verified })
      ]);
      var details = el("details", { "class": "details" }, [el("summary", { text: "Steps, what it asks for, tips" }), body]);

      var li = el("li", { "class": "card site" + (done ? " done" : ""), id: "site-" + s.id }, [
        el("div", { "class": "site-head" }, [
          cb,
          el("div", { "class": "site-main" }, [
            el("div", { "class": "site-title" }, [el("h3", { text: s.name }), el("span", { "class": "owner", text: s.owner })]),
            el("div", { "class": "meta" }, tags),
            el("div", { "class": "actions" }, actions)
          ])
        ]),
        details
      ]);
      ol.appendChild(li);
    });
    if (!shown) ol.appendChild(el("li", { "class": "card empty", text: filter === "done" ? "Nothing ticked yet." : "All done. Set a recheck reminder below." }));
  }
  function updateProgress() {
    var total = D.SITES.length;
    var done = D.SITES.filter(function (s) { return state.done[s.id]; }).length;
    var pct = Math.round((done / total) * 100);
    $("progress-text").textContent = done + " of " + total + " done" + (done === total ? " 🎉" : "");
    $("progress-fill").style.width = pct + "%";
    var bar = $("progress-bar");
    bar.setAttribute("aria-valuenow", String(pct));
    bar.setAttribute("aria-valuetext", done + " of " + total + " sites done");
  }

  /* ---------- letter ---------- */
  var dirty = false;
  function lawFor() { return D.LAWS[state.profile.state] || null; }
  function buildLetter() {
    var n = norm(), law = lawFor();
    var company = $("letter-company").value.trim() || "Privacy";
    var urls = $("letter-urls").value.split(/\s*\n\s*/).map(function (u) { return u.trim(); }).filter(Boolean);
    var reply = $("letter-reply").value.trim();
    var name = fullName() || "[Your name]";
    var place = n.city ? n.city + ", " + n.state : (n.stateName || "[Your state]");

    var subject = !law ? "Request to remove my personal information: " + name
      : (law.scope === "opt out of sale" ? "Verified request: do not sell my information, and remove my listing: " + name
        : "Request to delete my personal information and opt out of sale: " + name);

    var L = [];
    L.push("Dear " + company + (/team$/i.test(company) ? "" : " Privacy Team") + ",");
    L.push("");
    L.push("My name is " + name + " and I live in " + place + ". I am the person named in the listing(s) below, and I am requesting removal of my personal information from your website and products.");
    L.push("");
    if (urls.length) { L.push("Listing(s):"); urls.forEach(function (u) { L.push("- " + u); }); }
    else { L.push("I was not able to copy a listing URL. Please search your records for my name and location above."); }
    L.push("");
    L.push(law ? law.ask : "Please treat this as a request to delete my personal information and to opt out of its sale or sharing, under any privacy law that applies to me.");
    L.push("");
    L.push("Specifically, please:");
    L.push("1. Remove the listing(s) above, and any other listing about me that you can match to me.");
    L.push("2. Stop selling, sharing, or republishing my personal information, and suppress it so it does not reappear.");
    L.push("3. Confirm by reply email once this is done" + (law && law.days ? ", and no later than " + law.days + " days from receipt." : "."));
    L.push("");
    L.push("If you need more information to verify this request, please tell me what you need rather than denying it. I would prefer not to send more sensitive information than your listing already contains.");
    L.push("");
    L.push("Thank you,");
    L.push(name);
    L.push(place);
    if (reply) L.push(reply);
    return { subject: subject, body: L.join("\n") };
  }
  function renderLaw() {
    var box = $("law-box"), law = lawFor(), n = norm();
    box.textContent = "";
    box.className = "law-box" + (law ? "" : " generic");
    if (law) {
      box.appendChild(el("b", { text: "Law cited: " + law.name }));
      box.appendChild(document.createTextNode(law.cite.replace(/\.$/, "") + ". "));
      box.appendChild(document.createTextNode(law.note + " "));
      box.appendChild(ext(law.source, "Source ↗"));
    } else {
      box.appendChild(el("b", { text: "Generic request for " + (n.stateName || "your state") }));
      box.appendChild(document.createTextNode("We only cite laws we could verify (NV, CA, VA, CO, CT, TX, OR). Your state may have its own privacy law. Check your attorney general's website, and edit the letter if you find one."));
    }
  }
  function refreshLetter(force) {
    if (dirty && !force) { $("regen").hidden = false; updateMailto(); return; }
    var l = buildLetter();
    $("letter-text").value = l.body;
    dirty = false; $("regen").hidden = true;
    updateMailto();
  }
  function updateMailto() {
    var l = buildLetter();
    var body = $("letter-text").value;
    var to = $("letter-to").value.trim();
    $("mailto-btn").href = "mailto:" + encodeURIComponent(to).replace(/%40/g, "@") + "?subject=" + encodeURIComponent(l.subject) + "&body=" + encodeURIComponent(body);
  }
  function fillSiteSelect() {
    var sel = $("letter-site");
    sel.appendChild(el("option", { value: "", text: "Any company (generic)" }));
    D.SITES.forEach(function (s) { sel.appendChild(el("option", { value: s.id, text: s.name })); });
  }
  function pickSite(id, scroll) {
    var s = D.SITES.filter(function (x) { return x.id === id; })[0];
    $("letter-site").value = id || "";
    $("letter-company").value = s ? s.name.replace(/ \(.*\)$/, "") : "";
    $("letter-to").value = (s && D.EMAILS[s.id]) || "";
    refreshLetter(true);
    if (scroll) { $("letter-section").scrollIntoView({ behavior: "smooth", block: "start" }); $("letter-urls").focus({ preventScroll: true }); }
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = el("textarea"); ta.style.position = "fixed"; ta.style.opacity = "0"; ta.value = text; document.body.appendChild(ta);
      ta.select(); try { document.execCommand("copy") ? res() : rej(); } catch (e) { rej(e); } ta.remove();
    });
  }
  function flash(msg) {
    var s = $("copy-status"); s.textContent = msg;
    clearTimeout(flash.t); flash.t = setTimeout(function () { s.textContent = ""; }, 2500);
  }

  /* ---------- calendar reminder ---------- */
  function ymd(d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); }
  function makeIcs(days) {
    var start = new Date(); start.setDate(start.getDate() + days);
    var end = new Date(start); end.setDate(end.getDate() + 1);
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    var uid = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)) + "@optout-helper";
    return [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//OptOut Helper//EN", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT", "UID:" + uid, "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + ymd(start), "DTEND;VALUE=DATE:" + ymd(end),
      "RRULE:FREQ=DAILY;INTERVAL=" + days + ";COUNT=12",
      "SUMMARY:Recheck people-search sites",
      "DESCRIPTION:Search your name on the major people-search sites and re-submit any opt-outs for listings that came back.",
      "BEGIN:VALARM", "TRIGGER:PT9H", "ACTION:DISPLAY", "DESCRIPTION:Recheck people-search sites", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n") + "\r\n";
  }

  /* ---------- show / hide ---------- */
  function showApp(scroll) {
    ["checklist", "letter-section"].forEach(function (id) { $(id).hidden = false; });
    renderSites(); updateProgress(); renderLaw();
    if (!$("letter-company").value) pickSite("", false); else refreshLetter(true);
    if (scroll) $("checklist").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function hideApp() { ["checklist", "letter-section"].forEach(function (id) { $(id).hidden = true; }); }

  /* ---------- init ---------- */
  function init() {
    load();
    $("checked-on").textContent = D.CHECKED_ON; $("checked-on-2").textContent = D.CHECKED_ON;

    var sel = $("state");
    sel.appendChild(el("option", { value: "", text: "Select…" }));
    Object.keys(D.STATES).forEach(function (k) { sel.appendChild(el("option", { value: k, text: D.STATES[k] })); });
    $("first").value = state.profile.first; $("last").value = state.profile.last;
    $("city").value = state.profile.city; sel.value = state.profile.state;
    $("letter-urls").value = state.urls; $("letter-reply").value = state.reply;
    fillSiteSelect();

    var unavail = D.UNAVAILABLE;
    if (unavail.length) {
      $("unavailable").hidden = false;
      unavail.forEach(function (u) {
        $("unavailable-list").appendChild(el("li", {}, [el("strong", { text: u.name + ": " }), document.createTextNode(u.note)]));
      });
    }

    $("profile-form").addEventListener("submit", function (e) {
      e.preventDefault();
      state.profile = { first: $("first").value, last: $("last").value, city: $("city").value, state: sel.value };
      var err = $("form-error");
      if (!valid()) {
        err.textContent = "Please enter your first name, last name and state.";
        err.hidden = false; return;
      }
      err.hidden = true; state.built = true; save();
      $("letter-company").value = ""; $("letter-site").value = "";
      showApp(true);
    });

    document.querySelectorAll(".chip").forEach(function (c) {
      c.addEventListener("click", function () {
        filter = c.getAttribute("data-filter");
        document.querySelectorAll(".chip").forEach(function (x) {
          var on = x === c; x.classList.toggle("active", on); x.setAttribute("aria-pressed", String(on));
        });
        renderSites();
      });
    });
    var expanded = false;
    $("expand-all").addEventListener("click", function () {
      expanded = !expanded;
      document.querySelectorAll("#sites details").forEach(function (d) { d.open = expanded; });
      $("expand-all").textContent = expanded ? "Collapse all details" : "Expand all details";
    });
    $("reset-progress").addEventListener("click", function () {
      if (!confirm("Clear all checkmarks?")) return;
      state.done = {}; save(); renderSites(); updateProgress();
    });
    $("clear-all").addEventListener("click", function () {
      if (!confirm("Remove your name, checkmarks and letter details from this browser?")) return;
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      state = { profile: { first: "", last: "", city: "", state: "" }, done: {}, urls: "", reply: "", built: false };
      ["first", "last", "city", "letter-urls", "letter-reply", "letter-company", "letter-to", "letter-text"].forEach(function (id) { $(id).value = ""; });
      sel.value = ""; $("letter-site").value = ""; dirty = false;
      hideApp(); window.scrollTo({ top: 0, behavior: "smooth" });
    });

    $("letter-site").addEventListener("change", function () { pickSite(this.value, false); });
    ["letter-company", "letter-urls", "letter-reply"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        state.urls = $("letter-urls").value; state.reply = $("letter-reply").value; save(); refreshLetter(false);
      });
    });
    $("letter-to").addEventListener("input", updateMailto);
    $("letter-text").addEventListener("input", function () { dirty = true; $("regen").hidden = false; updateMailto(); });
    $("regen").addEventListener("click", function () { refreshLetter(true); });
    $("copy-letter").addEventListener("click", function () {
      var t = "Subject: " + buildLetter().subject + "\n\n" + $("letter-text").value;
      copyText(t).then(function () { flash("Copied"); }, function () { $("letter-text").select(); flash("Press Ctrl/Cmd+C to copy"); });
    });
    $("download-ics").addEventListener("click", function () {
      var days = parseInt($("remind-days").value, 10) || 60;
      var blob = new Blob([makeIcs(days)], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = el("a", { href: url, download: "optout-recheck.ics" });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });

    if (state.built && valid()) showApp(false);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
