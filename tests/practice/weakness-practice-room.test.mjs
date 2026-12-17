import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as jsxRuntime from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';
import { load, plain, practice, rubric, sourceId, userId, sourceSession, answers, questions, sessionQuery } from '../helpers/weakness-practice-fixtures.mjs';

const opening = load("src/features/interview/lib/interview-opening.ts");
const practiceMetadata = { sourceSessionId: sourceId, selectedCriteria: ['C01', 'C02'] };

test('practice goals render selected criterion names and a link to the source summary', () => {
  const { default: Goals } = load('src/features/practice/components/weakness-practice-goals.tsx', {
    'react/jsx-runtime': jsxRuntime, 'next/link': { __esModule: true, default: props => jsxRuntime.jsx('a', props) }, '@/features/interview/lib/interview-rubric': rubric,
  });
  const html = renderToStaticMarkup(jsxRuntime.jsx(Goals, { practice: practiceMetadata }));
  assert.match(html, /Weakness Practice Goals/);
  assert.ok(html.includes(rubric.CRITERIA[0].name));
  assert.ok(html.includes(rubric.CRITERIA[1].name));
  assert.ok(!html.includes(rubric.CRITERIA[4].name));
  assert.ok(html.includes(`/summary?sessionId=${sourceId}`));
  assert.match(html, /all 5 standard rubric criteria/);
});

test('room client renders goals only for practice sessions and retains the interview controls', () => {
  const Link = { __esModule: true, default: props => jsxRuntime.jsx('a', props) };
  const { default: Goals } = load('src/features/practice/components/weakness-practice-goals.tsx', {
    'react/jsx-runtime': jsxRuntime, 'next/link': Link, '@/features/interview/lib/interview-rubric': rubric,
  });
  const { default: Room } = load('src/features/interview/components/interview-room-client.tsx', {
    react: React, 'react/jsx-runtime': jsxRuntime, 'next/link': Link,
    'next/navigation': { useRouter: () => ({ refresh() {}, push() {} }) },
    '@/shared/ui/icon': { __esModule: true, default: () => null },
    '@/features/interview/components/vrm-avatar': { __esModule: true, default: () => null },
    '@/features/interview/components/rubric-details': { __esModule: true, default: () => null },
    '@/features/practice/components/weakness-practice-goals': { __esModule: true, default: Goals },
    '@/features/interview/hooks/useGeminiLiveInterview': { useGeminiLiveInterview: () => ({
      state: 'idle', candidateTranscript: '', interviewerTranscript: '', clarifying: false,
    }) },
  });
  for (const targeted of [true, false]) {
    const html = renderToStaticMarkup(jsxRuntime.jsx(Room, { session: {
      id: 'practice-id', title: 'Engineer', company: null, level: 'N3', interviewType: 'mixed', interviewLanguage: 'ja',
      total: 4, currentQuestion: questions()[0], turns: [], completed: false, introduction: 'Saved introduction',
      practice: targeted ? practiceMetadata : null,
    } }));
    assert.equal(html.includes('Weakness Practice Goals'), targeted);
    assert.ok(html.includes('自己紹介ありがとうございます'));
    assert.ok(html.includes('Saved introduction'));
    assert.ok(html.includes('Not graded'));
    for (const control of ['Pause', 'Exit', 'Ask Clarification', 'Submit Answer']) assert.ok(html.includes(control));
  }
});

test('room page passes practice metadata, turns and current question to the client without exposing snapshots', async () => {
  for (const isPractice of [true, false]) {
    const session = sourceSession({ id: 'practice-id', status: 'in_progress', questions: questions(),
      source_session_id: isPractice ? sourceId : null, selected_criteria: isPractice ? ['C02', 'C01'] : [],
      practice_context: { private: true },
    });
    const filters = [];
    const { default: Page } = load('src/app/interview-room/page.tsx', {
      'react/jsx-runtime': jsxRuntime,
      'next/navigation': { redirect: () => { throw new Error('unexpected redirect'); } },
      '@/features/auth/lib/auth': { getUser: async () => ({ id: userId }) },
      '@/shared/layout/dashboard-shell': { default: () => null }, '../../features/interview/components/interview-room-client': { default: () => null },
      '@/features/practice/lib/weakness-practice': practice,
      '@/features/interview/lib/interview-session-query': sessionQuery,
      '@/features/interview/lib/interview-opening': opening,
      '@/features/interview/lib/interview-rubric': { isFailedGradingRubric: () => false },
      '@/shared/supabase/server': { createClient: async () => ({ from: table => {
        const builder = {
          select: () => builder, eq: (key, value) => { filters.push([table, key, value]); return builder; },
          maybeSingle: async () => ({ data: session, error: null }),
          order: async () => ({ data: [{ question_index: 0, answer: 'Saved', rubric_json: null }], error: null }),
        };
        return builder;
      } }) },
    });
    const element = await Page({ searchParams: Promise.resolve({ sessionId: session.id }) });
    const room = element.props.children.props.session;
    assert.deepEqual(plain(room.practice), isPractice ? practiceMetadata : null);
    assert.equal(room.turns.length, 1);
    assert.equal(room.currentQuestion.text, questions()[1].text);
    assert.equal(room.practice_context, undefined);
    assert.ok(filters.some(([table, key, value]) => table === 'interview_sessions' && key === 'user_id' && value === userId));
  }
});

function answerFixture(isPractice, options = {}) {
  const state = { rows: [], evaluated: [], failures: options.failures ?? 0 };
  const session = sourceSession({ id: 'practice-id', status: 'in_progress', self_introduction: 'Saved intro', question_count: 4, questions: questions(),
    source_session_id: isPractice ? sourceId : null, selected_criteria: isPractice ? ['C01', 'C02'] : [], ...options.session,
  });
  const evaluatedRubric = { ...answers()[0].rubric, assessedCount: 5, provisional: false, totalScore: 75 };
  const api = load('src/app/api/interviews/[id]/answers/route.ts', {
    '@/shared/supabase/server': { createClient: async () => ({
      auth: { getUser: async () => ({ data: { user: { id: userId } } }) },
      from: table => {
        let update;
        const builder = {
          select: () => builder, eq: () => builder,
          update: value => { update = value; return builder; },
          maybeSingle: async () => {
            if (update) Object.assign(session, update);
            return { data: session, error: null };
          },
          order: async () => ({ data: state.rows, error: null }),
          insert: async value => {
            assert.equal(table, 'interview_answers');
            state.rows.push(plain(value));
            return { error: null };
          },
        };
        return builder;
      },
    }) },
    '@/features/auth/lib/auth-http': { checkRequest: () => null, json: (body, status = 200) => Response.json(body, { status }) },
    '@/features/practice/lib/weakness-practice': practice,
    '@/features/interview/lib/interview-session-query': sessionQuery,
      '@/features/interview/lib/interview-opening': opening,
    '@/shared/ai/gemini-retry': { GeminiUnavailableError: class extends Error {} },
    '@/features/interview/lib/interview-evaluation': { evaluateAnswer: async input => {
      state.evaluated.push(plain(input));
      if (state.failures-- > 0) throw new Error('Temporary AI failure');
      return { score: 7.5, rubric: evaluatedRubric, feedback: 'Feedback', suggestion: 'Practice' };
    } },
  }, { console: { error() {} } });
  return { state, session, submit: (questionIndex, answer = 'Câu trả lời thực tế.') => api.POST(
    new Request('http://localhost/api/interviews/practice-id/answers', {
      method: 'POST', body: JSON.stringify({ questionIndex, answer, selectedCriteria: ['C05'] }),
    }), { params: Promise.resolve({ id: session.id }) },
  ) };
}

test('practice and ordinary sessions complete all four answers using identical full-rubric evaluation inputs', async () => {
  const normal = answerFixture(false);
  const targeted = answerFixture(true);
  for (let index = 0; index < 4; index++) {
    for (const instance of [normal, targeted]) {
      const response = await instance.submit(index);
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(body.completed, index === 3);
      assert.deepEqual(body.practice, instance === targeted ? practiceMetadata : undefined);
    }
  }
  assert.deepEqual(targeted.state.evaluated, normal.state.evaluated);
  assert.equal(targeted.session.status, 'completed');
  assert.equal(normal.session.status, 'completed');
  for (const row of targeted.state.rows) {
    assert.equal(row.rubric_json.criteria.length, 5);
    assert.equal(row.score, 7.5);
    assert.equal(row.rubric_json.totalScore, 75);
  }
  const replay = await targeted.submit(3);
  assert.equal((await replay.json()).completed, true);
  assert.equal(targeted.state.evaluated.length, 4);
});

test('failed practice submissions can be retried and skipped answers use the same evaluation flow', async () => {
  const instance = answerFixture(true, { failures: 1 });
  assert.equal((await instance.submit(0)).status, 500);
  assert.equal(instance.state.rows.length, 0);
  assert.equal((await instance.submit(0)).status, 200);
  assert.equal((await instance.submit(1, 'Ứng viên bỏ qua câu hỏi này.')).status, 200);
  assert.equal(instance.state.rows[1].answer, 'Ứng viên bỏ qua câu hỏi này.');
  assert.equal(instance.state.rows[1].rubric_json.criteria.length, 5);
});

test('invalid practice metadata blocks grading while an ordinary session needs no practice metadata', async () => {
  const invalid = answerFixture(true, { session: { selected_criteria: ['C99'] } });
  assert.equal((await invalid.submit(0)).status, 409);
  assert.equal(invalid.state.evaluated.length, 0);
  const normal = answerFixture(false);
  assert.equal((await normal.submit(0)).status, 200);
});

test('first scored answer is blocked until introduction is saved, with no evaluator call', async () => {
  const instance = answerFixture(false, { session: { self_introduction: null } });
  assert.equal((await instance.submit(0)).status, 409);
  assert.equal(instance.state.evaluated.length, 0);
  assert.equal(instance.state.rows.length, 0);
});
