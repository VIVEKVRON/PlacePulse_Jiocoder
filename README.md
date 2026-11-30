# PlacePulse

**AI-powered Campus Placement Prep & Application Tracker built with Linear/Notion-grade UI polish.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-placepulse--jiocoder.vercel.app-6366F1?style=for-the-badge&logo=vercel&logoColor=white)](https://placepulse-jiocoder.vercel.app)
[![Demo Video](https://img.shields.io/badge/Demo%20Video-Google%20Drive-FF8800?style=for-the-badge&logo=google-drive&logoColor=white)](https://drive.google.com/file/d/1AS8WNTsVVt6SjAaEzcBixnzRkd1SoroC/view?usp=sharing)
[![Built for JioCoder Hackathon 2026](https://img.shields.io/badge/JioCoder%20Hackathon-2026-10B981?style=for-the-badge)](#author)
[![TypeScript](https://img.shields.io/badge/TypeScript-React%2019-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](#tech-stack--architecture)

> 🚀 **[Live Demo — https://placepulse-jiocoder.vercel.app](https://placepulse-jiocoder.vercel.app)**  
> 🎬 **[Watch 1080p Video Walkthrough (Google Drive)](https://drive.google.com/file/d/1AS8WNTsVVt6SjAaEzcBixnzRkd1SoroC/view?usp=sharing)**

---

## The Problem

During campus placement season, opportunity notices arrive as **messy WhatsApp forwards and unstructured placement cell emails**. Students constantly juggle scattered links, spreadsheets, and chat histories—leading to:
- **Missed registration deadlines** buried inside long messages.
- **Misread eligibility cutoffs** (CGPA and active backlog constraints).
- **Fragmented interview prep**, losing track of company-specific DSA/CS topics, past senior questions, and resume keyword alignment across concurrent drives.

---

## The Solution & Key Features

**PlacePulse** opens directly into a rich, zero-login interactive workspace (seeded with 6 active campus drives for a 4th-year B.E. CSE profile at `9.2` CGPA / `0` Backlogs, persisted in `localStorage`):

- **5-Stage Drag-and-Drop Kanban Pipeline**: Track drives across `Eligible / Open`, `Applied`, `Online Assessment`, `Technical Interview`, and `HR / Offer` using HTML5 drag-and-drop or a per-card quick-move menu, enhanced with `motion/react` layout transitions.
- **AI Placement Notice Parser (`+ Parse Placement Notice`)**: Paste any messy placement email or WhatsApp forward—or test in one click with two built-in **Try Sample Notice** chips. Calls `/api/parse-jd` (Google Gemini `gemini-3.8-flash` with fallback to `gemini-flash-latest`) with an automatic deterministic client-side smart parser fallback so notice extraction works reliably even without an API key.
- **Dynamic CGPA & Backlog Eligibility Checker**: Automatically compares each drive's cutoff against your profile (editable live in Settings alongside **Reset Demo Data**), rendering real-time emerald **Eligible** or rose **Ineligible** badges across every card.
- **4-Tab Slide-Over Company Prep Drawer**:
  - **Overview**: Compensation (`LPA`), cutoff criteria, registration/OA/interview schedule, portal link, and auto-saved personal notes.
  - **Prep Checklist**: Interactive `DSA`, `OS`, `DBMS`, and `System Design` syllabus tracker that updates each card's **Prep Readiness %** in real time.
  - **Senior Qs**: Round-tagged past campus interview questions with difficulty badges and a working **Add Question** form.
  - **Resume Match**: Paste resume bullets to compute an alignment score against JD skills alongside matched and missing keyword badges.
- **Deadlines & Assessment Timeline**: Chronological agenda of upcoming registrations, OAs, and interviews with `Next 48 Hours`, `This Week`, and `All` urgency filters plus pulsing `< 48h` countdown badges.
- **Placement Analytics**: Executive KPI cards (`Total Drives`, `Eligibility Rate`, `Active Processes`, `Offers / HR`) paired with Recharts stage conversion funnel and core CS topic readiness radar charts.
- **Keyboard-First Command Palette (`Cmd+K` / `Ctrl+K`)**: Instantly jump between views, open any drive drawer, launch the notice parser, or reset demo data.

---

## Tech Stack & Architecture

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, `shadcn/ui` (Radix UI), Lucide Icons |
| **Motion & Charts** | `motion/react` (`layoutId` shared element transitions, `MotionConfig reducedMotion="user"`), Recharts |
| **AI & Serverless API** | Vercel Serverless Function (`api/parse-jd.ts`), Vite dev middleware (`vite.config.ts`), shared Gemini REST handler (`server/geminiParse.ts` → `gemini-3.8-flash` / `gemini-flash-latest`), deterministic local fallback (`src/lib/jdParser.ts`) |
| **Persistence** | Client-side `localStorage` (`placepulse_workspace_v1`) with instant demo seed & reset |

### Project Structure
```text
├── api/
│   └── parse-jd.ts              # Vercel serverless endpoint for Gemini JD parsing
├── server/
│   └── geminiParse.ts           # Shared server handler (reads GEMINI_API_KEY safely)
├── src/
│   ├── components/
│   │   ├── ui/                  # shadcn/ui Radix primitives
│   │   ├── AnalyticsView.tsx    # KPI cards + Recharts stage funnel & topic radar
│   │   ├── CommandPalette.tsx   # Cmd+K / Ctrl+K quick navigation & actions
│   │   ├── DeadlinesView.tsx    # Chronological agenda with 48h / Week / All filters
│   │   ├── DriveCard.tsx        # Kanban card (CTC, eligibility, countdown, readiness)
│   │   ├── DriveDrawer.tsx      # 4-tab slide-over company prep drawer
│   │   ├── Header.tsx           # Top nav tabs, student badge, Cmd+K, Settings, CTA
│   │   ├── KanbanBoard.tsx      # Search/filters + 5-column pipeline layout
│   │   ├── KanbanColumn.tsx     # Drop-zone column
│   │   ├── ParseNoticeModal.tsx # Messy notice parser modal + sample chips
│   │   └── SettingsDialog.tsx   # Live CGPA/Backlogs editor & Reset Demo Data
│   ├── context/
│   │   └── PlacementContext.tsx # Reducer-backed workspace state + localStorage sync
│   ├── data/
│   │   └── demoData.ts          # 6 realistic pre-loaded campus drives
│   ├── lib/
│   │   ├── eligibility.ts       # Cutoff checks, readiness %, relative countdown helpers
│   │   ├── jdParser.ts          # /api/parse-jd client + local heuristic parser fallback
│   │   └── resumeMatch.ts       # Alias-aware resume vs. JD keyword matcher
│   └── types/
│       └── placement.ts         # Domain TypeScript types & stage definitions
└── vite.config.ts               # Tailwind v4 plugin + loadEnv /api/parse-jd middleware
```

---

## How to Run Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/VIVEKVRON/PlacePulse_Jiocoder.git
   cd PlacePulse_Jiocoder
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional for AI parsing)**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and set your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *(If left blank, PlacePulse automatically uses the built-in deterministic smart parser fallback with zero errors.)*

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/` in your browser.

---

## Author

**Vivek V Ron**  
B.E. Computer Science & Engineering — M S Engineering College, Bengaluru  

Built originally for **JioCoder Hackathon 2026**.
