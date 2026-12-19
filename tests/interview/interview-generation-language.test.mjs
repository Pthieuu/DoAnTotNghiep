import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load, cvSchema, plain } from '../helpers/weakness-practice-fixtures.mjs';

const ja = 'CodeGymでの開発で苦労した点を教えてください。';
const vi = 'Bạn gặp khó khăn gì khi phát triển dự án tại CodeGym, như phần 自己PR đã nêu?';

async function generate(interviewLanguage, text, translation) {
  let calls = 0;
  const api = load('src/features/interview/lib/interview-generation.ts', {
    'server-only': {}, '../../../shared/ai/ai-config': { getAiConfig: () => ({ provider: 'gemini', geminiModel: 'test', geminiApiKey: 'test' }) },
  }, { fetch: async () => { calls++; return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({
    questions: [{ text, translation, focus: 'behavioral', cvEvidence: null }] }) }] } }] }); } });
  const run = api.generateInterviewQuestions({ cv: cvSchema.emptyCv, role: 'Engineer', company: null, jobDescription: null, level: 'N3', count: 1, interviewLanguage });
  return { run, calls: () => calls };
}

test('questions always come back in the interview language, even when the model swaps the fields', async () => {
  for (const [language, question, translation] of [['vi', vi, ja], ['ja', ja, vi]]) {
    for (const fields of [[question, translation], [translation, question]]) {
      const [result] = plain(await (await generate(language, ...fields)).run);
      assert.equal(result.text, question);
      assert.equal(result.translation, translation);
    }
  }
});

test('retries and then rejects when neither field uses the interview language', async () => {
  for (const [language, wrong] of [['vi', ja], ['ja', vi]]) {
    const { run, calls } = await generate(language, wrong, wrong);
    await assert.rejects(run, /Câu hỏi phải viết bằng/);
    assert.equal(calls(), 2);
  }
});
