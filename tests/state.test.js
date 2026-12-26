import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STORAGE_KEY,
  PILLARS,
  createDefaultState,
  loadState,
  saveState,
  resetState,
  scoreDiagnostic,
  recordActivity,
  pinQuest,
  completeQuest,
  getLevelInfo
} from '../src/state.js';

function makeMemStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

test('loadState recovers cleanly from corrupted or partial JSON', () => {
  const bad = makeMemStorage({ [STORAGE_KEY]: '{not-valid-json' });
  const s1 = loadState(bad);
  assert.equal(s1.xp, 0);
  assert.deepEqual(s1.completedLessons, []);

  const partial = makeMemStorage({ [STORAGE_KEY]: JSON.stringify({ xp: 50 }) });
  const s2 = loadState(partial);
  assert.equal(s2.xp, 50);
  assert.deepEqual(s2.completedLessons, []);
  assert.equal(s2.aiSettings.provider, 'gemini');
  assert.equal(PILLARS.length, 4);
});

test('saveState and resetState round-trip and clear storage safely', () => {
  const mem = makeMemStorage();
  const s = { ...createDefaultState(), xp: 75, streak: 3 };
  saveState(s, mem);
  assert.equal(loadState(mem).xp, 75);
  const wiped = resetState(mem);
  assert.equal(wiped.xp, 0);
  assert.equal(loadState(mem).xp, 0);
});

test('scoreDiagnostic computes 0-100 pillar scores and identifies lowest pillar as primaryLeak', () => {
  const res = scoreDiagnostic({
    rhythm_1: 1, rhythm_2: 1,
    peak_end_1: 4, peak_end_2: 3,
    moments_1: 3, moments_2: 3,
    reciprocity_1: 2, reciprocity_2: 4
  });
  assert.equal(res.scores.rhythm, 25);
  assert.equal(res.scores.peak_end, 88);
  assert.equal(res.primaryLeak, 'rhythm');
  assert.equal(res.recommendedCourseId, 'rhythm');
});

test('recordActivity increments streak once per day, resets after gap, and prevents duplicate lesson XP', () => {
  const state = createDefaultState();
  const r1 = recordActivity(state, { type: 'lesson', id: 'rhythm-1', xp: 25, todayStr: '2026-12-26' });
  assert.equal(r1.xpAwarded, 25);
  assert.equal(r1.state.streak, 1);
  assert.equal(r1.streakChanged, true);

  const r2 = recordActivity(r1.state, { type: 'lesson', id: 'rhythm-1', xp: 25, todayStr: '2026-12-26' });
  assert.equal(r2.xpAwarded, 0);
  assert.equal(r2.state.xp, 25);
  assert.equal(r2.state.streak, 1);
  assert.equal(r2.streakChanged, false);

  const r3 = recordActivity(r2.state, { type: 'lesson', id: 'rhythm-2', xp: 25, todayStr: '2026-12-27' });
  assert.equal(r3.state.streak, 2);
  assert.equal(r3.streakChanged, true);

  const r4 = recordActivity(r3.state, { type: 'sim', id: 'sim-fizzle', xp: 30, todayStr: '2026-12-30' });
  assert.equal(r4.state.streak, 1);
  assert.equal(r4.state.xp, 80);
});

test('pinQuest and completeQuest log reflection and award quest XP once', () => {
  let s = createDefaultState();
  s = pinQuest(s, { id: 'q1', title: 'End on a high note', pillar: 'peak_end', prompt: 'Wrap up a chat early.' });
  assert.equal(s.activeQuest.id, 'q1');
  s = completeQuest(s, { reflection: 'Felt much lighter!', todayStr: '2026-12-26' });
  assert.equal(s.activeQuest, null);
  assert.equal(s.questLog.length, 1);
  assert.equal(s.questLog[0].reflection, 'Felt much lighter!');
  assert.ok(s.xp >= 20);
  assert.equal(getLevelInfo(s.xp).level, 1);
  assert.ok(getLevelInfo(350).level > 1);
});

test('loadState sanitizes arrays, Infinity, bad dates, invalid diagnostic shapes, and non-string aiSettings', () => {
  const arrStore = makeMemStorage({ [STORAGE_KEY]: JSON.stringify([1, 2, 3]) });
  const fromArr = loadState(arrStore);
  assert.equal(fromArr.xp, 0);
  assert.equal(fromArr[0], undefined);

  const corrupt = makeMemStorage({
    [STORAGE_KEY]: JSON.stringify({
      xp: 1e400,
      streak: -5,
      lastActiveDate: 'not-a-date',
      rapidFireBest: 'oops',
      diagnostic: { primaryLeak: 'bogus', scores: null },
      completedSims: ['bad'],
      questLog: [null, 'bad', { id: 'q1', title: 'Valid', completedAt: '2026-12-26' }],
      savedReviews: [42, { headline: 'Ok', nextMove: 'Wait', savedAt: '2026-12-26' }],
      aiSettings: { provider: 'gemini', model: 123, apiKey: null }
    })
  });
  const s = loadState(corrupt);
  assert.equal(s.xp, 0);
  assert.equal(s.streak, 0);
  assert.equal(s.lastActiveDate, null);
  assert.equal(s.rapidFireBest, 0);
  assert.equal(s.diagnostic, null);
  assert.deepEqual(s.completedSims, {});
  assert.equal(s.questLog.length, 1);
  assert.equal(s.savedReviews.length, 1);
  assert.equal(typeof s.aiSettings.model, 'string');
  assert.equal(s.aiSettings.apiKey, '');

  // Ensure streak is not frozen after recovering from bad lastActiveDate
  const act = recordActivity(s, { type: 'lesson', id: 'rhythm-1', xp: 25, todayStr: '2026-12-26' });
  assert.equal(act.state.streak, 1);
});

test('diagnostic retake and zero-score rapid-fire do not farm XP, and same-day duplicate quest is deduplicated', () => {
  let s = createDefaultState();
  const d1 = recordActivity(s, { type: 'diagnostic', id: 'checkin', xp: 20, todayStr: '2026-12-26' });
  const d2 = recordActivity(d1.state, { type: 'diagnostic', id: 'checkin', xp: 20, todayStr: '2026-12-26' });
  assert.equal(d1.xpAwarded, 20);
  assert.equal(d2.xpAwarded, 0);

  const rf1 = recordActivity(d2.state, { type: 'rapid_fire', id: 'rf', xp: 20, todayStr: '2026-12-26', meta: { score: 0 } });
  const rf2 = recordActivity(rf1.state, { type: 'rapid_fire', id: 'rf', xp: 20, todayStr: '2026-12-26', meta: { score: 0 } });
  assert.equal(rf1.xpAwarded, 20);
  assert.equal(rf2.xpAwarded, 0);

  let qState = pinQuest(rf2.state, { id: 'q1', title: 'Test Quest', pillar: 'rhythm', prompt: 'Do it' });
  qState = completeQuest(qState, { reflection: 'First', todayStr: '2026-12-26' });
  qState = pinQuest(qState, { id: 'q1', title: 'Test Quest', pillar: 'rhythm', prompt: 'Do it' });
  const xpBeforeDup = qState.xp;
  qState = completeQuest(qState, { reflection: 'Updated note', todayStr: '2026-12-26' });
  assert.equal(qState.xp, xpBeforeDup);
  assert.equal(qState.questLog.length, 1);
  assert.equal(qState.questLog[0].reflection, 'Updated note');
});
