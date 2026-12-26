export const STORAGE_KEY = 'orbit_coach_v1';

export const PILLARS = ['rhythm', 'peak_end', 'moments', 'reciprocity'];

const LEVEL_TIERS = [
  { level: 1, title: 'Grounded', minXp: 0 },
  { level: 2, title: 'Attentive', minXp: 100 },
  { level: 3, title: 'Composed', minXp: 240 },
  { level: 4, title: 'Magnetic', minXp: 420 },
  { level: 5, title: 'Centered', minXp: 650 }
];

function isPlainObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function isValidDateStr(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime());
}

function sanitizeNonNegInt(v) {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
}

function sanitizeDiagnostic(raw) {
  if (!isPlainObject(raw)) return null;
  if (!PILLARS.includes(raw.primaryLeak)) return null;
  if (!isPlainObject(raw.scores)) return null;
  const scores = {};
  for (const p of PILLARS) {
    const val = raw.scores[p];
    if (typeof val !== 'number' || !Number.isFinite(val)) return null;
    scores[p] = Math.max(0, Math.min(100, Math.round(val)));
  }
  const recommendedCourseId = PILLARS.includes(raw.recommendedCourseId)
    ? raw.recommendedCourseId
    : raw.primaryLeak;
  return {
    scores,
    primaryLeak: raw.primaryLeak,
    recommendedCourseId,
    takenAt: typeof raw.takenAt === 'string' ? raw.takenAt : ''
  };
}

export function getTodayStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function dayDiff(prevStr, currStr) {
  if (!isValidDateStr(prevStr) || !isValidDateStr(currStr)) return null;
  const p = new Date(`${prevStr}T00:00:00Z`);
  const c = new Date(`${currStr}T00:00:00Z`);
  return Math.round((c.getTime() - p.getTime()) / 86400000);
}

export function createDefaultState() {
  return {
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    diagnostic: null,
    previousDiagnostic: null,
    diagnosticAwarded: false,
    completedLessons: [],
    completedSims: {},
    rapidFireBest: 0,
    rapidFireCompleted: false,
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
    if (!isPlainObject(parsed)) return defaults;

    const rawAi = isPlainObject(parsed.aiSettings) ? parsed.aiSettings : {};
    const provider = rawAi.provider === 'openai' ? 'openai' : 'gemini';
    const defaultModel = provider === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash';
    const model = typeof rawAi.model === 'string' && rawAi.model.trim() ? rawAi.model.trim() : defaultModel;
    const apiKey = typeof rawAi.apiKey === 'string' ? rawAi.apiKey : '';

    const activeQuest = isPlainObject(parsed.activeQuest) &&
      typeof parsed.activeQuest.id === 'string' &&
      typeof parsed.activeQuest.title === 'string'
      ? {
          id: parsed.activeQuest.id,
          title: parsed.activeQuest.title,
          pillar: PILLARS.includes(parsed.activeQuest.pillar) ? parsed.activeQuest.pillar : 'rhythm',
          prompt: typeof parsed.activeQuest.prompt === 'string' ? parsed.activeQuest.prompt : '',
          pinnedAt: typeof parsed.activeQuest.pinnedAt === 'string' ? parsed.activeQuest.pinnedAt : ''
        }
      : null;

    const questLog = Array.isArray(parsed.questLog)
      ? parsed.questLog
          .filter((q) => isPlainObject(q) && typeof q.title === 'string')
          .map((q) => ({
            id: typeof q.id === 'string' ? q.id : 'quest',
            title: q.title,
            pillar: PILLARS.includes(q.pillar) ? q.pillar : 'rhythm',
            prompt: typeof q.prompt === 'string' ? q.prompt : '',
            reflection: typeof q.reflection === 'string' ? q.reflection : '',
            completedAt: typeof q.completedAt === 'string' ? q.completedAt : ''
          }))
      : [];

    const savedReviews = Array.isArray(parsed.savedReviews)
      ? parsed.savedReviews
          .filter((r) => isPlainObject(r) && typeof r.headline === 'string')
          .map((r) => ({
            headline: r.headline,
            nextMove: typeof r.nextMove === 'string' ? r.nextMove : '',
            savedAt: typeof r.savedAt === 'string' ? r.savedAt : ''
          }))
      : [];

    const diagnostic = sanitizeDiagnostic(parsed.diagnostic);
    const previousDiagnostic = sanitizeDiagnostic(parsed.previousDiagnostic);

    return {
      ...defaults,
      xp: sanitizeNonNegInt(parsed.xp),
      streak: sanitizeNonNegInt(parsed.streak),
      lastActiveDate: isValidDateStr(parsed.lastActiveDate) ? parsed.lastActiveDate : null,
      diagnostic,
      previousDiagnostic,
      diagnosticAwarded: Boolean(parsed.diagnosticAwarded || diagnostic),
      completedLessons: Array.isArray(parsed.completedLessons)
        ? parsed.completedLessons.filter((id) => typeof id === 'string')
        : [],
      completedSims: isPlainObject(parsed.completedSims) ? { ...parsed.completedSims } : {},
      rapidFireBest: sanitizeNonNegInt(parsed.rapidFireBest),
      rapidFireCompleted: Boolean(parsed.rapidFireCompleted || sanitizeNonNegInt(parsed.rapidFireBest) > 0),
      activeQuest,
      questLog,
      savedReviews,
      aiSettings: { provider, model, apiKey }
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
  const next = {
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
  } else if (type === 'diagnostic') {
    if (next.diagnosticAwarded) {
      alreadyDone = true;
    } else {
      next.diagnosticAwarded = true;
    }
  } else if (type === 'rapid_fire') {
    const score = meta && typeof meta.score === 'number' && Number.isFinite(meta.score) ? meta.score : 0;
    if (next.rapidFireCompleted) {
      alreadyDone = true;
    } else {
      next.rapidFireCompleted = true;
    }
    next.rapidFireBest = Math.max(next.rapidFireBest, score);
  }

  const xpAwarded = alreadyDone ? 0 : xp;
  next.xp += xpAwarded;

  let streakChanged = false;
  const diff = dayDiff(next.lastActiveDate, todayStr);
  if (!next.lastActiveDate || diff === null) {
    next.streak = 1;
    next.lastActiveDate = todayStr;
    streakChanged = true;
  } else if (diff === 1) {
    next.streak += 1;
    next.lastActiveDate = todayStr;
    streakChanged = true;
  } else if (diff > 1) {
    next.streak = 1;
    next.lastActiveDate = todayStr;
    streakChanged = true;
  }

  return { state: next, xpAwarded, streakChanged };
}

export function pinQuest(state, quest, todayStr = getTodayStr()) {
  return {
    ...state,
    activeQuest: {
      id: quest.id,
      title: quest.title,
      pillar: quest.pillar,
      prompt: quest.prompt,
      pinnedAt: todayStr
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
  const existingIdx = state.questLog.findIndex((q) => q.id === entry.id && q.completedAt === todayStr);
  const alreadyLogged = existingIdx !== -1;

  const { state: updated } = recordActivity(state, {
    type: 'quest',
    id: `${entry.id}:${todayStr}`,
    xp: alreadyLogged ? 0 : 20,
    todayStr
  });

  let nextLog;
  if (alreadyLogged) {
    nextLog = updated.questLog.map((q, i) => (i === existingIdx ? { ...q, reflection: entry.reflection } : q));
  } else {
    nextLog = [entry, ...updated.questLog].slice(0, 30);
  }

  return {
    ...updated,
    activeQuest: null,
    questLog: nextLog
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
