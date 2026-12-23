# ARCANA · Sanae Chan prerecorded guide

156 original card explanations from the existing ARCANA card data: 78 upright, 78 reversed. Voice: `sanaechan`, model: `paxa-tts-flash-v2`, speed 0.85, warm unhurried direction.

No MP3s have been generated yet. No paid requests were made. Estimated text length: 42456 characters (424.56 credits before minimums/provider adjustments).

Run from a local clone with Python 3:
```
python tools/generate_audio.py --clip 37-upright
python tools/generate_audio.py --clip 37-upright --generate --max-credits 10
```
First command is a dry run; second creates one paid sample, prompting privately for Paxa API key. Listen before generating all. To generate remaining files explicitly: `python tools/generate_audio.py --generate --limit 156 --max-credits 445`. Keep provider credit caps enabled, do not put keys in source. No automatic retry on failures. Already generated clips are skipped if their content hash and MP3 exist. Check actual usage in provider dashboard.

Commit the MP3 files and updated audio/manifest.json only after verifying pronunciation/quality and licensing. Guide's listen button uses available prerecorded clips. Personal practice readings and spread summaries remain device TTS, because recordings cannot speak arbitrary visitor context. No live Paxa call is enabled in the website. API docs: https://paxalabs.com/docs/api/text-to-speech .
