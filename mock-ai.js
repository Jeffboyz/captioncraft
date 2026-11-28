/* ============================================================================
   CaptionCraft — DEMO (mock) generator.
   Used ONLY when no live Firebase project is connected (see config.js).
   It produces realistic, locally-computed listing copy from the seller's own
   product name + description so the full UI flow can be experienced and
   judged. It never pretends to be Gemini: the UI badge and the analysis line
   clearly label output as "Demo mode".
   100% original templates written for this project.
   ========================================================================== */
(function () {
  "use strict";

  var STOP = {
    en: ["the","a","an","and","or","for","with","of","to","in","on","your","you","our","is","are","this","that","it","its","from","by","at","as","be","made","using","use","perfect","great","time","hour","hours"],
    id: ["yang","dan","atau","untuk","dengan","dari","di","ke","ini","itu","anda","kami","adalah","pada","dalam","juga","agar","bisa","dapat","terbuat","menggunakan","pakai","sempurna","bagus","waktu","jam"]
  };
  /* Sellers mix languages in their notes — filter stopwords of BOTH. */
  var STOP_ALL = STOP.en.concat(STOP.id);

  var CATEGORIES = [
    { key: "Home & Living", words: ["candle","lilin","aromaterapi","aromatherapy","lamp","lampu","diffuser","cushion","bantal","blanket","selimut","vase","decor","dekorasi","soy","wax"] },
    { key: "Drinkware", words: ["tumbler","bottle","botol","mug","cup","gelas","flask","stainless","minum","coffee","kopi","tea","teh"] },
    { key: "Fashion & Bags", words: ["bag","tas","tote","canvas","kanvas","wallet","dompet","backpack","ransel","hat","topi","shirt","kaos","hoodie"] },
    { key: "Footwear", words: ["shoe","shoes","sepatu","sneaker","sneakers","running","lari","sandal","boots"] },
    { key: "Beauty & Care", words: ["serum","soap","sabun","skincare","lip","cream","krim","shampoo","body","kulit","wajah","moisturizer"] },
    { key: "Food & Snacks", words: ["snack","cemilan","cookies","kue","chocolate","coklat","sauce","sambal","honey","madu","granola","keripik","chips"] },
    { key: "Electronics", words: ["charger","cable","kabel","earbuds","headphone","speaker","led","usb","phone","laptop","stand","holder"] },
    { key: "Kids & Baby", words: ["toy","mainan","baby","bayi","kids","anak","plush","boneka","doll"] }
  ];

  var STAPLES = {
    en: ["onlineshop", "smallbusiness", "shoplocal", "handmadewithlove", "giftideas", "musthave", "trendingnow", "shopnow", "qualityproducts", "sellerlife"],
    id: ["jualonline", "umkmindonesia", "produklokal", "belanjalokal", "tokoonline", "jualanonline", "umkmnaikkelas", "readystock", "kualitaspremium", "giftideas"]
  };

  function words(text) {
    return (text || "").toLowerCase().replace(/[^a-zà-ÿ0-9\s-]/gi, " ")
      .split(/\s+/).filter(function (w) { return w.length > 2 && STOP_ALL.indexOf(w) === -1; });
  }

  function guessCategory(text) {
    var t = " " + (text || "").toLowerCase() + " ";
    var best = "General Products", score = 0;
    CATEGORIES.forEach(function (c) {
      var s = 0;
      c.words.forEach(function (w) { if (t.indexOf(w) !== -1) s++; });
      if (s > score) { score = s; best = c.key; }
    });
    return best;
  }

  function tagify(list) {
    var seen = {}, out = [];
    list.forEach(function (w) {
      var tag = "#" + w.replace(/[^a-z0-9]/gi, "");
      var k = tag.toLowerCase();
      if (tag.length > 2 && !seen[k]) { seen[k] = 1; out.push(tag); }
    });
    return out;
  }

  function pick(arr, i) { return arr[i % arr.length]; }

  function buildTitle(name, keys, lang) {
    var extras = keys.slice(0, 4).map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); });
    var tail = lang === "id" ? ["Kualitas Premium", "Ready Stock", "Original", "Best Seller"]
                             : ["Premium Quality", "Ready Stock", "Original", "Best Seller"];
    var parts = [name].concat(extras, [pick(tail, name.length), pick(tail, name.length + 2)]);
    var title = parts.filter(Boolean).join(" - ");
    return title.length > 110 ? title.slice(0, 107).trim() + "…" : title;
  }

  function buildCaptions(name, desc, keys, tone, lang, seed) {
    var k1 = keys[0] || (lang === "id" ? "produk ini" : "this piece");
    var k2 = keys[1] || k1;
    var benefit = desc ? desc.split(/[.,;]/)[0].trim() : "";
    var B = {
      en: {
        playful: [
          "POV: your shelfie just got a serious upgrade. 📸✨\nMeet " + name + " — the little upgrade you didn't know you needed. " + (benefit || "Thoughtfully made, easy to love") + ".\nTap the link in bio before your bestie steals yours. 😉",
          "Warning: may cause compliments. 😍\n" + name + " is officially in stock and looking this good should be illegal. Built around " + k1 + " and " + k2 + ", made for everyday wins.\nAdd to cart = instant mood boost. 🛒💛",
          "Your sign to stop scrolling and start glowing ✨\n" + name + " just dropped — cute, useful, and ready to ship today. " + (benefit || "Small detail, big difference") + ".\nDM \"MINE\" and it's yours! 💌"
        ],
        professional: [
          "Introducing " + name + ".\n" + (benefit || "Designed with attention to material, finish and everyday function") + ".\n✔ Premium materials\n✔ Quality-checked before dispatch\n✔ Secure, careful packaging\nOrder today through the link in our profile.",
          name + " — crafted for customers who check the details.\nKey highlights: " + k1 + ", " + k2 + ", and a finish that holds up to daily use.\nEvery unit is inspected before shipping. Shop with confidence via the link in bio.",
          "Quality you can verify, service you can trust.\n" + name + " combines " + k1 + " with practical design for daily use. " + (benefit || "Backed by responsive after-sales support") + ".\nAvailable now — order through our official store link."
        ],
        minimalist: [
          name + ".\n" + (benefit || "Simple. Honest. Made to last") + ".\nLess, but better.",
          "One good thing, done well.\n" + name + " — now available.",
          "Quiet quality.\n" + name + ". " + (benefit || "No noise, just function") + "."
        ],
        promo: [
          "🚨 SALE ALERT 🚨\n" + name + " is on promo — and stock is NOT unlimited.\n" + (benefit || "Premium feel, promo price") + ".\n⏰ When it's gone, the price goes back up. Check out NOW through the link in bio! 🔥",
          "POV: you found the deal everyone will ask about tomorrow. 👀\n" + name + " — discounted for a limited time only.\nBuy 1 for you, 1 for your favorite person. 🎁 Link in bio, GO! 🏃‍♀️💨",
          "💥 PRICE DROP 💥\n" + name + " at its lowest price this month.\nLoved for its " + k1 + " and " + k2 + " — now cheaper than your coffee run.\nTap link in bio before the timer hits zero! ⏳"
        ]
      },
      id: {
        playful: [
          "POV: rak kamu baru aja naik kelas. 📸✨\nKenalin " + name + " — upgrade kecil yang ternyata kamu butuhin banget. " + (benefit || "Dibuat dengan niat, gampang disayang") + ".\nKlik link di bio sebelum diembat bestie kamu. 😉",
          "Peringatan: bisa bikin dapet pujian terus. 😍\n" + name + " resmi ready stock dan sebagus ini harusnya ilegal. Andalan " + k1 + " dan " + k2 + ", cocok buat nemenin hari-hari kamu.\nMasukin keranjang = mood auto naik. 🛒💛",
          "Ini tanda semesta biar kamu berhenti scroll dan mulai glow up ✨\n" + name + " baru aja rilis — lucu, berguna, dan siap kirim hari ini. " + (benefit || "Detail kecil, beda besar") + ".\nDM \"MAU\" sekarang ya! 💌"
        ],
        professional: [
          "Memperkenalkan " + name + ".\n" + (benefit || "Dirancang dengan perhatian pada bahan, finishing, dan fungsi harian") + ".\n✔ Bahan premium\n✔ Lolos quality check sebelum kirim\n✔ Packing aman dan rapi\nPesan hari ini lewat link di profil kami.",
          name + " — untuk kamu yang teliti soal detail.\nKeunggulan utama: " + k1 + ", " + k2 + ", dan finishing yang awet untuk pemakaian harian.\nSetiap unit diperiksa sebelum pengiriman. Belanja tenang lewat link toko resmi kami.",
          "Kualitas bisa dibuktikan, layanan bisa diandalkan.\n" + name + " memadukan " + k1 + " dengan desain praktis untuk kebutuhan sehari-hari. " + (benefit || "Didukung after-sales yang responsif") + ".\nSudah tersedia — pesan lewat link di bio."
        ],
        minimalist: [
          name + ".\n" + (benefit || "Sederhana. Jujur. Dibuat untuk awet") + ".\nSedikit, tapi lebih baik.",
          "Satu barang bagus, dibuat dengan benar.\n" + name + " — sudah bisa dipesan.",
          "Kualitas yang tenang.\n" + name + ". " + (benefit || "Tanpa ribut, cuma fungsi") + "."
        ],
        promo: [
          "🚨 PROMO ALERT 🚨\n" + name + " lagi promo — dan stoknya NGGAK banyak.\n" + (benefit || "Rasa premium, harga promo") + ".\n⏰ Kalau habis, harga balik normal. Checkout SEKARANG lewat link di bio! 🔥",
          "POV: kamu nemu deal yang besok bakal ditanyain semua orang. 👀\n" + name + " — diskon cuma untuk waktu terbatas.\nBeli 1 buat kamu, 1 buat orang tersayang. 🎁 Link di bio, GAS! 🏃‍♀️💨",
          "💥 TURUN HARGA 💥\n" + name + " di harga termurah bulan ini.\nDisukai karena " + k1 + " dan " + k2 + "-nya — sekarang lebih murah dari jajan kopi kamu.\nKlik link di bio sebelum waktunya habis! ⏳"
        ]
      }
    };
    var set = (B[lang] || B.en)[tone] || B.en.playful;
    return [pick(set, seed), pick(set, seed + 1), pick(set, seed + 2)];
  }

  function generate(payload) {
    var name = (payload.productName || "My Product").trim();
    var desc = (payload.description || "").trim();
    var lang = payload.language === "id" ? "id" : "en";
    var tone = payload.tone || "playful";
    var nameKeys = words(name, lang);
    var descKeys = words(desc, lang).filter(function (w) { return nameKeys.indexOf(w) === -1; });
    /* Feature words from the description lead (they read naturally in copy and
       in the title); name words are the fallback when no description exists. */
    var keys = descKeys.length ? descKeys : nameKeys;
    var allKeys = words(name + " " + desc, lang);
    var category = guessCategory(name + " " + desc);
    var seed = name.length + keys.join("").length;

    var hashtags = tagify(allKeys.concat([category.replace(/\s+/g, ""), name.replace(/\s+/g, "")])
      .concat(STAPLES[lang])).slice(0, 14);

    var analysis = (lang === "id")
      ? "Kategori terdeteksi: " + category + " · Nada: " + tone + " · Kata kunci utama: " + (keys.slice(0, 3).join(", ") || "-")
      : "Detected category: " + category + " · Tone: " + tone + " · Top keywords: " + (keys.slice(0, 3).join(", ") || "-");

    return {
      analysis: analysis,
      title: buildTitle(name, keys, lang),
      captions: buildCaptions(name, desc, keys, tone, lang, seed),
      hashtags: hashtags,
      source: "demo"
    };
  }

  window.CCMock = { generate: generate };
})();
