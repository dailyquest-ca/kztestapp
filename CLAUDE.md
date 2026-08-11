@AGENTS.md

# kztestapp

A scratch app. Next.js App Router with the Vercel AI SDK (`@ai-sdk/openai`) and Zod. One real route: `app/api/meal-plan/route.ts`.

Treat it as a sandbox — experiments are welcome here that would not be welcome in a production repo. The safety rules still apply.

## Shared doctrine comes from a plugin

`dq-core` and `dq-stack` from [`dailyquest-ca/claude-standards`](https://github.com/dailyquest-ca/claude-standards) are declared in [`.claude/settings.json`](.claude/settings.json). They carry the safety hooks, operating doctrine, and TypeScript/React/testing standards.

Only those two are enabled, not the full `dq-standard` — the web craft and maintenance layers are more than a scratch pad needs. Add them any time by extending `enabledPlugins`.

Destructive database and git operations are blocked by a hook, and `git push` and deploys prompt with an impact summary. That is intended.

## Commands

```bash
npm run dev
npm run build
npm run lint
```

There is no test script. If this app grows past a scratch pad, add Vitest before adding features — see the `testing-standards` skill.

## `.cursor/rules/` is stale

This repo carries 34 rule files copied wholesale from finpath, including `domain/finance-rules.mdc`, `domain/projection-engine.mdc`, and `domain/persistence-sync.mdc`. **This app has no finance code, no projection engine, and no database.** Those rules describe a different application.

They are inert in Claude Code, which does not read `.cursor/`, but Cursor loads them and will apply them here. Deleting the directory is the honest fix — the shared content now lives in the plugin, and nothing left in it is true of this repo.
