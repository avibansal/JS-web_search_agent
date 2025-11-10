# Agent - StateGraph Chat Agent

A small Node.js agent that runs a state-based workflow using LangChain's LangGraph and a Groq-backed chat model. It accepts user input in a REPL, invokes an LLM (`ChatGroq`) and optionally calls an external search tool (`TavilySearch`) via a `ToolNode`. The workflow is persisted with an in-memory checkpointer.

## Quick overview
- Interactive CLI REPL in [index.js](index.js).
- State machine implemented with `StateGraph` and `MessagesAnnotation`.
- LLM: `ChatGroq` (configured in [index.js](index.js)).
- Tool: `TavilySearch` wrapped in a `ToolNode`.
- Checkpointing via `MemorySaver`.

## Key files
- [.env](.env) — API keys (see env section).
- [index.js](index.js) — main program and workflow definition.
- [package.json](package.json) — scripts and dependencies.

## Important symbols (see implementation in index.js)
- [`index.callModel`](index.js) — function that invokes the LLM.
- [`index.shouldContinue`](index.js) — conditional logic to route to tools or end.
- [`MessagesAnnotation`](index.js) — annotation type used by the graph.
- [`StateGraph`](index.js) — workflow builder.
- [`ToolNode`](index.js) — prebuilt node for tool invocation.
- [`TavilySearch`](index.js) — external search tool instance.
- [`ChatGroq`](index.js) — LLM client.
- [`MemorySaver`](index.js) — checkpointer used by the compiled graph.
- [`index.workflow`](index.js) — the configured `StateGraph`.
- [`index.app`](index.js) — compiled graph application.
- [`index.main`](index.js) — CLI main loop.

## How it works (high-level)
1. User types input in the CLI.
2. The app invokes the compiled `StateGraph` (`app`) with the initial messages.
3. The graph runs the `agent` node (`callModel`) which invokes `ChatGroq`.
4. If the LLM response contains tool calls, `shouldContinue` routes execution to the `tools` node (which uses `TavilySearch`) and then back to the `agent`.
5. The session persists in memory using `MemorySaver`.

## Environment
Create a `.env` file (already present) with:
- GROQ_API_KEY — Groq / ChatGroq API key
- TAVILY_API_KEY — Tavily API key

Example (already in your workspace): [.env](.env)

## Run
Install deps and start:
```sh
npm install
npm start