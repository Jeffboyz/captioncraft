/* CaptionCraft — main UI logic (plain script, no build step). */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var cfg = window.CAPTIONCRAFT_CONFIG || { mode: "auto", firebase: {} };
  var HISTORY_KEY = "captioncraft_history_v1";

  var state = {
    tone: "playful",
    lang: "en",
    photoDataUrl: null,   // uploaded photo (data URL) or null
    sampleId: null,       // chosen sample id or null
    lastResult: null
  };

  /* ---------------- Sample products (original inline SVG art) ---------------- */
  var SAMPLES = [
    {
      id: "candle", label: "Scented Candle",
      name: "Lavender Scented Candle 200g",
      desc: "Hand-poured soy wax candle, 45-hour burn time, calming lavender scent for bedroom and workspace, reusable glass jar",
      svg: '<svg viewBox="0 0 80 52"><rect x="26" y="16" width="28" height="30" rx="4" fill="#c4b5fd"/><rect x="26" y="16" width="28" height="7" rx="3" fill="#a78bfa"/><rect x="38.6" y="7" width="2.8" height="9" rx="1.4" fill="#92400e"/><ellipse cx="40" cy="6" rx="4" ry="5.4" fill="#f59e0b"/><ellipse cx="40" cy="7.4" rx="1.9" ry="2.8" fill="#fde68a"/></svg>'
    },
    {
      id: "tumbler", label: "Tumbler",
      name: "Stainless Steel Tumbler 750ml",
      desc: "Double-wall vacuum insulated tumbler, keeps drinks cold 12 hours or hot 6 hours, leak-proof lid, fits car cup holders",
      svg: '<svg viewBox="0 0 80 52"><path d="M30 8h20l-2.4 34a5 5 0 0 1-5 4.6h-5.2a5 5 0 0 1-5-4.6L30 8z" fill="#38bdf8"/><rect x="28.6" y="3" width="22.8" height="6" rx="3" fill="#0369a1"/><rect x="33" y="20" width="14" height="4" rx="2" fill="#e0f2fe" opacity=".8"/></svg>'
    },
    {
      id: "tote", label: "Canvas Tote",
      name: "Canvas Tote Bag - Everyday Carry",
      desc: "Thick 12oz canvas tote bag, reinforced stitching, inner pocket for phone and wallet, fits a 14-inch laptop, eco-friendly grocery and campus bag",
      svg: '<svg viewBox="0 0 80 52"><path d="M22 16h36l-3 30a4 4 0 0 1-4 3.6H29A4 4 0 0 1 25 46l-3-30z" fill="#fbbf24"/><path d="M31 16v-3a9 9 0 0 1 18 0v3" fill="none" stroke="#b45309" stroke-width="3.4"/><rect x="33" y="28" width="14" height="10" rx="2" fill="#f59e0b"/></svg>'
    },
    {
      id: "shoes", label: "Running Shoes",
      name: "Featherlight Running Shoes",
      desc: "Breathable knit running shoes, cushioned foam sole for daily runs and all-day walking, anti-slip outsole, unisex sizes 38-44",
      svg: '<svg viewBox="0 0 80 52"><path d="M8 36c10-1 16-4 22-10l6-7c1.4-1.6 4-1.4 5.4.4L48 28c6 3 14 5 24 6 2 .2 3.4 1.8 3.4 3.8V40H8v-4z" fill="#f472b6"/><path d="M6 40h70v4.6a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V40z" fill="#fff" stroke="#e5e7eb"/><path d="M38 22l6 3M35 27l6 3" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>'
    }
  ];

  function renderSamples() {
    var box = $("samples");
    SAMPLES.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "sample" + (state.sampleId === s.id ? " active" : "");
      b.innerHTML = s.svg + "<span>" + s.label + "</span>";
      b.addEventListener("click", function () { selectSample(s); });
      box.appendChild(b);
    });
  }

  function selectSample(s) {
    state.sampleId = s.id;
    state.photoDataUrl = null;
    $("photoPreview").hidden = true;
    $("removePhoto").hidden = true;
    $("dzEmpty").hidden = false;
    $("productName").value = s.name;
    $("productDesc").value = s.desc;
    Array.prototype.forEach.call(document.querySelectorAll(".sample"), function (el, i) {
      el.classList.toggle("active", SAMPLES[i].id === s.id);
    });
    setStatus("Sample loaded: " + s.label + ". Hit Generate when ready.");
  }

  /* ---------------- Photo upload ---------------- */
  function setPhoto(dataUrl) {
    state.photoDataUrl = dataUrl;
    state.sampleId = null;
    Array.prototype.forEach.call(document.querySelectorAll(".sample"), function (el) {
      el.classList.remove("active");
    });
    var img = $("photoPreview");
    img.src = dataUrl;
    img.hidden = false;
    $("dzEmpty").hidden = true;
    $("removePhoto").hidden = false;
  }

  function clearPhoto() {
    state.photoDataUrl = null;
    $("photoInput").value = "";
    $("photoPreview").hidden = true;
    $("photoPreview").removeAttribute("src");
    $("removePhoto").hidden = true;
    $("dzEmpty").hidden = false;
  }

  function handleFile(file) {
    if (!file || !/^image\//.test(file.type)) { setStatus("Please choose an image file."); return; }
    var reader = new FileReader();
    reader.onload = function () {
      // Downscale large photos to keep the Gemini request lean.
      var img = new Image();
      img.onload = function () {
        var max = 1024, w = img.width, h = img.height;
        if (Math.max(w, h) > max) {
          var r = max / Math.max(w, h); w = Math.round(w * r); h = Math.round(h * r);
        }
        var c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        setPhoto(c.toDataURL("image/jpeg", 0.85));
        setStatus("Photo ready. Gemini will look at it when you generate.");
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------------- Pills ---------------- */
  function wirePills(containerId, attr, key) {
    $(containerId).addEventListener("click", function (e) {
      var btn = e.target.closest(".pill");
      if (!btn) return;
      state[key] = btn.getAttribute(attr);
      Array.prototype.forEach.call($(containerId).querySelectorAll(".pill"), function (p) {
        p.classList.toggle("active", p === btn);
      });
    });
  }

  /* ---------------- Status / badge ---------------- */
  function setStatus(msg) { $("genStatus").textContent = msg || ""; }

  function configLooksLive() {
    var f = cfg.firebase || {};
    return !!(f.apiKey && f.projectId && f.appId);
  }

  function setBadge() {
    var badge = $("modeBadge");
    if (cfg.mode !== "demo" && configLooksLive()) {
      badge.textContent = "● Live · Firebase AI Logic (Gemini)";
      badge.className = "mode-badge live";
    } else {
      badge.textContent = "● Demo mode · connect Firebase for live Gemini";
      badge.className = "mode-badge demo";
    }
  }

  /* ---------------- History (localStorage) ---------------- */
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveHistory(list) {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 20))); } catch (e) {}
  }
  function renderHistory() {
    var list = loadHistory();
    var ul = $("historyList");
    ul.innerHTML = "";
    $("historyEmpty").style.display = list.length ? "none" : "block";
    list.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "history-item";
      var thumb = item.thumb
        ? '<img src="' + item.thumb + '" alt="">'
        : '<div class="hi-thumb">🛍️</div>';
      li.innerHTML = thumb +
        '<div class="hi-main"><div class="hi-title"></div><div class="hi-meta"></div></div>' +
        '<button type="button" class="hi-del" title="Delete">✕</button>';
      li.querySelector(".hi-title").textContent = item.productName || "Untitled product";
      li.querySelector(".hi-meta").textContent =
        new Date(item.ts).toLocaleString() + " · " + item.tone + " · " + (item.language === "id" ? "ID" : "EN") +
        (item.source === "live" ? " · Gemini" : " · demo");
      li.addEventListener("click", function () { showResult(item.result); });
      li.querySelector(".hi-del").addEventListener("click", function (e) {
        e.stopPropagation();
        saveHistory(loadHistory().filter(function (x) { return x.id !== item.id; }));
        renderHistory();
      });
      ul.appendChild(li);
    });
  }

  /* ---------------- Rendering results ---------------- */
  function showResult(r) {
    state.lastResult = r;
    $("emptyState").hidden = true;
    $("results").hidden = false;
    $("analysisBox").innerHTML = "";
    var a = document.createElement("span");
    a.innerHTML = "<strong>AI analysis:</strong> ";
    a.appendChild(document.createTextNode(r.analysis || "—"));
    if (r.source === "demo") {
      var note = document.createElement("span");
      note.textContent = "  (Demo mode — connect a Firebase project in config.js for live Gemini output.)";
      a.appendChild(note);
    }
    $("analysisBox").appendChild(a);
    $("titleText").textContent = r.title;
    var list = $("captionList");
    list.innerHTML = "";
    var tags = ["Benefit-led", "Story angle", "Call-to-action"];
    r.captions.forEach(function (cap, i) {
      var card = document.createElement("div");
      card.className = "caption-card";
      var head = document.createElement("div");
      head.className = "cc-head";
      head.innerHTML = '<span class="cc-tag">' + (tags[i] || "Variant " + (i + 1)) + "</span>";
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "copy-btn"; btn.textContent = "Copy";
      btn.setAttribute("data-copy-text", cap);
      head.appendChild(btn);
      var p = document.createElement("p");
      p.textContent = cap;
      card.appendChild(head); card.appendChild(p);
      list.appendChild(card);
    });
    $("hashtagText").textContent = r.hashtags.join(" ");
    var chips = $("hashtagChips");
    chips.innerHTML = "";
    r.hashtags.forEach(function (h) {
      var s = document.createElement("span");
      s.className = "chip"; s.textContent = h;
      chips.appendChild(s);
    });
    $("results").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ---------------- Copy ---------------- */
  function copyText(text, btn) {
    function done() {
      if (!btn) return;
      var old = btn.textContent;
      btn.textContent = "Copied ✓"; btn.classList.add("copied");
      setTimeout(function () { btn.textContent = old; btn.classList.remove("copied"); }, 1400);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-copy-target]");
    if (t) {
      var el = $(t.getAttribute("data-copy-target"));
      if (el) copyText(el.textContent, t);
      return;
    }
    var c = e.target.closest("[data-copy-text]");
    if (c) copyText(c.getAttribute("data-copy-text"), c);
  });

  /* ---------------- Generate ---------------- */
  var STEPS = {
    en: ["Looking at your product…", "Reading the selling points…", "Writing caption variants…", "Polishing hashtags…"],
    id: ["Melihat produk kamu…", "Membaca poin jualnya…", "Menulis varian caption…", "Merapikan hashtag…"]
  };

  function payload() {
    return {
      productName: $("productName").value.trim(),
      description: $("productDesc").value.trim(),
      tone: state.tone,
      language: state.lang,
      photoDataUrl: state.photoDataUrl,
      hasPhoto: !!state.photoDataUrl
    };
  }

  function runGenerate() {
    var p = payload();
    if (!p.productName && !p.photoDataUrl) {
      setStatus("Add a product name (or pick a sample / upload a photo) first.");
      $("productName").focus();
      return;
    }
    var btn = $("generateBtn");
    btn.disabled = true;
    btn.querySelector(".gb-spinner").hidden = false;
    btn.querySelector(".gb-label").textContent = "Generating…";
    var steps = STEPS[state.lang] || STEPS.en;
    var si = 0;
    setStatus(steps[0]);
    var timer = setInterval(function () {
      si = Math.min(si + 1, steps.length - 1);
      setStatus(steps[si]);
    }, 650);

    function finish(result) {
      clearInterval(timer);
      btn.disabled = false;
      btn.querySelector(".gb-spinner").hidden = true;
      btn.querySelector(".gb-label").textContent = "✨ Generate captions";
      setStatus(result.source === "live" ? "Done — generated by Gemini via Firebase AI Logic." : "Done — demo output (connect Firebase for live Gemini).");
      showResult(result);
      var list = loadHistory();
      list.unshift({
        id: Date.now(), ts: Date.now(),
        productName: p.productName || "Photo product",
        tone: p.tone, language: p.language, source: result.source,
        thumb: p.photoDataUrl || null,
        result: result
      });
      saveHistory(list);
      renderHistory();
    }
    function fail(err) {
      clearInterval(timer);
      btn.disabled = false;
      btn.querySelector(".gb-spinner").hidden = true;
      btn.querySelector(".gb-label").textContent = "✨ Generate captions";
      setStatus("Live generation unavailable (" + (err && err.message ? err.message : "error") + ") — showing demo output instead.");
      var r = window.CCMock.generate(p);
      setTimeout(function () { finish(r); }, 350);
    }

    var wantLive = cfg.mode === "live" || (cfg.mode === "auto" && configLooksLive());
    if (wantLive && window.CCFirebase) {
      window.CCFirebase.generate(p).then(finish, fail);
    } else if (wantLive) {
      // Module may still be loading; give it a brief chance, then fall back.
      setTimeout(function () {
        if (window.CCFirebase) window.CCFirebase.generate(p).then(finish, fail);
        else fail(new Error("Firebase SDK not loaded"));
      }, 600);
    } else {
      // Demo mode: small realistic delay so the flow feels like generation.
      setTimeout(function () { finish(window.CCMock.generate(p)); }, 1400);
    }
  }

  /* ---------------- Wire up ---------------- */
  function init() {
    renderSamples();
    wirePills("tonePills", "data-tone", "tone");
    wirePills("langPills", "data-lang", "lang");
    setBadge();

    var dz = $("dropzone");
    dz.addEventListener("click", function (e) {
      if (e.target.id === "removePhoto") return;
      $("photoInput").click();
    });
    dz.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("photoInput").click(); }
    });
    ["dragover", "dragenter"].forEach(function (ev) {
      dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("dragover"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("dragover"); });
    });
    dz.addEventListener("drop", function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) handleFile(f);
    });
    $("photoInput").addEventListener("change", function (e) {
      if (e.target.files[0]) handleFile(e.target.files[0]);
    });
    $("removePhoto").addEventListener("click", function (e) {
      e.stopPropagation(); clearPhoto();
    });

    $("generateBtn").addEventListener("click", runGenerate);
    $("clearHistory").addEventListener("click", function () {
      saveHistory([]); renderHistory();
    });
    renderHistory();
  }

  /* app.js is the LAST element in <body>, so the DOM above it is fully parsed.
     Run immediately — do not wait for DOMContentLoaded, which deferred module
     scripts (firebase-ai.js) can legitimately delay on slow networks. */
  init();
})();
