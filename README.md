# Library Intelligence Report

An AI-powered open-source library research tool built with [Tavily](https://tavily.com). Enter a package name and get a structured intelligence report streamed in real time — covering overview & maturity, security, maintenance health, alternatives, community sentiment, and licensing & compliance.

## Demo

[![Library Intelligence Report Demo](https://img.youtube.com/vi/BpYUSjbdpUI/maxresdefault.jpg)](https://www.youtube.com/watch?v=BpYUSjbdpUI)

## Getting Started

### 1. Clone and configure environment

```bash
cp .env.sample .env
```

Open `.env` and set your Tavily API key:

```
TAVILY_API_KEY=tvly-your-key-here
```

### 2. Start the backend

```bash
uv sync
uv run backend/app.py
```

If you don't have uv, you can install it with:

```bash
curl -fsSL https://astral.sh/uv/install.sh | bash
```

The API server starts at **<http://localhost:8000>**.

### 3. Start the frontend

In a separate terminal:

```bash
cd ui
bun install
bun run dev
```

The UI opens at **<http://localhost:5173>**.

## Usage

1. Open **<http://localhost:5173>** in your browser.
2. Enter a package name (and optional ecosystem like npm, PyPI, crates.io).
3. Results stream in across five research categories:
   - **Overview & Maturity** — description, maintainers, stars/downloads, release cadence, license, funding
   - **Security & Vulnerabilities** — CVEs, advisories, supply chain risks, dependency analysis
   - **Maintenance & Health** — commit activity, issue response time, bus factor, deprecation signals
   - **Alternatives & Comparison** — competing libraries, benchmarks, feature gaps
   - **Community & Adoption** — developer sentiment, migration stories, complaints, notable users
   - **Licensing & Compliance** — license type, dual-licensing, commercial use, SBOM, CLA, enterprise support

## Example Queries

- `zod` (npm) — popular, well-maintained TypeScript schema validation
- `LangChain` (PyPI) — fast-moving AI framework with many open issues
- `left-pad` (npm) — infamous supply-chain incident
- `tokio` (crates.io) — Rust async runtime

## Project Structure

```
├── .env.sample                  # Environment variable template
├── requirements.txt             # Python dependencies
├── backend/
│   ├── app.py                   # FastAPI entry point
│   ├── models.py                # Pydantic request/response models
│   ├── research_tasks.py        # Research category configurations
│   └── streaming/
│       ├── event_handler.py     # Processes Tavily stream events
│       ├── stream_orchestrator.py  # Parallel research orchestration
│       └── tavily_stream.py     # Tavily API streaming client
└── ui/
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    └── src/
        ├── main.tsx             # React entry point
        ├── App.tsx              # Main application component
        ├── types.ts             # TypeScript type definitions
        └── components/
            ├── Header.tsx
            ├── SearchForm.tsx
            ├── ProgressTracker.tsx
            ├── ResultsDashboard.tsx
            ├── CategoryCard.tsx
            ├── Overview.tsx
            ├── Security.tsx
            ├── Maintenance.tsx
            ├── Alternatives.tsx
            ├── Community.tsx
            └── SourcesList.tsx
```

## Environment Variables

| Variable         | Required | Description                                                                 |
| ---------------- | -------- | --------------------------------------------------------------------------- |
| `TAVILY_API_KEY` | Yes      | Your Tavily API key. Can also be passed via the `Authorization` header.     |

## API

### `POST /api/research/stream`

Streams library research results as Server-Sent Events (SSE).

**Request body:**

```json
{
  "package_name": "zod",
  "ecosystem": "npm"
}
```

**Response:** `text/event-stream` with real-time research updates per category.
