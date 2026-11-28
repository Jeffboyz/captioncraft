/* ============================================================================
   CaptionCraft — CONFIGURATION
   ----------------------------------------------------------------------------
   MODE:
     "auto"  → Live Gemini generation IF a Firebase config is filled in below,
               otherwise the app runs in DEMO (mock) mode and says so in the UI.
     "live"  → Force Firebase AI Logic. Fails over to demo mode with a notice
               if the config is missing or the SDK cannot load.
     "demo"  → Force demo (mock) mode, even if a config is present.

   TO GO LIVE (about 5 minutes — full walkthrough in README.md):
     1. Create a project at https://console.firebase.google.com
     2. Add a Web app (</>) to the project and copy its firebaseConfig values
        into the `firebase` object below.
     3. In the Firebase console, open "AI Logic" and enable it with the
        Gemini Developer API (free tier is fine for this hackathon).
     4. Reload this page — the header badge turns green: "Live · Gemini".

   NOTE: A web app's Firebase apiKey is a public project identifier, not a
   server secret — but you should still restrict it (Google Cloud Console →
   API credentials → application restrictions) and ship App Check in
   production. Never paste service-account keys into client code.
   ========================================================================== */
window.CAPTIONCRAFT_CONFIG = {
  mode: "auto", // "auto" | "live" | "demo"

  firebase: {
    apiKey: "",            // ← paste from Firebase console
    authDomain: "",        // ← e.g. "my-project.firebaseapp.com"
    projectId: "",         // ← e.g. "my-project"
    storageBucket: "",     // ← e.g. "my-project.appspot.com"
    messagingSenderId: "", // ← numeric sender id
    appId: ""              // ← e.g. "1:1234567890:web:abcdef..."
  },

  // Gemini model used through Firebase AI Logic.
  // "gemini-2.5-flash" is fast and multimodal — right for caption generation.
  model: "gemini-2.5-flash"
};
