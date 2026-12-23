# Qiuyue OS App Template

English | [简体中文](README.zh.md)

Starter template for building standalone **Qiuyue OS** Apps on **App SDK v3** (`@qiuyue-os/app-sdk`).

## Features

- Root `app.json` + `index.ts` + `package.json` layout compatible with direct source installation (`qiuyue apps install git+https://...`)
- `@qiuyue-os/app-sdk` declared in `dependencies` (zero transitive dependencies)
- Example read-only & write tools, isolated `ctx.storage`, least-privilege `permissions`, and a declarative read-only WebUI `view`
- Built-in `node:test` unit tests, `esbuild` production bundle (`dist/`), and GitHub Actions CI

## Customize

1. Update `id`, `name`, `description`, `category`, `traits`, and `configSchema` in `app.json` and `index.ts`.
2. Update `name` and metadata in `package.json`.
3. Implement your tools, capabilities, or platform transport inside `setup(ctx)`.

## Local Development

```bash
npm install
npm run check
npm test
npm run build
```

## Install into Qiuyue OS

Install directly from a Git repository URL:

```bash
npm start -- apps install git+https://github.com/<you>/<your-app>.git
```

Or install from a local checkout or built `dist/` folder:

```bash
npm start -- apps install /path/to/your-app
# or pre-bundled output:
npm start -- apps install /path/to/your-app/dist
```

Then enable it in `config.json` or WebUI **Apps → + Add Instance**.
