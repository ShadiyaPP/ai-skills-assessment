# AI Skills Assessment — Netlify + Google Sheets

This package contains a static assessment site, a Netlify Function proxy, and a Google Apps Script backend. It uses 10 mixed questions across RAG, Prompt Engineering and Text Embeddings. Every question has the same **60-second** timer. Total answering time is 10 minutes.

## Included
- `index.html`, `styles.css`, `app.js`, `questions.js`: learner-facing assessment
- `netlify/functions/assessment.js`: secure server-side proxy
- `google-apps-script/Code.gs`: Google Sheets storage, server-side scoring and one-attempt enforcement
- `netlify.toml`: Netlify configuration

## Setup (required before learners can use it)

### 1. Create the Google Sheet
1. Create a new Google Sheet.
2. Copy the spreadsheet ID from its URL: the value between `/d/` and `/edit`.
3. Open **Extensions → Apps Script**.
4. Replace the editor contents with `google-apps-script/Code.gs`.
5. Replace `PASTE_YOUR_GOOGLE_SHEET_ID_HERE` with your spreadsheet ID.
6. Save the project.

### 2. Deploy Apps Script
1. In Apps Script, choose **Deploy → New deployment**.
2. Select **Web app**.
3. Set **Execute as: Me**.
4. Set **Who has access: Anyone** (the endpoint is called by the Netlify function).
5. Deploy and authorize the requested Google permissions.
6. Copy the Web app URL ending in `/exec`.

### 3. Deploy to Netlify
1. Upload this project folder to a GitHub repository, or drag the unzipped folder into Netlify's manual deploy area. For Netlify Functions, use a Git-connected deployment so functions are built reliably.
2. In Netlify, open **Site configuration → Environment variables**.
3. Add `GOOGLE_SCRIPT_URL` with the Apps Script `/exec` URL.
4. Trigger a new deployment.
5. Open the Netlify site URL and test a submission using your own email.

## Google Sheet tabs
The script automatically creates:
- `Results`: timestamp, name, email, each answer, score, percentage, total time and status.
- `Attempts`: email, session token, start time and attempt status.

## Important operational notes
- A learner's email is reserved as soon as they start. This prevents restarting by refreshing the page or opening a second tab. If a learner loses connectivity or closes the assessment after starting, an administrator must manually review/reset their row in the `Attempts` tab if a retake is permitted.
- The app does not expose the answer key in the browser. Scoring is performed in Apps Script.
- This is a practical lightweight assessment, not a high-stakes proctoring system. Email entry alone does not prove identity. For stronger identity assurance, add Google sign-in or institutional authentication.
- The visible timer is browser-side; the backend enforces a maximum overall session duration. A determined user may still manipulate their browser. Do not use this package for high-stakes examinations without stronger authentication and server-side per-question timing.
- The `Results` tab records the learner name supplied at submission. The email is the unique attempt key.
