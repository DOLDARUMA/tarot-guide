# ARCANA Sanae Chan voice backend (v1.7)

The main narrator is selected as `sanaechan`, Paxa TTS Flash v2, MP3, speed 0.85, calm delivery. No credential is committed. The browser defaults to this engine but displays text until configured. Device TTS remains an explicit alternate.

1. Create a Paxa API key in the official dashboard using https://paxalabs.com/docs/authentication . Set a small per-key credit cap. Free credits are for personal experimentation; check licensing before sharing a production app.
2. Create a Cloudflare Worker, paste `backend/worker.js`, and set encrypted secrets `PAXA_API_KEY` and `ARCANA_ACCESS_CODE` (a strong random passcode of your own, NOT the Paxa key). Deploy.
3. Open ARCANA, choose settings, enter the Worker HTTPS URL ending in /tts, enter the access code and opt in to sending spoken text. Preview first. URL and engine preference may be saved locally, but access code and consent are session-only.
4. Do not expose the access code publicly or put either secret in GitHub. Origin restriction is not authentication; the passcode is required. Configure provider credit caps and suitable server-side rate limits before sharing access. Use a dedicated key; revoke it if leaked.
5. Provider requests contain the narration text, which may contain a nickname or contextual details. Avoid sensitive information. No raw questionnaire payload is sent; the worker does not log requests or cache audio. Provider handling is subject to its privacy policy.
6. The backend is a deployment template, not a live service. Real playback requires successful deployment, credentials and available credits.

Provider: https://paxalabs.com/th/voices/sanaechan
API: https://paxalabs.com/th/docs/api/text-to-speech
Pricing: https://paxalabs.com/th/pricing
