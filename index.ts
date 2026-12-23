import {
  ActionNotDispatchedError,
  defineApp,
  type AppContext,
  type AppDeclarativeViewData,
} from '@qiuyue-os/app-sdk';

export interface NoteEntry {
  id: string;
  title: string;
  body: string;
  createdAt: number;
}

const STORAGE_KEY = 'notes';

function readNotes(ctx: AppContext): NoteEntry[] {
  const saved = ctx.storage.get<unknown>(STORAGE_KEY, []);
  return Array.isArray(saved) ? (saved as NoteEntry[]) : [];
}

export default defineApp({
  id: 'example-notes',
  apiVersion: 3,
  name: 'Example Notes',
  version: '0.1.0',
  description: 'Minimal Qiuyue OS App SDK v3 starter demonstrating tools, isolated storage, least-privilege permissions, and a read-only declarative WebUI view.',
  category: 'utility',
  contextVersion: '1',
  defaultEnabled: false,
  traits: {
    multiInstance: false,
    reload: 'hot',
    essential: false,
  },
  permissions: {
    network: [],
    history: 'none',
  },
  setup(ctx: AppContext) {
    const maxNotes = typeof ctx.settings.maxNotes === 'number' && Number.isInteger(ctx.settings.maxNotes) && ctx.settings.maxNotes > 0
      ? ctx.settings.maxNotes
      : 50;

    ctx.tool({
      name: 'list_example_notes',
      description: 'List saved notes stored in this App instance.',
      readOnly: true,
      review: true,
      parameters: {
        type: 'object',
        additionalProperties: false,
        properties: {
          limit: { type: 'integer', minimum: 1, maximum: 100, description: 'Maximum number of notes to return.' },
        },
      },
      execute(args: { limit?: number }) {
        const limit = typeof args?.limit === 'number' ? Math.max(1, Math.min(100, Math.floor(args.limit))) : 20;
        const notes = readNotes(ctx);
        return { total: notes.length, notes: notes.slice(0, limit) };
      },
    });

    ctx.tool({
      name: 'save_example_note',
      description: 'Save a short note into isolated App storage.',
      readOnly: false,
      parameters: {
        type: 'object',
        additionalProperties: false,
        properties: {
          title: { type: 'string', minLength: 1, maxLength: 120, description: 'Short note title.' },
          body: { type: 'string', minLength: 1, maxLength: 2000, description: 'Note content.' },
        },
        required: ['title', 'body'],
      },
      execute(args: { title?: string; body?: string }) {
        const title = typeof args?.title === 'string' ? args.title.trim() : '';
        const body = typeof args?.body === 'string' ? args.body.trim() : '';
        if (!title || !body) {
          throw new ActionNotDispatchedError('Both title and body must be non-empty strings.');
        }
        const entry: NoteEntry = {
          id: `note-${Date.now().toString(36)}`,
          title,
          body,
          createdAt: Date.now(),
        };
        const next = [entry, ...readNotes(ctx)].slice(0, maxNotes);
        ctx.storage.set(STORAGE_KEY, next);
        return { saved: entry, total: next.length };
      },
    });

    ctx.manage?.('view', (): AppDeclarativeViewData => {
      const notes = readNotes(ctx);
      return {
        total: notes.length,
        items: notes.map(note => ({
          id: note.id,
          title: note.title,
          subtitle: note.body.slice(0, 120),
          createdAt: note.createdAt,
        })),
      };
    }, { readOnly: true });

    ctx.onStart(() => {
      ctx.log('info', `example-notes started (maxNotes=${maxNotes})`);
    });

    ctx.onDispose(() => {
      ctx.log('info', 'example-notes stopped');
    });
  },
});
