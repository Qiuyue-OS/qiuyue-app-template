import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import app from '../index.ts';
import type { AppContext, AppDeclarativeViewData, AppTool } from '@qiuyue-os/app-sdk';

function createMockContext(settings: Record<string, unknown> = {}) {
  const store = new Map<string, unknown>();
  const tools = new Map<string, AppTool>();
  const manageHandlers = new Map<string, (args: Record<string, unknown>) => unknown>();
  const startHooks: Array<() => void | Promise<void>> = [];

  const ctx: AppContext = {
    appId: app.id,
    instanceId: app.id,
    settings,
    permissions: { allow: '*', deny: [] },
    directory: process.cwd(),
    dataDirectory: process.cwd(),
    timeZone: 'UTC',
    uiLanguage: 'en',
    signal: new AbortController().signal,
    credential: () => undefined,
    log: () => {},
    storage: {
      get: <T>(key: string, fallback?: T) => (store.has(key) ? (store.get(key) as T) : fallback),
      set: (key, value) => {
        store.set(key, value);
      },
    },
    http: {
      fetch: async () => { throw new Error('network disabled'); },
      fetchImage: async () => { throw new Error('network disabled'); },
    },
    history: {
      event: () => undefined,
      messageById: () => undefined,
      hasSentMessage: () => false,
      latestConversationMessage: () => undefined,
      lastSuccessfulAction: () => undefined,
      actions: () => [],
      subscribeActions: () => () => {},
      legacySetting: () => undefined,
    },
    recordAction: async () => { throw new Error('unused'); },
    tool: tool => { tools.set(tool.name, tool); },
    catalog: () => {},
    activity: () => {},
    promptNote: () => {},
    publish: () => {},
    observe: () => {},
    images: () => {},
    media: () => {},
    display: () => {},
    recordFormatter: () => {},
    encodeMedia: () => {},
    resolveMedia: () => {},
    manage: ((command: string | ((cmd: string, args: Record<string, unknown>) => unknown), handler?: (args: Record<string, unknown>) => unknown) => {
      if (typeof command === 'string' && handler) manageHandlers.set(command, handler);
    }) as AppContext['manage'],
    onStart: work => { startHooks.push(work); },
    every: () => {},
    background: () => {},
    onDispose: () => {},
  };

  return { ctx, tools, manageHandlers, startHooks };
}

test('app.json matches exported AppDefinition metadata', () => {
  const manifest = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'));
  assert.equal(manifest.id, app.id);
  assert.equal(manifest.apiVersion, 3);
  assert.equal(manifest.category, app.category);
});

test('save_example_note persists notes and exposes them via list_example_notes and declarative view', async () => {
  const { ctx, tools, manageHandlers } = createMockContext({ maxNotes: 2 });
  await app.setup(ctx);

  const save = tools.get('save_example_note');
  const list = tools.get('list_example_notes');
  if (!save || !list) throw new Error('expected tools to be registered');

  await save.execute({ title: 'First', body: 'Hello Qiuyue OS' }, {} as never);
  await save.execute({ title: 'Second', body: 'App SDK v3 works' }, {} as never);
  await save.execute({ title: 'Third', body: 'Caps at maxNotes' }, {} as never);

  const listed = (await list.execute({ limit: 10 }, {} as never)) as { total: number; notes: Array<{ title: string }> };
  assert.equal(listed.total, 2);
  assert.deepEqual(listed.notes.map(n => n.title), ['Third', 'Second']);

  const viewHandler = manageHandlers.get('view');
  if (!viewHandler) throw new Error('expected view handler to be registered');
  const view = viewHandler({}) as AppDeclarativeViewData;
  assert.equal(view.total, 2);
  assert.equal(view.items[0]?.title, 'Third');
});
