# ConstructIQ AgentOps

![ConstructIQ Header](./public/constructiq_header.png)

ConstructIQ AgentOps is a production-ready demo of an AI-powered construction operations platform. It converts unstructured field data into structured reports, procurement requests, QA/QC issues, rental recommendations, client communications, document answers, and human-reviewed actions.

![ConstructIQ Demonstration](./public/constructiq_demo.webp)

## 🚧 Problem Statement

The construction industry struggles with fragmented communication and unstructured data. Field operations generate massive amounts of daily logs, material requests, and safety reports, mostly through unstructured channels like WhatsApp, voice notes, and messy spreadsheets. This leads to:
- **Delayed Reporting**: Information takes hours or days to become actionable.
- **Lost Procurement Data**: Critical material requests get buried in chat threads.
- **Safety Risks**: QA/QC issues are not flagged or routed to the right people in time.
- **Inefficient Equipment Use**: Idle equipment across different sites costs thousands of dollars daily due to a lack of cross-site visibility.

## 💡 The Solution: ConstructIQ AgentOps

ConstructIQ acts as a central nervous system for construction sites, utilizing specialized AI Agents to process, structure, and route field data in real-time. By connecting natural language inputs to structured database operations, ConstructIQ enables:
- **Automated Site Reporting**: Instantly convert raw field notes into structured daily reports.
- **Intelligent Procurement**: Parse material requests and trigger purchase orders automatically.
- **Proactive QA/QC**: Detect and route safety issues immediately.
- **Optimized Equipment Allocation**: Use AI to recommend equipment sharing across active sites based on real-time needs.
- **Ground Truth Verification (RAG)**: Ask questions against complex architectural documents and safety manuals and get grounded answers instantly.
- **Human-in-the-loop**: Maintain safety and compliance with a centralized approval center for AI-generated actions.

---

## 🛠 Stack

- Next.js App Router, TypeScript, Tailwind CSS, shadcn-style UI primitives, Lucide React, Recharts, React Hook Form, Zod
- Next.js Route Handlers and Server Actions
- Supabase Postgres, Auth, Storage, Realtime, Row Level Security, pgvector
- Vercel AI SDK with OpenAI, Google Gemini, and Groq provider routing
- Vitest for core agent verification

## 🧠 AI Provider Routing

The provider abstraction lives in [lib/ai/provider.ts](./lib/ai/provider.ts) and the routing policy lives in [lib/ai/model-router.ts](./lib/ai/model-router.ts).

Default routing:

- Site report generation: Gemini
- Material request parsing: Groq
- Client update generation: Groq
- QA/QC issue analysis: Gemini
- Document RAG assistant: Gemini
- Realtime chat assistant: Groq
- Fallback: OpenAI, then Gemini

When no provider key is present, every workflow returns deterministic mock output that is still validated by Zod. This keeps the demo fully usable in local and review environments.

## ⚙️ Environment Setup

Copy `.env.example` to `.env.local` and fill values as needed.

```bash
OPENAI_API_KEY=
GOOGLE_GENERATIVE_AI_API_KEY=
GROQ_API_KEY=
DEFAULT_AI_PROVIDER=groq
FAST_AI_PROVIDER=groq
VISION_AI_PROVIDER=gemini
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

## 🗄️ Supabase

Run [supabase/schema.sql](./supabase/schema.sql) in the Supabase SQL editor. It creates:

- Multi-tenant tables for projects, reports, material requests, QA/QC issues, equipment, document chunks, AI actions, and audit logs
- RLS policies that isolate rows by `profiles.tenant_id`
- `document_chunks.embedding vector(1536)` and `match_document_chunks`
- Storage bucket policies for tenant-scoped project documents
- Realtime publication for AI actions and operational records

Optional seed data is in [supabase/seed.sql](./supabase/seed.sql).

## 🚀 Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## ✅ Verification

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## 🧩 Workflow Modules

- AI Site Reporting Assistant
- Material Request Automation
- QA/QC Issue Detection Workflow
- Equipment Rental Management
- AI Client Communication
- RAG Document Assistant
- Human-in-the-Loop Approval Center

Each workflow is independently callable from [lib/agents](./lib/agents) and via `POST /api/agents/[workflow]`.
