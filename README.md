# NagarDrishti AI — AI-Powered Vision for Better Cities

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/pratikrise25-code/public-infrastructure-system)

An end-to-end, citizen-centric public infrastructure reporting and maintenance management platform featuring real-time AI computer vision defect detection, automated priority calculation, and geospatial hotspot clustering.

---

## 🌟 Key Features & AI Modules

### 1. 📷 AI Image-Based Issue Detection
- **Instant Citizen Upload:** Citizens snap or upload an infrastructure issue image (e.g. pothole, broken streetlight, leaking pipeline, damaged sidewalk).
- **Vision Analysis:** Automatically extracts defects, confidence scores, and damage severity.
- **Plain-Word Citizen Feedback:** Translates technical defect parameters into clear, understandable words with an explicit **"AI-Assisted"** badge.

### 2. ⚡ AI Priority Engine
- **Automated Impact Scoring:** Computes urgency based on damage severity, citizen foot-traffic impact, and public safety hazard.
- **Priority Tiers:** Categorized clearly as `LOW`, `MEDIUM`, `HIGH`, or `CRITICAL`.
- **Administrative Override Authority:** Municipal supervisors can review AI predictions and manually adjust priority with full audit logging.

### 3. 🗺️ AI Maintenance Hotspot Map & Strict Citizen Isolation
- **Citizen Privacy & 0-Start:** Every new citizen starts with an initial count of **0 reports** and an empty personal map.
- **Isolated View:** Citizens only ever see their own submitted complaints on **My Map**.
- **Admin Macro-Clustering:** Supervisors access the city-wide geospatial heatmap, density clusters, and maintenance dispatch queue.

### 4. 🌐 Bilingual Support (English & Kannada / ಕನ್ನಡ)
- Full client-side English & Kannada localization (`public/js/i18n.js`) with a compact header switcher (`English | [Kannada flag] ಕನ್ನಡ`), `localStorage` persistence, and dark mode support.

### 5. 🔍 Before/After Progress & Duplicate Detection
- Automated spatial duplicate detection (`services/duplicate-detection-service.js`) and completion photo comparison (`services/damage-progress-service.js`).

---

## 🚀 1-Click Permanent Cloud Deployment (Render.com)

Click the button below to deploy this system 24/7 for free on Render:

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/pratikrise25-code/public-infrastructure-system)

Render will automatically parse `render.yaml`, install Node.js dependencies, initialize the native SQLite database, and launch your live application with free automatic SSL.

---

## 💻 Local Development & VS Code Setup

### Prerequisites
- **Node.js `22.13+`** (tested with **`22.23.3`** per `.node-version` / `.nvmrc`, using native `node:sqlite`)
- **VS Code** with integrated terminal / Node.js debugger
- Modern web browser

### Project Structure
- `server.js` — Express application entry point & REST APIs (also loads `.env` automatically if present)
- `db/database.js`, `db/seed-data.js` — SQLite schema, indexes, migrations, and initial data seeding (`src/db/*` provides forwarding compatibility)
- `services/` — AI image detection (`ai-vision-service.js`), priority scoring (`priority-engine-service.js`), hotspot clustering (`hotspot-analysis-service.js`), duplicate detection (`duplicate-detection-service.js`), and before/after comparison (`damage-progress-service.js`)
- `public/` — Frontend HTML, CSS (`style.css`, `leaflet.css`), localization (`js/i18n.js`), controllers (`js/app.js`, `js/issue-detection.js`, `js/hotspot-map.js`, `js/admin-dashboard.js`), and sample/flag assets (`assets/`)
- `.vscode/` — Preconfigured `launch.json` (press **F5** to debug/run) and `tasks.json`
- `tests/` — Priority engine, AI vision, and bilingual E2E tests

### Environment Variables (Optional)
Copy `.env.example` to `.env` when running locally:
```env
PORT=3000
NODE_ENV=development
GEMINI_API_KEY=        # Optional: enables Google Gemini Multimodal Vision API (otherwise runs local pixel-based classifier)
DB_PATH=./db/infrastructure.db
UPLOADS_DIR=./uploads
```
> Keep `.env` untracked (already listed in `.gitignore`). Never commit real API keys or coordinator passwords.

### Run in VS Code
1. Open this folder directly in VS Code (**File → Open Folder...**).
2. Install dependencies (if `node_modules/` is not present):
   ```bash
   npm install
   ```
3. Press **F5** (uses `.vscode/launch.json`) **or** run in the VS Code terminal:
   ```bash
   node --experimental-sqlite server.js
   ```
   *(On Windows PowerShell if `npm.ps1` execution policy is restricted, run `npm.cmd start` or `node --experimental-sqlite server.js` directly.)*
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Automated Testing
Run the test suites in VS Code terminal (or via **Terminal → Run Task...**):
```bash
node --experimental-sqlite tests/priority-engine.test.js
node tests/ai-vision.test.js
node tests/i18n.test.js
node tests/i18n-e2e.test.js
node --experimental-sqlite test-workflow.js
```

---

## 📄 License
MIT License
