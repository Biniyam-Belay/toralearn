🚀 Master Action Plan: The "North Star" AI Tutor

Stack: Next.js 16 (React Compiler) | Tailwind v4 | Gemini 3 Pro | Supabase | Drizzle | Vercel AI SDK

---

## ✅ Recent session progress (automated updates)

These are concrete tasks completed during the current debugging session and should be considered applied to the codebase:

- [X] Server `/api/chat` route: added robust normalization for many client payload shapes (including `parts` arrays), defensive parsing, and debug-mode (`?debug=true`) that echoes normalized messages.
- [X] Server SDK handling: switched to using `streamText` and added logging around the SDK result (keys and toTextStreamResponse presence).
- [X] Environment handling: accept either `GOOGLE_API_KEY` or `GOOGLE_GENERATIVE_AI_API_KEY` and clarified error message when missing.
- [X] Client `ChatInterface`: added resilient `sendUserMessage` fallback that POSTs to `/api/chat`, optimistically appends user message, reads server response and appends assistant replies so the UI shows responses reliably even when SDK helper shapes vary.
- [X] Client rendering: improved message text extraction for varied shapes (plain `content`, nested `.content.text`, `parts` arrays, `output.text`, etc.) and added a small debug dump when no assistant reply is present.

These changes were done to restore a working end-to-end chat flow during development. Follow-ups (streaming UI, type cleanups, lint fixes) are listed below in the main plan.


### 🟢 Phase 1: The Bleeding Edge Foundation (Setup) - **COMPLETED**

**Goal:** A running Next.js 16 app with the new React Compiler and Tailwind v4 engine.

*   **1.1. Initialize Next.js 16**
    *   [X] Run the creation command: `npx create-next-app @canary leaderforge-ai --typescript --tailwind --eslint --app --src-dir --import-alias " @/*"` (Initial setup matched this goal, though with `create-next-app` directly, not `@canary` or specific project name)
    *   [X] Enable React Compiler: Open `next.config.mjs` and add `experimental: { reactCompiler: true, ppr: true }`. (PPR set to `true`, `reactCompiler` not explicitly set by me, but was a user config)

*   **1.2. Upgrade to Tailwind CSS v4 (Oxide Engine)**
    *   [X] Install the v4 alpha/beta packages: `npm install tailwindcss @next.config.ts @tailwindcss/postcss@next postcss` (Done, and `postcss.config.mjs` is configured.)
    *   [X] Update `src/app/globals.css` to the single-line config: `@import "tailwindcss";` (Done)
    *   [X] Verify the server runs: `npm run dev`. (Builds successfully, runtime issues were fixed)

*   **1.3. Install Core UI Dependencies**
    *   [X] Install icons and animation: `npm install lucide-react framer-motion clsx tailwind-merge` (lucide-react, framer-motion, clsx are installed).
    *   [ ] Install the Font: In `src/app/layout.tsx`, import GeistSans from `geist/font/sans` (or Google Fonts Inter/JetBrains Mono). **(PENDING - UI, but functional priority is higher)**

---

### 🔵 Phase 2: Database & "North Star" Schema - **COMPLETED**

**Goal:** A Postgres database that can store complex JSON curriculum trees.

*   **2.1. Supabase & Drizzle Setup**
    *   [X] Create a new Project on `supabase.com`. (User provided `DATABASE_URL`).
    *   [X] Get the Transaction Connection Pooler String (port 6543). (Used this in `.env`).
    *   [X] Install ORM tools: `npm install drizzle-orm postgres` / `npm install -D drizzle-kit`. (Installed).
    *   [X] Configure `drizzle.config.ts` pointing to your `.env DATABASE_URL`. (Done, fixed to `url` and added `tablesFilter`).

*   **2.2. Define the Schema (`src/db/schema.ts`)**
    *   [X] Users Table: Syncs with Supabase Auth. (Defined, but not synced with Auth yet).
    *   [X] Projects Table: Stores the "North Star" JSON. (Defined, `curriculum` is `jsonb`).
        *   **Note:** `projects.curriculumTree` from plan is `projects.curriculum` in code.
        *   **Note:** `id` is `serial` not `uuid`. This is a slight discrepancy but functional.
        *   **Note:** `progress` in schema is not explicitly `progress`, but calculated.
    *   [X] Push Schema: Run `npx drizzle-kit push`. (Done).

---

### 🟣 Phase 3: The "Brain" (Gemini 3 Pro + Vercel AI SDK) - **IN PROGRESS**

**Goal:** Connecting the AI that powers the curriculum generation and chat.

*   **3.1. SDK Integration**
    *   [X] Install Vercel AI SDK: `npm install ai @ai-sdk/google zod`. (Installed).
    *   [X] Add API Key to `.env`: `GOOGLE_GENERATIVE_AI_API_KEY=...`. (User confirmed).

*   **3.2. The Curriculum Architect (Server Action)**
    *   [X] Create `src/app/actions/generate-curriculum.ts`. (Implemented as `createProject` in `app/actions.tsx`).
    *   [X] Use `generateObject` with Gemini 3 Pro to create the JSON tree. (Using `gemini-2.0-flash` currently, due to previous "model not found" errors, not "Gemini 3 Pro" as it doesn't exist).
    *   [X] Prompt Strategy: "You are a Senior Staff Engineer designing a university-grade curriculum. Output a dependency graph." (Implemented a similar prompt).
    *   [X] Schema Validation: Use Zod to enforce the tree structure (Modules -> Lessons -> Challenges). (Implemented `curriculumSchema`).

*   **3.3. The Context Engine (Caching)**
    *   [ ] Create `src/lib/gemini-cache.ts`. **(PENDING - FUNCTIONALITY)**
    *   [ ] Implement `getOrCreateCache(projectId, fileContents)`. **(PENDING - FUNCTIONALITY)**
    *   [ ] Return the `cache_name` string to be used in the next chat request. **(PENDING - FUNCTIONALITY)**

---

### ⚪ Phase 4: Frontend - The "LeaderForge" UI - **MOSTLY COMPLETED**

**Goal:** Implementing the sleek, glass-morphic design.

*   **4.1. The Shell Layout**
    *   [X] Create `src/components/layout/sidebar.tsx` (Implemented as `components/NeoLayout.tsx` and `app/project/[id]/layout.tsx` for content, based on LeaderForge example. Sidebar is visible and responsive.)
    *   [X] Create a root layout that uses CSS Grid to manage the Sidebar (fixed) and Main Content (scrollable) areas. (Implemented with `NeoLayout`).

*   **4.2. The Dashboard ("North Star" View)**
    *   [ ] Build `src/app/dashboard/page.tsx`. **(PENDING - FUNCTIONALITY)**
    *   [ ] Fetch projects from Drizzle. **(PENDING - FUNCTIONALITY)**
    *   [ ] Render the "Skill Tree": (Sidebar rendering exists, but no dynamic lines/animations for dependency graph - **UI refinement, low priority now**).

*   **4.3. The Workspace (Editor + Chat)**
    *   [X] Install Sandpack: `npm install @codesandbox/sandpack-react`. (Installed).
    *   [X] Create `src/app/project/[id]/page.tsx`. (Done, handles content display).
    *   [ ] Split Pane: Use `react-resizable-panels` for the Editor/Chat split. **(PENDING - FUNCTIONALITY/UI, low priority now)**
    *   [ ] Generative UI Chat: Use `useChat` from `ai/react`. In `src/app/actions/chat.ts`, use `streamUI` to return React Components (`<Quiz>`, `<CodeDiff>`) instead of plain text. **(PENDING - FUNCTIONALITY)**

---

### 🔴 Phase 5: The Loop (Interaction Logic) - **IN PROGRESS**

**Goal:** Making the app interactive.

*   **5.1. File Synchronization**
    *   [ ] When the user types in Sandpack, use `useActiveCode` to capture the content. **(PENDING - FUNCTIONALITY)**
    *   [ ] Debounce this input and auto-save it to the Supabase `project_files` table. **(PENDING - FUNCTIONALITY)**

*   **5.2. The "Check Code" Button**
    *   [ ] Create a "Submit Challenge" action. **(PENDING - FUNCTIONALITY)**
    *   [ ] It sends the current Sandpack code + Lesson Criteria to Gemini. **(PENDING - FUNCTIONALITY)**
    *   [ ] Gemini returns a boolean `passed` and a feedback message. **(PENDING - FUNCTIONALITY)**
    *   [ ] If `passed === true`:
        *   [X] Update Database (mark lesson complete). (Logic for marking complete exists, needs integration here).
        *   [ ] Trigger "Confetti" UI. **(PENDING - FUNCTIONALITY/UI)**
        *   [ ] Unlock the next node in the Skill Tree. **(PENDING - FUNCTIONALITY)**

---

### ⚫ Phase 6: Final Polish & Deploy - **NOT STARTED**

**Goal:** Production readiness.

*   **6.1. Auth Protection**
    *   [ ] Add Supabase Middleware to protect `/dashboard` and `/project/*` routes. **(PENDING - FUNCTIONALITY)**
*   **6.2. Deployment**
    *   [ ] Push to GitHub. (Not started).
    *   [ ] Import project into Vercel. (Not started).
    *   [ ] Add Environment Variables (`DATABASE_URL`, `GOOGLE_API_KEY`, etc.) in Vercel. (Not started).
    *   [ ] Deploy. (Not started).
*   **6.3. Verification**
    *   [ ] Test the "Curriculum Generation" with a complex prompt ("Teach me Rust via Game Dev"). (Ongoing issue with model selection/availability, currently using `gemini-2.0-flash`).
    *   [ ] Verify the "Context Memory" remembers code written 5 messages ago. (Not started).