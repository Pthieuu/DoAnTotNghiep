import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load, cvSchema } from '../helpers/weakness-practice-fixtures.mjs';

const cv = { ...cvSchema.emptyCv, summary: '毎日進捗を確認するこ\nとで期限内に 完成させました。', skills: ['React'] };

function generate(cvEvidence, interviewLanguage) {
  const api = load('src/features/interview/lib/interview-generation.ts', {
    'server-only': {}, '../../../shared/ai/ai-config': { getAiConfig: () => ({ provider: 'gemini', geminiModel: 'test', geminiApiKey: 'test' }) },
  }, { fetch: async () => Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({
    questions: [{ text: 'なぜですか？', translation: 'Vì sao?', focus: 'behavioral', cvEvidence }],
  }) }] } }] }) });
  return api.generateInterviewQuestions({ cv, role: 'Engineer', company: null, jobDescription: null, level: 'N3', count: 1, interviewLanguage });
}

for (const language of ['ja', 'vi']) {
  test(`accepts a Japanese CV quote across a PDF line break (${language} interview)`, async () => {
    assert.equal((await generate('進捗を確認することで期限内に完成させました', language)).length, 1);
  });
}

test('still rejects quotes that are not in the CV', async () => {
  for (const quote of ['売上を二倍にしました', 'Tôi hoàn thành đúng hạn', ' \n ']) {
    await assert.rejects(generate(quote, 'ja'), /Dẫn chứng không trùng/);
  }
});
