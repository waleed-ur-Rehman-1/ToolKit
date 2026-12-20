# NonaFile

Free browser-based tools — PDF, image, text, calculator, developer utilities, and AI generators. No login required for most tools.

## Structure
nano/
├── server/ Node + Express + MongoDB backend
└── web/ React + Vite frontend


## Local development

### 1. Backend

```bash
cd server
cp .env.example .env       # fill in MONGODB_URI, JWT secrets
npm install
npm run dev                # http://localhost:5000cd web

cp .env.example .env
npm install
npm run dev                # http://localhost:5173 (proxies /api to :5000)