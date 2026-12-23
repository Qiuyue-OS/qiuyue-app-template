# Qiuyue OS 应用开发模板

[English](README.md) | 简体中文

基于 **App SDK v3**（`@qiuyue-os/app-sdk`）构建独立第三方 **Qiuyue OS** 应用的最小启动模板。

## 特性

- 根目录直出 `app.json` + `index.ts` + `package.json`，天然支持 `apps install git+https://...` 一键源码安装
- `@qiuyue-os/app-sdk` 置于 `dependencies`（零传递依赖）
- 内置只读与写入工具、隔离存储 `ctx.storage`、最小权限声明 `permissions` 以及只读声明式 WebUI 视图 `views`
- 自带 Node 原生 `node:test` 单测、`esbuild` 产物打包脚本（`dist/`）及 GitHub Actions CI

## 快速定制

1. 修改 `app.json` 与 `index.ts` 中的 `id`、`name`、`description`、`category`、`traits` 与 `configSchema`。
2. 修改 `package.json` 中的包名与元数据。
3. 在 `setup(ctx)` 中编写你自己的工具、跨应用能力或平台接入逻辑。

## 本地开发

```bash
npm install
npm run check
npm test
npm run build
```

## 安装到 Qiuyue OS

支持从 Git 仓库直接安装：

```bash
npm start -- apps install git+https://github.com/<you>/<your-app>.git
```

或从本地目录 / 构建后的 `dist/` 目录安装：

```bash
npm start -- apps install /path/to/your-app
# 或使用打包产物：
npm start -- apps install /path/to/your-app/dist
```

安装后在 `config.json` 或 WebUI「**应用与账号 → + 添加实例**」中启用即可。
