/* ============================================================================
   CaptionCraft — LIVE generation via Firebase AI Logic (Gemini).
   ----------------------------------------------------------------------------
   How it works:
     - The Firebase Web SDK is loaded as ES modules from the official CDN.
     - `getAI()` + `getGenerativeModel()` (GoogleAIBackend) give us Gemini
       through Firebase AI Logic — the exact stack this hackathon is about.
     - If the seller uploaded a photo, it is sent as multimodal inlineData
       (base64) together with a structured prompt, so Gemini actually LOOKS
       at the product. Without a photo it generates from name + description.
     - The model is asked for strict JSON; we parse defensively.

   This module only exposes `window.CCFirebase.generate()`. If the config in
   config.js is empty, the SDK fails to initialise, or the network is blocked,
   it throws — and app.js transparently falls back to demo mode and tells the
   user. Nothing here fakes a live call.
   ========================================================================== */
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAI, getGenerativeModel, GoogleAIBackend } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-ai.js";

function buildPrompt(p) {
  var langName = p.language === "id" ? "Bahasa Indonesia" : "English";
  return [
    "You are an expert e-commerce copywriter helping a small online seller.",
    "Product name: " + (p.productName || "(see photo)"),
    "Seller's description: " + (p.description || "(none provided)"),
    p.hasPhoto ? "A product photo is attached — study it: identify the product type, colors, materials and mood, and weave what you see into the copy." : "No photo attached — work from the name and description.",
    "Tone: " + p.tone + ". Output language: " + langName + " (hashtags may stay in the output language / common e-commerce English).",
    "Return ONLY valid JSON with exactly this shape:",
    '{"analysis":"one short line: detected category, key visual/textual cues, tone used",',
    '"title":"one marketplace-ready product title, max 110 characters",',
    '"captions":["caption variant 1 (benefit-led, 2-4 short lines, emojis welcome)",',
    '"caption variant 2 (story / lifestyle angle)","caption variant 3 (clear call-to-action)"],',
    '"hashtags":["10-14 hashtags without the # symbol in the JSON, e.g. \\"jualonline\\""]}',
    "Rules: no invented prices or discounts unless the seller mentioned them; no trademarked brand names; honest claims only."
  ].join("\n");
}

function parseModelJson(text) {
  var t = (text || "").trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  var start = t.indexOf("{"), end = t.lastIndexOf("}");
  if (start !== -1 && end > start) t = t.slice(start, end + 1);
  var obj = JSON.parse(t);
  var tags = (obj.hashtags || []).map(function (h) {
    h = String(h).trim();
    return h.charAt(0) === "#" ? h : "#" + h.replace(/\s+/g, "");
  }).filter(Boolean);
  if (!obj.title || !Array.isArray(obj.captions) || obj.captions.length === 0) {
    throw new Error("Model returned an incomplete result");
  }
  return {
    analysis: obj.analysis || "",
    title: String(obj.title),
    captions: obj.captions.map(String).slice(0, 3),
    hashtags: tags.slice(0, 14),
    source: "live"
  };
}

async function generate(payload) {
  var cfg = (window.CAPTIONCRAFT_CONFIG || {}).firebase || {};
  if (!cfg.apiKey || !cfg.projectId || !cfg.appId) {
    throw new Error("Firebase config incomplete (see config.js)");
  }
  var app = initializeApp(cfg);
  var ai = getAI(app, { backend: new GoogleAIBackend() });
  var model = getGenerativeModel(ai, {
    model: (window.CAPTIONCRAFT_CONFIG || {}).model || "gemini-2.5-flash",
    generationConfig: { temperature: 0.9, maxOutputTokens: 1200 }
  });

  var parts = [{ text: buildPrompt(payload) }];
  if (payload.photoDataUrl) {
    var m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(payload.photoDataUrl);
    if (m) parts.push({ inlineData: { mimeType: m[1], data: m[2] } });
  }
  var result = await model.generateContent({ contents: [{ role: "user", parts: parts }] });
  return parseModelJson(result.response.text());
}

window.CCFirebase = { generate: generate };
