import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as jsxRuntime from 'react/jsx-runtime';
import { load, sourceId, userId, questions } from '../helpers/weakness-practice-fixtures.mjs';
import { componentHarness, nodes, content } from '../helpers/component-harness.mjs';

function route(options = {}) {
  const rows = [{ id: sourceId, user_id: userId, status: 'in_progress', ...options.session }];
  const api = load('src/app/api/interviews/[id]/route.ts', {
    '@/features/auth/lib/auth-http': {
      checkRequest: request => request.headers.get('origin') === 'http://localhost' ? null : Response.json({}, { status: 403 }),
      json: (body, status = 200) => Response.json(body, { status }),
    },
    '@/shared/supabase/server': { createClient: async () => ({
      auth: { getUser: async () => ({ data: { user: options.anonymous ? null : { id: userId } }, error: null }) },
      from: table => {
        assert.equal(table, 'interview_sessions');
        const filters = {};
        const builder = {
          delete: () => builder, select: () => builder,
          eq: (key, value) => { filters[key] = value; return builder; },
          maybeSingle: async () => {
            if (options.error) return { data: null, error: { code: 'failed' } };
            const index = rows.findIndex(row => Object.entries(filters).every(([key, value]) => row[key] === value));
            return { data: index < 0 ? null : rows.splice(index, 1)[0], error: null };
          },
        };
        return builder;
      },
    }) },
  }, { console: { error() {} } });
  return { rows, discard: (id = sourceId, origin = 'http://localhost') => api.DELETE(
    new Request(`http://localhost/api/interviews/${id}`, { method: 'DELETE', headers: { origin } }), { params: Promise.resolve({ id }) }) };
}

test('deletes only an unfinished session owned by the user', async () => {
  const owned = route();
  assert.equal((await owned.discard()).status, 200);
  assert.equal(owned.rows.length, 0);
  for (const session of [{ status: 'completed' }, { user_id: 'other-user' }]) {
    const kept = route({ session });
    assert.equal((await kept.discard()).status, 409);
    assert.equal(kept.rows.length, 1);
  }
});

test('rejects invalid, cross-origin, signed-out and failed requests', async () => {
  for (const [instance, args, status] of [[route(), ['bad'], 400], [route(), [sourceId, 'http://other'], 403],
    [route({ anonymous: true }), [], 401], [route({ error: true }), [], 500]]) {
    assert.equal((await instance.discard(...args)).status, status);
    assert.equal(instance.rows.length, 1);
  }
});

function room(fetch, liveState = 'idle') {
  const harness = componentHarness();
  const navigation = [];
  const stub = { __esModule: true, default: () => null };
  const { InterviewRoomTurn } = load('src/features/interview/components/interview-room-client.tsx', {
    react: { ...harness.hooks, useCallback: callback => callback }, 'react/jsx-runtime': jsxRuntime,
    'next/navigation': { useRouter: () => ({ push: url => navigation.push(url) }) }, 'next/link': stub,
    ...Object.fromEntries(['@/shared/ui/icon', '@/features/interview/components/vrm-avatar', '@/features/interview/components/rubric-details', '@/features/practice/components/weakness-practice-goals'].map(name => [name, stub])),
    '@/features/interview/hooks/useGeminiLiveInterview': { useGeminiLiveInterview: () => ({ state: liveState, candidateTranscript: '', interviewerTranscript: '', stop() {}, start: async () => {} }) },
  }, { fetch, setTimeout, clearTimeout });
  harness.mount(InterviewRoomTurn, { session: { id: sourceId, title: 'Engineer', total: 4, currentQuestion: questions()[0], completed: false, turns: [] } });
  const button = () => nodes(harness.tree, node => node.type === 'button' && /Exit Without Saving|Yes, Delete|Deleting session/.test(content(node)))[0];
  const open = () => { nodes(harness.tree, node => typeof node.props?.onExit === 'function')[0].props.onExit(); harness.render(); };
  return { harness, navigation, button, open };
}

test('discard needs a second click, stays open on errors and leaves after success', async () => {
  const calls = [];
  const f = room(async (url, init) => {
    calls.push([url, init.method]);
    return calls.length === 1 ? Response.json({ error: 'Discard failed' }, { status: 500 }) : Response.json({ deleted: true });
  });
  try {
    f.open();
    f.button().props.onClick();
    f.harness.render();
    assert.equal(calls.length, 0);
    assert.match(content(f.harness.tree), /cannot be undone/);
    f.button().props.onClick();
    await f.harness.settle();
    assert.match(content(f.harness.tree), /Discard failed/);
    assert.equal(f.navigation.length, 0);
    f.button().props.onClick();
    await f.harness.settle();
    assert.deepEqual(calls[1], [`/api/interviews/${sourceId}`, 'DELETE']);
    assert.deepEqual(f.navigation, ['/dashboard']);
  } finally { f.harness.unmount(); }
});

test('connecting is not presented as listening', () => {
  for (const state of ['connecting', 'listening']) {
    const f = room(async () => {}, state);
    const status = nodes(f.harness.tree, node => node.props?.aiState !== undefined)[0];
    assert.equal(status.props.aiState, state);
    f.harness.unmount();
  }
});
