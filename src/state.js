export const STORAGE_KEY = 'orbit_coach_v1';

export const PILLARS = ['rhythm', 'peak_end', 'moments', 'reciprocity'];

const LEVEL_TIERS = [
  { level: 1, title: 'Grounded', minXp: 0 },
  { level: 2, title: 'Attentive', minXp: 100 },
  { level: 3, title: 'Composed', minXp: 240 },
  { level: 4, title: 'Magnetic', minXp: 420 },
  { level: 5, title: 'Centered', minXp: 650 }
];

export function getTodayStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function dayDiff(prevStr, currStr) {
  if (!prevStr || !currStr) return null;
  const p = new Date(`${prevStr}T00:00:00Z`);
  const c = new Date(`${currStr}T00:00:00Z`);
  if (Number.isNaN(p.getTime()) || Number.isNaN(c.getTime())) return null;
  return Math.round((c.getTime() - p.getTime()) / 86400000);
}

export function createDefaultState() {
  return {
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    diagnostic: null,
    previousDiagnostic: null,
    completedLessons: [],
    completedSims: {},
    rapidFireBest: 0,
    activeQuest: null,
    questLog: [],
    savedReviews: [],
    aiSettings: {
      provider: 'gemini',
      model: 'gemini-2.5-flash',
      apiKey: ''
    }
  };
}

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
    return globalThis.localStorage;
  }
  return null;
}

export function loadState(storage) {
  const defaults = createDefaultState();
  const store = resolveStorage(storage);
  if (!store) return defaults;
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      ...defaults,
      ...parsed,
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : 0,
      streak: typeof parsed.streak === 'number' && parsed.streak >= 0 ? parsed.streak : 0,
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      completedSims: parsed.completedSims && typeof parsed.completedSims === 'object' ? parsed.completedSims : {},
      questLog: Array.isArray(parsed.questLog) ? parsed.questLog : [],
      savedReviews: Array.isArray(parsed.savedReviews) ? parsed.savedReviews : [],
      aiSettings: {
        ...defaults.aiSettings,
        ...(parsed.aiSettings && typeof parsed.aiSettings === 'object' ? parsed.aiSettings : {})
      }
    };
  } catch {
    return defaults;
  }
}

export function saveState(state, storage) {
  const store = resolveStorage(storage);
  if (!store) return;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private-browsing errors gracefully
  }
}

export function resetState(storage) {
  const store = resolveStorage(storage);
  if (store) {
    try {
      store.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return createDefaultState();
}

export function scoreDiagnostic(answers) {
  const totals = { rhythm: 0, peak_end: 0, moments: 0, reciprocity: 0 };
  const counts = { rhythm: 0, peak_end: 0, moments: 0, reciprocity: 0 };

  for (const [key, val] of Object.entries(answers || {})) {
    const pillar = PILLARS.find((p) => key.startsWith(`${p}_`));
    if (!pillar) continue;
    const num = Number(val);
    if (Number.isFinite(num) && num >= 1 && num <= 4) {
      totals[pillar] += num;
      counts[pillar] += 1;
    }
  }

  const scores = {};
  for (const pillar of PILLARS) {
    const maxScore = (counts[pillar] || 1) * 4;
    scores[pillar] = counts[pillar] ? Math.round((totals[pillar] / maxScore) * 100) : 50;
  }

  let primaryLeak = PILLARS[0];
  for (const pillar of PILLARS) {
    if (scores[pillar] < scores[primaryLeak]) {
      primaryLeak = pillar;
    }
  }

  return {
    scores,
    primaryLeak,
    recommendedCourseId: primaryLeak
  };
}

export function recordActivity(state, { type, id, xp = 25, todayStr = getTodayStr(), meta = null }) {
  let next = {
    ...state,
    completedLessons: [...state.completedLessons],
    completedSims: { ...state.completedSims }
  };

  let alreadyDone = false;
  if (type === 'lesson') {
    if (next.completedLessons.includes(id)) {
      alreadyDone = true;
    } else {
      next.completedLessons.push(id);
    }
  } else if (type === 'sim') {
    if (next.completedSims[id]) {
      alreadyDone = true;
    }
    next.completedSims[id] = {
      completedAt: todayStr,
      ...(meta || {})
    };
  } else if (type === 'rapid_fire') {
    const score = meta && typeof meta.score === 'number' ? meta.score : 0;
    if (next.rapidFireBest > 0) alreadyDone = true;
    next.rapidFireBest = Math.max(next.rapidFireBest, score);
  }

  const xpAwarded = alreadyDone ? 0 : xp;
  next.xp += xpAwarded;

  let streakChanged = false;
  const diff = dayDiff(next.lastActiveDate, todayStr);
  if (!next.lastActiveDate) {
    next.streak = 1;
    next.lastActiveDate = todayStr;
    streakChanged = true;
  } else if (diff === 1) {
    next.streak += 1;
    next.lastActiveDate = todayStr;
    streakChanged = true;
  } else if (diff !== null && diff > 1) {
    next.streak = 1;
    next.lastActiveDate = todayStr;
    streakChanged = true;
  }

  return { state: next, xpAwarded, streakChanged };
}

export function pinQuest(state, quest) {
  return {
    ...state,
    activeQuest: {
      id: quest.id,
      title: quest.title,
      pillar: quest.pillar,
      prompt: quest.prompt,
      pinnedAt: getTodayStr()
    }
  };
}

export function completeQuest(state, { reflection = '', todayStr = getTodayStr() } = {}) {
  if (!state.activeQuest) return state;
  const entry = {
    ...state.activeQuest,
    reflection: String(reflection || '').trim(),
    completedAt: todayStr
  };
  const alreadyLogged = state.questLog.some((q) => q.id === entry.id && q.completedAt === todayStr);
  const { state: updated } = recordActivity(state, {
    type: 'quest',
    id: `${entry.id}:${todayStr}`,
    xp: alreadyLogged ? 0 : 20,
    todayStr
  });
  return {
    ...updated,
    activeQuest: null,
    questLog: [entry, ...updated.questLog].slice(0, 30)
  };
}

export function getLevelInfo(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0);
  let current = LEVEL_TIERS[0];
  let next = LEVEL_TIERS[1];
  for (let i = 0; i < LEVEL_TIERS.length; i += 1) {
    if (safeXp >= LEVEL_TIERS[i].minXp) {
      current = LEVEL_TIERS[i];
      next = LEVEL_TIERS[i + 1] || null;
    }
  }
  if (!next) {
    return { level: current.level, title: current.title, nextXp: current.minXp, progressPct: 100 };
  }
  const span = next.minXp - current.minXp;
  const pct = Math.min(100, Math.max(0, Math.round(((safeXp - current.minXp) / span) * 100)));
  return {
    level: current.level,
    title: current.title,
    nextXp: next.minXp,
    progressPct: pct
  };
}
