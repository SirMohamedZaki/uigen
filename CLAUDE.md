# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup        # First-time setup: install deps + Prisma generate + migrations
npm run dev          # Dev server with Turbopack
npm run dev:daemon   # Dev server in background (logs to logs.txt)
npm run build        # Production build
npm run lint         # ESLint check
npm run test         # Run Vitest tests
npm run db:reset     # Reset SQLite database
```

Environment: Requires `ANTHROPIC_API_KEY` in `.env`. Without it, the app falls back to a mock provider.

## Architecture

UIGen is an AI-powered React component generator with live preview. Users describe components in chat, Claude generates them, and they render live in an iframe.

### Three-Panel Layout

```
┌─────────────────┬──────────────────────────────────┐
│  Chat (35%)     │  Preview (iframe) OR Code Editor  │
│  - Messages     │  ┌──────────────┬──────────────┐  │
│  - Input        │  │ File Tree    │ Monaco Editor│  │
│                 │  └──────────────┴──────────────┘  │
└─────────────────┴──────────────────────────────────┘
```

### Data Flow

1. User sends a message → `useChat()` hook → `POST /api/chat`
2. Claude responds with tool calls (`str_replace_editor`, `file_manager`)
3. Tools update the `VirtualFileSystem` (in-memory, never touches disk)
4. `FileSystemContext` propagates changes to `CodeEditor` and `PreviewFrame`
5. `PreviewFrame` runs JSX through Babel, builds an import map using esm.sh CDN, and renders in a sandboxed iframe
6. If authenticated, the project (messages + VFS state as JSON) is saved to SQLite via Prisma

### Key Modules

| Module | Path | Purpose |
|--------|------|---------|
| Chat API | `src/app/api/chat/route.ts` | Streaming endpoint; invokes Claude with tools |
| AI Tools | `src/lib/tools/` | `str_replace_editor` and `file_manager` tool definitions |
| Virtual FS | `src/lib/file-system.ts` | In-memory file system, serialized as JSON for DB storage |
| JSX Transformer | `src/lib/transform/jsx-transformer.ts` | Babel + esm.sh import mapping for preview |
| AI Provider | `src/lib/provider.ts` | Wraps `@ai-sdk/anthropic`; returns mock if no API key |
| FileSystemContext | `src/lib/contexts/file-system-context.tsx` | Global state for the virtual FS |
| ChatContext | `src/lib/contexts/chat-context.tsx` | Wraps Vercel AI SDK `useChat` |
| System Prompt | `src/lib/prompts/` | Claude's instructions for component generation |
| Auth | `src/lib/auth.ts` | JWT sessions via `jose`; passwords via `bcrypt` |
| Main UI | `src/app/main-content.tsx` | Assembles the 3-panel `ResizablePanelGroup` |
| Project Page | `src/app/[projectId]/page.tsx` | Loads a project and hydrates the VFS |

### Database (SQLite + Prisma)

Two models: `User` (email/password) and `Project` (name, messages JSON, data JSON, user FK). The `data` field stores the entire serialized `VirtualFileSystem`.

### Auth & Routing

- `src/middleware.ts` protects `/api/projects` and `/api/filesystem` routes with JWT auth
- Anonymous users can still use the app; work is tracked in localStorage via `anon-work-tracker.ts`
- Auth server actions live in `src/actions/`

### Tech Stack

- **Framework**: Next.js 15 App Router, React 19, TypeScript 5
- **AI**: Claude via `@ai-sdk/anthropic` + Vercel AI SDK (streaming + tool calling)
- **Editor**: Monaco (`@monaco-editor/react`)
- **Styling**: Tailwind CSS v4 + shadcn/ui (Radix primitives, Lucide icons)
- **DB**: SQLite + Prisma 6
- **Testing**: Vitest + React Testing Library (jsdom)
- **JSX compilation**: `@babel/standalone` (client-side)

### Tests

Tests are co-located in `__tests__` folders alongside source files, covering chat components, editor components, contexts (`FileSystemContext`, `ChatContext`), and utilities (`VirtualFileSystem`, `JSXTransformer`).
