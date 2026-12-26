import {
  PILLARS,
  loadState,
  saveState,
  resetState,
  scoreDiagnostic,
  recordActivity,
  pinQuest,
  completeQuest,
  getLevelInfo
} from './state.js';
import {
  PILLAR_META,
  DIAGNOSTIC_QUESTIONS,
  COURSES,
  SIMULATORS,
  RAPID_FIRE_CARDS,
  SAMPLE_THREADS
} from './content.js';
import { getSceneSvg } from './svg-art.js';
import {
  parseIMessageText,
  parseChatFile,
  analyzeConversation,
  buildFullChatReport,
  buildCoachPrompt,
  runLiveAiReview,
  askChatFollowUp
} from './imessage.js';

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const NAV_ITEMS = [
  {
    id: 'today',
    label: 'Today',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>'
  },
  {
    id: 'checkin',
    label: 'Check-In',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>'
  },
  {
    id: 'learn',
    label: 'Learn',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
  },
  {
    id: 'practice',
    label: 'Practice',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
  },
  {
    id: 'review',
    label: 'Review',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>'
  }
];

function findLessonById(lessonId) {
  for (const c of COURSES) {
    for (const l of c.lessons) {
      if (l.id === lessonId) return l;
    }
  }
  return COURSES[0].lessons[0];
}

function getRecommendedNextLesson(state) {
  const preferredCourseId = state.diagnostic ? state.diagnostic.recommendedCourseId : 'rhythm';
  const ordered = [
    ...COURSES.filter((c) => c.id === preferredCourseId),
    ...COURSES.filter((c) => c.id !== preferredCourseId)
  ];
  for (const course of ordered) {
    for (const lesson of course.lessons) {
      if (!state.completedLessons.includes(lesson.id)) return lesson;
    }
  }
  return ordered[0].lessons[0];
}

function clamp(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n));
}

export function initApp(rootEl) {
  let state = loadState();
  let activeTab = 'today';

  // Transient UI state (never persisted for raw pasted iMessages)
  let diagIndex = 0;
  let diagAnswers = {};
  let diagMode = state.diagnostic ? 'results' : 'intro';

  let activeLesson = null;
  let lessonStep = 0;
  let lessonDrill1Pick = null;
  let lessonDrill2Pick = null;
  let lessonXpAwarded = 0;

  let practiceSubMode = 'menu'; // 'menu' | 'sim' | 'rapid'
  let activeSim = null;
  let simNodeId = null;
  let simThread = [];
  let simMeters = { warmth: 55, space: 55, clarity: 55 };
  let simLastCoachNote = '';

  let rfIndex = 0;
  let rfPick = null;
  let rfScore = 0;
  let rfDone = false;

  let reviewRawText = '';
  let reviewContext = '';
  let reviewMessages = [];
  let reviewAnalysis = null;
  let reviewReport = null;
  let reviewMode = 'calm'; // 'calm' | 'candid'
  let reviewImages = []; // [{ mimeType, base64, name, previewUrl }]
  let reviewShowAllBubbles = false;
  let reviewAiOpen = Boolean(state.aiSettings.apiKey);
  let reviewAiLoading = false;
  let reviewAiResult = null;
  let reviewAiReqSeq = 0;
  let reviewQaHistory = [];
  let reviewQaDraft = '';
  let reviewQaLoading = false;
  let reviewQaError = '';
  let aiDraftModel = state.aiSettings.model;
  let aiDraftKey = state.aiSettings.apiKey;
  let reviewNewBubbleText = '';
  let reviewNewBubbleSender = 'me';
  let confirmReset = false;

  let toastTimer = null;

  function persist() {
    saveState(state);
  }

  function showToast(msg) {
    const el = rootEl.querySelector('#orbit-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function copyText(text, successMsg = 'Copied to clipboard') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('Copy failed — select and copy manually');
    }
    document.body.removeChild(ta);
  }

  function openLesson(lessonId) {
    activeLesson = findLessonById(lessonId);
    lessonStep = 0;
    lessonDrill1Pick = null;
    lessonDrill2Pick = null;
    lessonXpAwarded = 0;
    activeTab = 'learn';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openSimulator(simId) {
    const sim = SIMULATORS.find((s) => s.id === simId) || SIMULATORS[0];
    activeSim = sim;
    simNodeId = sim.startNode;
    simThread = sim.initialMessages.map((m) => ({ ...m }));
    simMeters = { warmth: 55, space: 55, clarity: 55 };
    simLastCoachNote = '';
    practiceSubMode = 'sim';
    activeTab = 'practice';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startRapidFire() {
    rfIndex = 0;
    rfPick = null;
    rfScore = 0;
    rfDone = false;
    practiceSubMode = 'rapid';
    activeTab = 'practice';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function recomputeReview() {
    reviewAnalysis = reviewMessages.length ? analyzeConversation(reviewMessages, reviewContext) : null;
    reviewReport = reviewMessages.length
      ? buildFullChatReport(reviewMessages, reviewAnalysis, { mode: reviewMode, context: reviewContext })
      : null;
  }

  function renderToday() {
    const level = getLevelInfo(state.xp);
    const nextLesson = getRecommendedNextLesson(state);
    const leakMeta = state.diagnostic ? PILLAR_META[state.diagnostic.primaryLeak] : null;
    const totalLessons = COURSES.reduce((acc, c) => acc + c.lessons.length, 0);

    return `
      <div class="view-stack">
        <div class="section-head">
          <div>
            <h1 class="h1">Today's Orbit</h1>
            <p class="muted small" style="margin:4px 0 0;">Build genuine pull through real space, warm timing, and honest clarity.</p>
          </div>
          <span class="pill">Lvl ${level.level} · ${escapeHtml(level.title)}</span>
        </div>

        <div class="card card-hero">
          ${leakMeta ? `
            <div class="row-between" style="flex-wrap:wrap;">
              <span class="pill pill-accent">Primary Focus: ${escapeHtml(leakMeta.title)}</span>
              <span class="xs muted">${state.completedLessons.length}/${totalLessons} lessons done</span>
            </div>
            <p style="margin:10px 0 14px; font-size:14px;">${escapeHtml(leakMeta.leakSummary)}</p>
            <div class="row-wrap">
              <button class="btn btn-primary" data-action="open-lesson" data-id="${escapeHtml(nextLesson.id)}">
                Start ${escapeHtml(nextLesson.number)}: ${escapeHtml(nextLesson.title)} (${nextLesson.durationMin}m)
              </button>
              <button class="btn btn-sm" data-action="goto" data-tab="checkin">View Diagnostic</button>
            </div>
          ` : `
            <span class="pill pill-accent">Start Here · 2 Minutes</span>
            <h2 class="h2" style="margin-top:10px;">Not sure what's stalling momentum?</h2>
            <p class="muted small" style="margin:6px 0 14px;">Take a quick 8-question Check-In to spot which habit is keeping things stuck in "safe friend" autopilot—then get a tailored starting path.</p>
            <div class="row-wrap">
              <button class="btn btn-primary" data-action="start-diag">Take 2-Min Check-In</button>
              <button class="btn" data-action="open-lesson" data-id="${escapeHtml(nextLesson.id)}">Jump into Lesson 1.1</button>
            </div>
          `}
        </div>

        <div class="grid-2">
          <div class="card">
            <div class="row-between">
              <span class="xs muted" style="font-weight:700; text-transform:uppercase; letter-spacing:0.05em;">Up Next · 5-Min Lesson</span>
              <span class="xs muted">${nextLesson.durationMin} min</span>
            </div>
            <h3 class="h3" style="margin-top:8px;">${escapeHtml(nextLesson.number)} · ${escapeHtml(nextLesson.title)}</h3>
            <p class="muted small" style="margin:6px 0 14px;">${escapeHtml(nextLesson.storyCard.headline)}</p>
            <button class="btn btn-primary btn-sm" data-action="open-lesson" data-id="${escapeHtml(nextLesson.id)}">Open Story Lesson</button>
          </div>

          <div class="card">
            <span class="xs muted" style="font-weight:700; text-transform:uppercase; letter-spacing:0.05em;">Quick Tools</span>
            <h3 class="h3" style="margin-top:8px;">Rehearse or Review a Real Chat</h3>
            <p class="muted small" style="margin:6px 0 14px;">Practice realistic texting pivots or paste an iMessage thread for instant pattern direction.</p>
            <div class="row-wrap">
              <button class="btn btn-sm" data-action="goto" data-tab="review">Review iMessage</button>
              <button class="btn btn-sm" data-action="goto" data-tab="practice">Simulators</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="row-between">
            <div>
              <span class="xs muted" style="font-weight:700; text-transform:uppercase; letter-spacing:0.05em;">Today's Real-World Quest</span>
              <h2 class="h2" style="margin-top:4px;">Turn one lesson into one real rep</h2>
            </div>
            ${state.activeQuest ? '<span class="pill pill-success">Active</span>' : ''}
          </div>

          ${state.activeQuest ? `
            <div class="card-soft" style="margin-top:12px;">
              <div class="row-between">
                <strong>${escapeHtml(state.activeQuest.title)}</strong>
                <span class="xs muted">${escapeHtml(PILLAR_META[state.activeQuest.pillar]?.shortTitle || '')}</span>
              </div>
              <p class="small" style="margin:6px 0 12px;">${escapeHtml(state.activeQuest.prompt)}</p>
              <label class="xs muted" for="quest-reflection-input" style="display:block; margin-bottom:6px;">Private reflection (optional — how did it feel or how did she respond?)</label>
              <input id="quest-reflection-input" class="input" type="text" placeholder="e.g., Ended chat after a laugh, felt way less anxious..." />
              <div class="row-wrap" style="margin-top:10px;">
                <button class="btn btn-success btn-sm" data-action="complete-quest">Mark Quest Done (+20 XP)</button>
                <button class="btn btn-ghost btn-sm" data-action="clear-quest">Swap Quest</button>
              </div>
            </div>
          ` : `
            <p class="muted small" style="margin:10px 0 12px;">No quest pinned yet. Complete a lesson to pin its quest, or pick one right now:</p>
            <div class="row-wrap">
              <button class="btn btn-sm" data-action="pin-default-quest" data-lesson="rhythm-1">Protect 1 Personal Block</button>
              <button class="btn btn-sm" data-action="pin-default-quest" data-lesson="peak_end-2">Make 1 High-Note Exit</button>
              <button class="btn btn-sm" data-action="pin-default-quest" data-lesson="reciprocity-1">Pass the Ball Once</button>
            </div>
          `}

          ${state.questLog.length ? `
            <div class="divider"></div>
            <div class="xs muted" style="font-weight:700; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:8px;">Recent Completed Reps (${state.questLog.length})</div>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${state.questLog.slice(0, 4).map((q) => `
                <div class="card-soft" style="padding:10px 12px;">
                  <div class="row-between">
                    <strong class="small">${escapeHtml(q.title)}</strong>
                    <span class="xs muted">${escapeHtml(q.completedAt)}</span>
                  </div>
                  ${q.reflection ? `<p class="xs muted" style="margin:4px 0 0;">"${escapeHtml(q.reflection)}"</p>` : ''}
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div class="card">
          <div class="row-between" style="flex-wrap:wrap;">
            <div>
              <h3 class="h3">Progress & Privacy</h3>
              <p class="xs muted" style="margin:3px 0 0;">All data stays locally in this browser. Next level at ${level.nextXp} XP.</p>
            </div>
            ${confirmReset ? `
              <div class="row-wrap">
                <button class="btn btn-sm pill-alert" data-action="confirm-reset">Yes, Wipe Local Progress</button>
                <button class="btn btn-ghost btn-sm" data-action="cancel-reset">Cancel</button>
              </div>
            ` : `
              <button class="btn btn-ghost btn-sm" data-action="ask-reset">Reset Progress</button>
            `}
          </div>
          <div class="progress-track" style="margin-top:10px;">
            <div class="progress-fill good" style="width:${level.progressPct}%;"></div>
          </div>
        </div>
      </div>
    `;
  }

  function renderCheckIn() {
    if (diagMode === 'quiz') {
      const q = DIAGNOSTIC_QUESTIONS[diagIndex];
      const pct = Math.round(((diagIndex + 1) / DIAGNOSTIC_QUESTIONS.length) * 100);
      const picked = diagAnswers[q.id];

      return `
        <div class="view-stack">
          <div class="row-between">
            <span class="xs muted" style="font-weight:700;">Question ${diagIndex + 1} of ${DIAGNOSTIC_QUESTIONS.length} · ${escapeHtml(PILLAR_META[q.pillar].shortTitle)}</span>
            <button class="btn btn-ghost btn-sm" data-action="cancel-diag">Exit</button>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>

          <div class="card">
            <h2 class="h2" style="line-height:1.35;">${escapeHtml(q.prompt)}</h2>
            <p class="xs muted" style="margin:6px 0 0;">Pick what you honestly do right now—not what you wish you did.</p>
            <div class="choice-list">
              ${q.options.map((opt, idx) => `
                <button class="choice-btn ${picked === idx ? 'selected' : ''}" data-action="diag-pick" data-idx="${idx}">
                  ${escapeHtml(opt.label)}
                </button>
              `).join('')}
            </div>
            <div class="row-between" style="margin-top:16px;">
              <button class="btn btn-ghost btn-sm" data-action="diag-prev" ${diagIndex === 0 ? 'disabled' : ''}>Back</button>
              <button class="btn btn-primary" data-action="diag-next" ${picked === undefined ? 'disabled' : ''}>
                ${diagIndex === DIAGNOSTIC_QUESTIONS.length - 1 ? 'See My Momentum Profile' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      `;
    }

    if (diagMode === 'results' && state.diagnostic) {
      const d = state.diagnostic;
      const prev = state.previousDiagnostic;
      const leak = PILLAR_META[d.primaryLeak];

      return `
        <div class="view-stack">
          <div class="section-head">
            <div>
              <h1 class="h1">Your Momentum Profile</h1>
              <p class="muted small" style="margin:4px 0 0;">Updated ${escapeHtml(d.takenAt || 'today')} · Retake anytime to track growth.</p>
            </div>
            <button class="btn btn-sm" data-action="start-diag">Retake Check-In</button>
          </div>

          <div class="card card-hero">
            <span class="pill pill-accent">Primary Momentum Leak</span>
            <h2 class="h2" style="margin-top:10px;">${escapeHtml(leak.title)} (${d.scores[d.primaryLeak]}%)</h2>
            <p class="small" style="margin:8px 0 14px;">${escapeHtml(leak.leakSummary)}</p>
            <div class="row-wrap">
              <button class="btn btn-primary" data-action="open-lesson" data-id="${escapeHtml(leak.recommendedLessonId)}">Start Recommended Lesson</button>
              <button class="btn" data-action="open-sim" data-id="${escapeHtml(leak.recommendedSimId)}">Practice Matching Simulator</button>
            </div>
          </div>

          <div class="card">
            <h3 class="h3" style="margin-bottom:14px;">4-Pillar Breakdown</h3>
            <div style="display:flex; flex-direction:column; gap:14px;">
              ${PILLARS.map((p) => {
                const score = d.scores[p];
                const prevScore = prev?.scores?.[p];
                const delta = typeof prevScore === 'number' ? score - prevScore : null;
                const fillClass = score >= 75 ? 'good' : score >= 50 ? 'warn' : '';
                return `
                  <div>
                    <div class="row-between" style="margin-bottom:5px;">
                      <strong class="small">${escapeHtml(PILLAR_META[p].title)}</strong>
                      <span class="xs muted">
                        <strong>${score}%</strong>
                        ${delta !== null && delta !== 0 ? ` (${delta > 0 ? '+' : ''}${delta}%)` : ''}
                      </span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill ${fillClass}" style="width:${score}%;"></div>
                    </div>
                    <p class="xs muted" style="margin:4px 0 0;">${escapeHtml(PILLAR_META[p].tagline)}</p>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="view-stack">
        <h1 class="h1">2-Minute Check-In</h1>
        <div class="card">
          <div class="scene-wrap">${getSceneSvg('rhythm_orbit')}</div>
          <h2 class="h2" style="text-align:center;">Spot what's quietly stalling pull</h2>
          <p class="muted small" style="text-align:center; max-width:480px; margin:8px auto 18px;">
            8 honest scenarios across Rhythm, Peak-End Timing, Memorable Moments, and Reciprocity. No generic labels—just a clear map of where to focus first.
          </p>
          <div style="display:flex; justify-content:center;">
            <button class="btn btn-primary" data-action="start-diag">Begin 8-Question Check-In</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderLearn() {
    if (activeLesson) {
      const l = activeLesson;
      const stepPct = Math.round(((lessonStep + 1) / 5) * 100);
      let bodyHtml = '';

      if (lessonStep === 0) {
        bodyHtml = `
          <div class="scene-wrap">${getSceneSvg(l.svgKey)}</div>
          <span class="pill pill-accent">Story Scene · ${escapeHtml(l.number)}</span>
          <h2 class="h2" style="margin-top:10px;">${escapeHtml(l.storyCard.headline)}</h2>
          <p style="margin:10px 0 0;">${escapeHtml(l.storyCard.body)}</p>
        `;
      } else if (lessonStep === 1) {
        bodyHtml = `
          <span class="pill pill-success">The Psychology</span>
          <h2 class="h2" style="margin-top:10px;">${escapeHtml(l.psychologyCard.concept)}</h2>
          <p style="margin:10px 0 0;">${escapeHtml(l.psychologyCard.body)}</p>
          <div class="card-soft" style="margin-top:14px;">
            <strong class="small">Core Takeaway</strong>
            <p class="small muted" style="margin:4px 0 0;">${escapeHtml(l.takeaway)}</p>
          </div>
        `;
      } else if (lessonStep === 2) {
        const d = l.drill1;
        const pickedOpt = lessonDrill1Pick !== null ? d.options[lessonDrill1Pick] : null;
        bodyHtml = `
          <span class="pill pill-accent">Quick Drill 1 of 2</span>
          <h2 class="h2" style="margin-top:10px; font-size:17px;">${escapeHtml(d.prompt)}</h2>
          <div class="choice-list">
            ${d.options.map((opt, idx) => {
              let cls = '';
              if (lessonDrill1Pick !== null) {
                if (opt.correct) cls = 'correct';
                else if (idx === lessonDrill1Pick) cls = 'wrong';
              }
              return `
                <button class="choice-btn ${cls}" data-action="lesson-d1" data-idx="${idx}" ${lessonDrill1Pick !== null ? 'disabled' : ''}>
                  ${escapeHtml(opt.text)}
                </button>
              `;
            }).join('')}
          </div>
          ${pickedOpt ? `
            <div class="feedback-box ${pickedOpt.correct ? 'good' : 'warn'}">
              <strong>${pickedOpt.correct ? 'Strong move.' : 'Notice what happens:'}</strong> ${escapeHtml(pickedOpt.feedback)}
            </div>
          ` : ''}
        `;
      } else if (lessonStep === 3) {
        const d = l.drill2;
        const pickedOpt = lessonDrill2Pick !== null ? d.options[lessonDrill2Pick] : null;
        bodyHtml = `
          <span class="pill pill-accent">Quick Drill 2 of 2 · Healthy vs. Game</span>
          <h2 class="h2" style="margin-top:10px; font-size:17px;">${escapeHtml(d.prompt)}</h2>
          <div class="choice-list">
            ${d.options.map((opt, idx) => {
              let cls = '';
              if (lessonDrill2Pick !== null) {
                if (opt.correct) cls = 'correct';
                else if (idx === lessonDrill2Pick) cls = 'wrong';
              }
              return `
                <button class="choice-btn ${cls}" data-action="lesson-d2" data-idx="${idx}" ${lessonDrill2Pick !== null ? 'disabled' : ''}>
                  <strong>${escapeHtml(opt.label)}</strong>
                </button>
              `;
            }).join('')}
          </div>
          ${pickedOpt ? `
            <div class="feedback-box ${pickedOpt.correct ? 'good' : 'warn'}">
              <strong>${pickedOpt.correct ? 'Exact read.' : 'Look closer:'}</strong> ${escapeHtml(pickedOpt.feedback)}
            </div>
          ` : ''}
        `;
      } else {
        const isPinned = state.activeQuest && state.activeQuest.id === l.quest.id;
        bodyHtml = `
          <div class="row-between">
            <span class="pill pill-success">Lesson Complete</span>
            ${lessonXpAwarded > 0 ? `<span class="pill pill-accent">+${lessonXpAwarded} XP</span>` : '<span class="xs muted">Reviewed</span>'}
          </div>
          <h2 class="h2" style="margin-top:10px;">${escapeHtml(l.title)}</h2>
          <p class="small" style="margin:8px 0 14px;">${escapeHtml(l.takeaway)}</p>
          <div class="card-soft">
            <span class="xs muted" style="font-weight:700; text-transform:uppercase;">Real-World Quest</span>
            <h3 class="h3" style="margin-top:4px;">${escapeHtml(l.quest.title)}</h3>
            <p class="small muted" style="margin:5px 0 12px;">${escapeHtml(l.quest.prompt)}</p>
            <button class="btn ${isPinned ? 'btn-success' : 'btn-primary'} btn-sm" data-action="pin-lesson-quest">
              ${isPinned ? 'Pinned as Today\'s Quest ✓' : 'Pin as Today\'s Quest'}
            </button>
          </div>
        `;
      }

      const nextBlocked = (lessonStep === 2 && lessonDrill1Pick === null) || (lessonStep === 3 && lessonDrill2Pick === null);

      return `
        <div class="view-stack">
          <div class="row-between">
            <button class="btn btn-ghost btn-sm" data-action="close-lesson">← All Courses</button>
            <span class="xs muted">Card ${lessonStep + 1} of 5</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${stepPct}%;"></div></div>
          <div class="card">
            ${bodyHtml}
            <div class="row-between" style="margin-top:18px;">
              <button class="btn btn-ghost btn-sm" data-action="lesson-prev" ${lessonStep === 0 ? 'disabled' : ''}>Back</button>
              ${lessonStep < 4 ? `
                <button class="btn btn-primary" data-action="lesson-next" ${nextBlocked ? 'disabled' : ''}>
                  ${lessonStep === 3 ? 'Finish Lesson' : 'Continue'}
                </button>
              ` : `
                <button class="btn btn-primary" data-action="close-lesson">Done</button>
              `}
            </div>
          </div>
        </div>
      `;
    }

    const recCourseId = state.diagnostic ? state.diagnostic.recommendedCourseId : 'rhythm';
    const nextLesson = getRecommendedNextLesson(state);

    return `
      <div class="view-stack">
        <div class="section-head">
          <div>
            <h1 class="h1">Courses</h1>
            <p class="muted small" style="margin:4px 0 0;">12 five-minute story lessons—all unlocked so you can jump straight to what you need.</p>
          </div>
          <span class="pill">${state.completedLessons.length}/12 done</span>
        </div>

        ${COURSES.map((course) => {
          const doneCount = course.lessons.filter((l) => state.completedLessons.includes(l.id)).length;
          const isRec = course.id === recCourseId;
          return `
            <div class="card ${isRec ? 'card-hero' : ''}">
              <div class="row-between" style="flex-wrap:wrap; margin-bottom:10px;">
                <div>
                  <div class="row-wrap">
                    <h2 class="h2">${escapeHtml(course.title)}</h2>
                    ${isRec ? '<span class="pill pill-accent">Recommended</span>' : ''}
                  </div>
                  <p class="muted small" style="margin:4px 0 0;">${escapeHtml(course.subtitle)}</p>
                </div>
                <span class="xs muted" style="font-weight:600;">${doneCount}/${course.lessons.length} complete</span>
              </div>

              <div style="display:flex; flex-direction:column; gap:8px;">
                ${course.lessons.map((l) => {
                  const done = state.completedLessons.includes(l.id);
                  const isNext = l.id === nextLesson.id;
                  return `
                    <button class="lesson-row" data-action="open-lesson" data-id="${escapeHtml(l.id)}">
                      <div class="row" style="min-width:0;">
                        <span class="lesson-num ${done ? 'done' : ''}">${done ? '✓' : escapeHtml(l.number)}</span>
                        <div style="min-width:0;">
                          <div style="font-weight:600; font-size:14px;">${escapeHtml(l.title)}</div>
                          <div class="xs muted">${l.durationMin} min · ${escapeHtml(l.psychologyCard.concept)}</div>
                        </div>
                      </div>
                      <span class="xs ${isNext ? 'pill pill-accent' : 'muted'}">${isNext ? 'Up Next' : done ? 'Review' : 'Start'}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderPractice() {
    if (practiceSubMode === 'sim' && activeSim) {
      const node = activeSim.nodes[simNodeId];
      return `
        <div class="view-stack">
          <div class="row-between">
            <button class="btn btn-ghost btn-sm" data-action="practice-menu">← All Practice</button>
            <span class="pill">${escapeHtml(PILLAR_META[activeSim.pillar].shortTitle)}</span>
          </div>

          <div>
            <h2 class="h2">${escapeHtml(activeSim.title)}</h2>
            <p class="xs muted" style="margin:3px 0 0;">${escapeHtml(activeSim.subtitle)}</p>
          </div>

          <div class="vibe-meters">
            ${[
              ['Warmth', simMeters.warmth],
              ['Space', simMeters.space],
              ['Clarity', simMeters.clarity]
            ].map(([label, val]) => `
              <div class="meter-card">
                <div class="row-between xs" style="margin-bottom:5px;">
                  <strong>${label}</strong>
                  <span class="muted">${val}</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill ${val >= 65 ? 'good' : val >= 40 ? 'warn' : ''}" style="width:${val}%;"></div>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="thread-box">
            ${simThread.map((m) => `
              <div class="bubble-row ${m.sender === 'me' ? 'me' : 'her'}">
                <span class="xs muted" style="margin:0 4px 2px;">${m.sender === 'me' ? 'Me' : 'Her'}</span>
                <div class="bubble">${escapeHtml(m.text)}</div>
              </div>
            `).join('')}
          </div>

          ${simLastCoachNote ? `
            <div class="feedback-box">
              <strong>Coach Note:</strong> ${escapeHtml(simLastCoachNote)}
            </div>
          ` : ''}

          <div class="card">
            ${node.terminal ? `
              <span class="pill pill-success">${escapeHtml(node.outcome || 'Simulation Complete')}</span>
              <h3 class="h3" style="margin-top:10px;">Debrief</h3>
              <p class="small" style="margin:6px 0 10px;">${escapeHtml(node.debrief.summary)}</p>
              <div class="card-soft">
                <strong class="xs">Key Takeaway:</strong>
                <p class="small muted" style="margin:4px 0 0;">${escapeHtml(node.debrief.takeaway)}</p>
              </div>
              <div class="row-wrap" style="margin-top:14px;">
                <button class="btn btn-primary btn-sm" data-action="open-sim" data-id="${escapeHtml(activeSim.id)}">Replay & Try Another Path</button>
                <button class="btn btn-sm" data-action="practice-menu">Back to Practice</button>
              </div>
            ` : `
              <h3 class="h3">${escapeHtml(node.prompt)}</h3>
              <div class="choice-list">
                ${node.choices.map((c, idx) => `
                  <button class="choice-btn" data-action="sim-choice" data-idx="${idx}">
                    ${escapeHtml(c.text)}
                  </button>
                `).join('')}
              </div>
            `}
          </div>
        </div>
      `;
    }

    if (practiceSubMode === 'rapid') {
      if (rfDone) {
        return `
          <div class="view-stack">
            <button class="btn btn-ghost btn-sm" style="align-self:flex-start;" data-action="practice-menu">← All Practice</button>
            <div class="card card-hero">
              <span class="pill pill-success">Drill Complete</span>
              <h2 class="h2" style="margin-top:10px;">You scored ${rfScore} / ${RAPID_FIRE_CARDS.length}</h2>
              <p class="small muted" style="margin:8px 0 16px;">Spotting the line between healthy independence, over-chasing, and mind games in seconds is how your real-life instincts shift.</p>
              <div class="row-wrap">
                <button class="btn btn-primary" data-action="start-rapid">Run Again</button>
                <button class="btn" data-action="practice-menu">Back to Practice</button>
              </div>
            </div>
          </div>
        `;
      }

      const card = RAPID_FIRE_CARDS[rfIndex];
      const pct = Math.round(((rfIndex + 1) / RAPID_FIRE_CARDS.length) * 100);
      const cats = [
        { id: 'over_chasing', label: 'Over-Chasing' },
        { id: 'healthy_pull', label: 'Healthy Pull' },
        { id: 'mind_game', label: 'Mind Game' }
      ];

      return `
        <div class="view-stack">
          <div class="row-between">
            <button class="btn btn-ghost btn-sm" data-action="practice-menu">← All Practice</button>
            <span class="xs muted">Card ${rfIndex + 1} / ${RAPID_FIRE_CARDS.length} · Score ${rfScore}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>

          <div class="card">
            <span class="pill pill-accent">Genuine vs. Game</span>
            <h2 class="h2" style="margin-top:10px; line-height:1.4;">"${escapeHtml(card.scenario)}"</h2>
            <div class="choice-list">
              ${cats.map((cat) => {
                let cls = '';
                if (rfPick !== null) {
                  if (cat.id === card.answer) cls = 'correct';
                  else if (cat.id === rfPick) cls = 'wrong';
                }
                return `
                  <button class="choice-btn ${cls}" data-action="rf-pick" data-cat="${cat.id}" ${rfPick !== null ? 'disabled' : ''}>
                    <strong>${cat.label}</strong>
                  </button>
                `;
              }).join('')}
            </div>

            ${rfPick !== null ? `
              <div class="feedback-box ${rfPick === card.answer ? 'good' : 'warn'}">
                <strong>${rfPick === card.answer ? 'Sharp read!' : 'Close:'}</strong> ${escapeHtml(card.explanation)}
              </div>
              <div style="display:flex; justify-content:flex-end; margin-top:14px;">
                <button class="btn btn-primary" data-action="rf-next">
                  ${rfIndex === RAPID_FIRE_CARDS.length - 1 ? 'See Results' : 'Next Card'}
                </button>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }

    return `
      <div class="view-stack">
        <div>
          <h1 class="h1">Practice Arena</h1>
          <p class="muted small" style="margin:4px 0 0;">Rehearse real moments so the right response feels natural when your phone lights up.</p>
        </div>

        <div class="card card-hero">
          <div class="row-between" style="flex-wrap:wrap;">
            <div>
              <span class="pill pill-accent">2-Min Rapid-Fire Drill</span>
              <h2 class="h2" style="margin-top:8px;">Over-Chasing vs. Healthy Pull vs. Mind Game</h2>
              <p class="muted small" style="margin:4px 0 0;">8 quick gut-check cards to sharpen your instincts. Best score: ${state.rapidFireBest}/${RAPID_FIRE_CARDS.length}.</p>
            </div>
            <button class="btn btn-primary" data-action="start-rapid">Start Drill</button>
          </div>
        </div>

        <h2 class="h2">Branching Conversation Simulators</h2>
        <div class="grid-2">
          ${SIMULATORS.map((sim) => {
            const done = Boolean(state.completedSims[sim.id]);
            return `
              <div class="card" style="display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
                <div>
                  <div class="row-between" style="margin-bottom:8px;">
                    <span class="pill">${escapeHtml(PILLAR_META[sim.pillar].shortTitle)}</span>
                    ${done ? '<span class="pill pill-success">Played ✓</span>' : '<span class="xs muted">+30 XP</span>'}
                  </div>
                  <h3 class="h3">${escapeHtml(sim.title)}</h3>
                  <p class="muted small" style="margin:6px 0 0;">${escapeHtml(sim.subtitle)}</p>
                </div>
                <button class="btn btn-primary btn-sm" data-action="open-sim" data-id="${escapeHtml(sim.id)}">
                  ${done ? 'Replay Scenario' : 'Start Simulation'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderReview() {
    const a = reviewAnalysis;
    const r = reviewReport;
    const hasInput = reviewMessages.length > 0 || reviewImages.length > 0;
    const totalWords = a ? Math.max(1, a.counts.meWords + a.counts.herWords) : 1;
    const mePct = a ? Math.round((a.counts.meWords / totalWords) * 100) : 50;
    const herPct = 100 - mePct;
    const visibleBubbles = reviewShowAllBubbles ? reviewMessages : reviewMessages.slice(-24);
    const hiddenCount = reviewMessages.length - visibleBubbles.length;

    const trendLabel = r
      ? r.timeline.trend === 'warming_up'
        ? { text: 'Warming Up', cls: 'pill-success' }
        : r.timeline.trend === 'cooling_off'
          ? { text: 'Cooling Off', cls: 'pill-warn' }
          : r.timeline.trend === 'steady'
            ? { text: 'Steady Vibe', cls: '' }
            : { text: 'Short Snippet', cls: '' }
      : null;

    return `
      <div class="view-stack">
        <div class="section-head">
          <div>
            <h1 class="h1">1-on-1 Chat Report</h1>
            <p class="muted small" style="margin:4px 0 0;">Paste texts, drop a <code>.txt</code>/<code>.csv</code> export, or attach iMessage screenshots for a receipt-backed read on what's really going on.</p>
          </div>
          <div class="mode-toggle" role="group" aria-label="Report tone">
            <button class="mode-btn ${reviewMode === 'calm' ? 'active' : ''}" data-action="set-review-mode" data-mode="calm">Calm Coach</button>
            <button class="mode-btn ${reviewMode === 'candid' ? 'active' : ''}" data-action="set-review-mode" data-mode="candid">Candid Mode</button>
          </div>
        </div>

        <div class="card">
          <div class="row-between" style="flex-wrap:wrap; margin-bottom:10px;">
            <strong class="small">1. Add Your 1-on-1 Chat</strong>
            <div class="row-wrap">
              ${SAMPLE_THREADS.map((s) => `
                <button class="btn btn-sm" data-action="load-sample" data-id="${escapeHtml(s.id)}">${escapeHtml(s.title)}</button>
              `).join('')}
              ${reviewRawText || reviewMessages.length || reviewImages.length ? '<button class="btn btn-ghost btn-sm" data-action="clear-review">Clear</button>' : ''}
            </div>
          </div>

          <textarea id="review-raw-input" class="textarea" placeholder="Paste iMessage or WhatsApp texts here (supports Me:/Her:, names, timestamps—Delivered/Read receipts are stripped automatically)...">${escapeHtml(reviewRawText)}</textarea>

          <div class="row-wrap" style="margin-top:10px;">
            <label class="btn btn-sm file-label">
              <span>Upload .txt / .csv Export</span>
              <input id="review-file-input" type="file" accept=".txt,.csv,text/plain,text/csv" style="display:none;" />
            </label>
            <label class="btn btn-sm file-label">
              <span>Attach Screenshots (AI Vision)</span>
              <input id="review-img-input" type="file" accept="image/*" multiple style="display:none;" />
            </label>
            <span class="xs muted">Up to 6 screenshots · stays in browser memory only</span>
          </div>

          ${reviewImages.length ? `
            <div class="thumb-strip">
              ${reviewImages.map((img, idx) => `
                <div class="thumb-item">
                  <img src="${img.previewUrl}" alt="${escapeHtml(img.name || 'Chat screenshot')}" />
                  <button class="thumb-remove" data-action="del-review-img" data-idx="${idx}" aria-label="Remove screenshot">✕</button>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <div style="margin-top:10px;">
            <label class="xs muted" for="review-context-input" style="display:block; margin-bottom:4px;">Optional 1-line context (e.g., "Hung out Saturday, haven't texted since Monday")</label>
            <input id="review-context-input" class="input" type="text" value="${escapeHtml(reviewContext)}" placeholder="Add quick context if helpful..." />
          </div>

          <div class="row-wrap" style="margin-top:12px;">
            <button class="btn btn-primary" data-action="parse-review">Build Full Report</button>
            <span class="xs muted">100% private on-device · raw texts never auto-saved</span>
          </div>
        </div>

        ${reviewMessages.length ? `
          <div class="card">
            <div class="row-between" style="flex-wrap:wrap; margin-bottom:10px;">
              <div>
                <h3 class="h3">2. Parsed Thread (${reviewMessages.length} messages)</h3>
                <p class="xs muted" style="margin:2px 0 0;">Tap any bubble to flip <strong>Me ↔ Her</strong> if the parser guessed wrong.</p>
              </div>
              ${hiddenCount > 0 ? `<button class="btn btn-ghost btn-sm" data-action="toggle-all-bubbles">Show all ${reviewMessages.length}</button>` : reviewShowAllBubbles && reviewMessages.length > 24 ? '<button class="btn btn-ghost btn-sm" data-action="toggle-all-bubbles">Show recent 24</button>' : ''}
            </div>

            <div class="thread-box">
              ${hiddenCount > 0 ? `<div class="xs muted" style="text-align:center; padding:4px 0;">… ${hiddenCount} earlier messages included in report …</div>` : ''}
              ${visibleBubbles.map((m, localIdx) => {
                const idx = hiddenCount + localIdx;
                return `
                  <div class="bubble-row ${m.sender === 'me' ? 'me' : 'her'}">
                    <span class="xs muted" style="margin:0 4px 2px;">${m.sender === 'me' ? 'Me' : 'Her'}</span>
                    <div class="bubble-interactive">
                      ${m.sender === 'me' ? `<button class="bubble-del" aria-label="Remove bubble" title="Remove bubble" data-action="del-bubble" data-idx="${idx}">✕</button>` : ''}
                      <button class="bubble" data-action="flip-bubble" data-idx="${idx}" title="Click to flip sender">${escapeHtml(m.text)}</button>
                      ${m.sender === 'her' ? `<button class="bubble-del" aria-label="Remove bubble" title="Remove bubble" data-action="del-bubble" data-idx="${idx}">✕</button>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="row" style="margin-top:12px; flex-wrap:wrap;">
              <select id="add-bubble-sender" class="select" style="width:auto; min-width:86px;">
                <option value="me" ${reviewNewBubbleSender === 'me' ? 'selected' : ''}>Me</option>
                <option value="her" ${reviewNewBubbleSender === 'her' ? 'selected' : ''}>Her</option>
              </select>
              <input id="add-bubble-text" class="input" style="flex:1; min-width:180px;" type="text" value="${escapeHtml(reviewNewBubbleText)}" placeholder="Add another message bubble..." />
              <button class="btn btn-sm" data-action="add-bubble">Add</button>
            </div>
          </div>
        ` : ''}

        ${a && r ? `
          <div class="card card-hero">
            <div class="row-between" style="flex-wrap:wrap;">
              <span class="pill pill-accent">${reviewMode === 'candid' ? 'Candid Verdict · What\'s Really Going On' : 'On-Device Verdict · What\'s Really Going On'}</span>
              <span class="pill">Confidence: ${escapeHtml(r.verdict.confidence)}</span>
            </div>
            <h2 class="h2" style="margin-top:10px; line-height:1.35;">${escapeHtml(r.verdict.call)}</h2>
            <p class="small" style="margin:8px 0 12px;"><strong>Next Move:</strong> ${escapeHtml(a.nextMove)}</p>

            <div class="grid-2" style="margin-bottom:14px;">
              <div class="card-soft">
                <div class="xs muted" style="font-weight:700; text-transform:uppercase;">Strongest Alternative Read</div>
                <p class="xs muted" style="margin:4px 0 0;">${escapeHtml(r.verdict.alternativeRead)}</p>
              </div>
              <div class="card-soft">
                <div class="xs muted" style="font-weight:700; text-transform:uppercase;">What Confirms It</div>
                <p class="xs muted" style="margin:4px 0 0;">${escapeHtml(r.verdict.whatConfirms)}</p>
              </div>
            </div>

            <div class="grid-2" style="margin-bottom:14px;">
              <div class="card-soft">
                <div class="row-between xs" style="margin-bottom:6px;">
                  <strong>Message & Word Split</strong>
                  <span>${r.share.meMsgPct}% you · ${r.share.herMsgPct}% her</span>
                </div>
                <div class="ratio-bar">
                  <div class="ratio-me" style="width:${mePct}%;"></div>
                  <div class="ratio-her" style="width:${herPct}%;"></div>
                </div>
                <div class="row-between xs muted" style="margin-top:5px;">
                  <span>Me: ${a.counts.meWords}w (${a.counts.meQuestions} ?)</span>
                  <span>Her: ${a.counts.herWords}w (${a.counts.herQuestions} ?)</span>
                </div>
              </div>

              <div class="card-soft">
                <div class="xs muted" style="font-weight:700; margin-bottom:6px;">Initiation & Rhythm Receipts</div>
                <div class="row-wrap">
                  <span class="pill">Openers: ${r.initiation.meSessions} you / ${r.initiation.herSessions} her</span>
                  ${r.replyTempo.avgMeReplyMin !== null && r.replyTempo.avgHerReplyMin !== null ? `<span class="pill">Avg reply: ${r.replyTempo.avgMeReplyMin}m / ${r.replyTempo.avgHerReplyMin}m</span>` : ''}
                  <span class="pill ${a.maxDoubleTextStreak >= 2 ? 'pill-warn' : 'pill-success'}">Max Streak: ${a.maxDoubleTextStreak}</span>
                </div>
                ${r.sharedWords.length ? `<div class="xs muted" style="margin-top:6px;">Shared words: <strong>${escapeHtml(r.sharedWords.join(', '))}</strong></div>` : ''}
              </div>
            </div>

            <div class="grid-2" style="margin-bottom:14px;">
              <div class="card" style="padding:14px;">
                <div class="row-between" style="margin-bottom:6px;">
                  <span class="xs muted" style="font-weight:700; text-transform:uppercase;">Your Half</span>
                  <span class="pill pill-accent">${escapeHtml(r.yourHalf.archetype)}</span>
                </div>
                <p class="small" style="margin:6px 0 10px;">${escapeHtml(r.yourHalf.summary)}</p>
                <div style="display:flex; flex-direction:column; gap:8px;">
                  ${r.yourHalf.receipts.map((rec) => `
                    <div class="receipt-quote">
                      <div>"${escapeHtml(rec.quote)}"</div>
                      <div class="xs muted" style="margin-top:3px;">${escapeHtml(rec.note)}</div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="card" style="padding:14px;">
                <div class="row-between" style="margin-bottom:6px;">
                  <span class="xs muted" style="font-weight:700; text-transform:uppercase;">Her Half</span>
                  <span class="pill pill-success">${escapeHtml(r.herHalf.archetype)}</span>
                </div>
                <p class="small" style="margin:6px 0 10px;">${escapeHtml(r.herHalf.summary)}</p>
                <div style="display:flex; flex-direction:column; gap:8px;">
                  ${r.herHalf.receipts.map((rec) => `
                    <div class="receipt-quote her">
                      <div>"${escapeHtml(rec.quote)}"</div>
                      <div class="xs muted" style="margin-top:3px;">${escapeHtml(rec.note)}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>

            ${r.timeline.phases.length ? `
              <div class="card-soft" style="margin-bottom:14px;">
                <div class="row-between" style="flex-wrap:wrap; margin-bottom:10px;">
                  <strong class="small">Vibe Shift Over Time (Her Warmth)</strong>
                  <span class="pill ${trendLabel.cls}">${trendLabel.text}</span>
                </div>
                <div class="phase-grid">
                  ${r.timeline.phases.map((p) => `
                    <div class="card" style="padding:10px 12px;">
                      <div class="row-between xs" style="margin-bottom:5px;">
                        <strong>${escapeHtml(p.label)}</strong>
                        <span class="muted">${p.herWarmth}/100</span>
                      </div>
                      <div class="progress-track" style="margin-bottom:6px;">
                        <div class="progress-fill ${p.herWarmth >= 60 ? 'good' : p.herWarmth >= 38 ? 'warn' : ''}" style="width:${p.herWarmth}%;"></div>
                      </div>
                      <div class="xs muted">"${escapeHtml(p.sample)}"</div>
                    </div>
                  `).join('')}
                </div>
                ${r.timeline.turningPoint ? `
                  <div class="xs muted" style="margin-top:10px;">
                    <strong>Turning point (${escapeHtml(r.timeline.turningPoint.direction)}):</strong> "${escapeHtml(r.timeline.turningPoint.quote)}" — ${escapeHtml(r.timeline.turningPoint.note)}
                  </div>
                ` : ''}
              </div>
            ` : ''}

            <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">
              ${a.signals.map((s) => `
                <div class="signal-item ${s.tone}">
                  <strong class="small">${escapeHtml(s.title)}</strong>
                  <p class="xs muted" style="margin:3px 0 0;">${escapeHtml(s.detail)}</p>
                </div>
              `).join('')}
            </div>

            <div class="row-wrap">
              <button class="btn btn-primary btn-sm" data-action="open-lesson" data-id="${escapeHtml(a.recommendedLessonId)}">Open Matching Lesson</button>
              <button class="btn btn-sm" data-action="open-sim" data-id="${escapeHtml(a.recommendedSimId)}">Practice Matching Sim</button>
              <button class="btn btn-sm" data-action="copy-coach-prompt">Copy Full Report Prompt</button>
              <button class="btn btn-ghost btn-sm" data-action="save-review-summary">Save Summary</button>
            </div>
          </div>
        ` : ''}

        ${hasInput ? `
          <div class="card">
            <div class="row-between" style="flex-wrap:wrap;">
              <div>
                <h3 class="h3">Optional: Live AI Deep Report & Screenshot Reader (BYOK)</h3>
                <p class="xs muted" style="margin:3px 0 0;">Bring your own Gemini or OpenAI API key to read uploaded screenshots, unpack nuanced subtext in <strong>${reviewMode === 'candid' ? 'Candid Mode' : 'Calm Coach'}</strong> voice, and ask follow-up questions.</p>
              </div>
              <button class="btn btn-sm" data-action="toggle-ai-panel">${reviewAiOpen ? 'Hide Settings' : 'Configure Key'}</button>
            </div>

            ${reviewAiOpen ? `
              <div class="card-soft" style="margin-top:12px;">
                <div class="grid-2" style="margin-bottom:10px;">
                  <div>
                    <label class="xs muted" for="ai-provider-select" style="display:block; margin-bottom:4px;">Provider</label>
                    <select id="ai-provider-select" class="select">
                      <option value="gemini" ${state.aiSettings.provider === 'gemini' ? 'selected' : ''}>Google Gemini (direct browser API + vision)</option>
                      <option value="openai" ${state.aiSettings.provider === 'openai' ? 'selected' : ''}>OpenAI (chat + vision)</option>
                    </select>
                  </div>
                  <div>
                    <label class="xs muted" for="ai-model-input" style="display:block; margin-bottom:4px;">Model</label>
                    <input id="ai-model-input" class="input" type="text" value="${escapeHtml(aiDraftModel)}" />
                  </div>
                </div>

                <label class="xs muted" for="ai-key-input" style="display:block; margin-bottom:4px;">API Key (stored strictly in localStorage; sent only to your selected provider)</label>
                <div class="row" style="flex-wrap:wrap;">
                  <input id="ai-key-input" class="input" style="flex:1; min-width:200px;" type="password" value="${escapeHtml(aiDraftKey)}" placeholder="Paste Gemini or OpenAI API key..." />
                  <button class="btn btn-sm" data-action="save-ai-settings">Save Key</button>
                  ${state.aiSettings.apiKey || aiDraftKey ? '<button class="btn btn-ghost btn-sm" data-action="clear-ai-key">Clear Key</button>' : ''}
                </div>
              </div>
            ` : ''}

            <div class="row-wrap" style="margin-top:12px;">
              <button class="btn btn-primary" data-action="run-live-ai" ${reviewAiLoading ? 'disabled' : ''}>
                ${reviewAiLoading ? 'Writing Full AI Report...' : `Generate ${reviewMode === 'candid' ? 'Candid' : 'Calm'} AI Report${reviewImages.length ? ` (${reviewImages.length} img)` : ''}`}
              </button>
              <span class="xs muted">Direct browser call · zero third-party proxy</span>
            </div>

            ${reviewAiResult ? (
              reviewAiResult.ok ? (
                reviewAiResult.sections ? `
                  <div style="display:flex; flex-direction:column; gap:10px; margin-top:14px;">
                    <div class="card-soft">
                      <strong class="xs muted" style="text-transform:uppercase;">1. What's Really Going On</strong>
                      <p class="small" style="margin:5px 0 0;">${escapeHtml(reviewAiResult.sections.verdict || reviewAiResult.sections.subtext)}</p>
                    </div>
                    <div class="grid-2">
                      <div class="card-soft">
                        <strong class="xs muted" style="text-transform:uppercase;">2. Your Half</strong>
                        <p class="small" style="margin:5px 0 0;">${escapeHtml(reviewAiResult.sections.yourHalf || reviewAiResult.sections.workingAndLeaks)}</p>
                      </div>
                      ${reviewAiResult.sections.herHalf ? `
                        <div class="card-soft">
                          <strong class="xs muted" style="text-transform:uppercase;">3. Her Half</strong>
                          <p class="small" style="margin:5px 0 0;">${escapeHtml(reviewAiResult.sections.herHalf)}</p>
                        </div>
                      ` : ''}
                    </div>
                    ${reviewAiResult.sections.vibeShift ? `
                      <div class="card-soft">
                        <strong class="xs muted" style="text-transform:uppercase;">Vibe Shift Over Time</strong>
                        <p class="small" style="margin:5px 0 0;">${escapeHtml(reviewAiResult.sections.vibeShift)}</p>
                      </div>
                    ` : ''}
                    ${reviewAiResult.sections.receipts && reviewAiResult.sections.receipts.length ? `
                      <div class="card-soft">
                        <strong class="xs muted" style="text-transform:uppercase;">Receipts From The Chat</strong>
                        <div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
                          ${reviewAiResult.sections.receipts.map((rec) => `
                            <div class="receipt-quote">
                              <div>"${escapeHtml(rec.quote)}"</div>
                              ${rec.note ? `<div class="xs muted" style="margin-top:3px;">${escapeHtml(rec.note)}</div>` : ''}
                            </div>
                          `).join('')}
                        </div>
                      </div>
                    ` : ''}
                    ${reviewAiResult.sections.alternativeRead ? `
                      <div class="card-soft">
                        <strong class="xs muted" style="text-transform:uppercase;">Strongest Alternative Explanation</strong>
                        <p class="small" style="margin:5px 0 0;">${escapeHtml(reviewAiResult.sections.alternativeRead)}</p>
                      </div>
                    ` : ''}
                    <div class="card-soft">
                      <strong class="xs muted" style="text-transform:uppercase;">Best Next Move</strong>
                      <p class="small" style="margin:5px 0 0;">${escapeHtml(reviewAiResult.sections.nextMove)}</p>
                    </div>
                    ${reviewAiResult.sections.replies.length ? `
                      <div class="card-soft">
                        <strong class="xs muted" style="text-transform:uppercase;">Tailored Reply Options</strong>
                        <div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
                          ${reviewAiResult.sections.replies.map((rep, idx) => `
                            <div class="row-between" style="gap:10px; padding:9px 11px; border-radius:10px; background:var(--card, #FFFFFF); border:1px solid var(--card-border, #E5DDD0);">
                              <div>
                                <div class="xs muted" style="font-weight:700;">${escapeHtml(rep.label)}</div>
                                <div class="small" style="margin-top:2px;">"${escapeHtml(rep.text)}"</div>
                              </div>
                              <button class="btn btn-sm" data-action="copy-ai-reply" data-idx="${idx}">Copy</button>
                            </div>
                          `).join('')}
                        </div>
                      </div>
                    ` : ''}
                  </div>
                ` : `
                  <div class="card-soft" style="margin-top:14px; white-space:pre-wrap; font-size:14px;">${escapeHtml(reviewAiResult.rawText)}</div>
                `
              ) : `
                <div class="feedback-box alert" style="margin-top:12px;">
                  <strong>Couldn't run live AI read:</strong> ${escapeHtml(reviewAiResult.error)}
                </div>
              `
            ) : ''}

            <div class="divider"></div>
            <div>
              <strong class="small">Ask Orbit About This Chat (BYOK Follow-Up)</strong>
              <p class="xs muted" style="margin:3px 0 8px;">Ask a specific question like "What did she mean by that last text?" or "Should I invite her Thursday or wait?"</p>
              ${reviewQaHistory.length ? `
                <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:10px;">
                  ${reviewQaHistory.map((item) => `
                    <div class="qa-item">
                      <div class="xs muted" style="font-weight:700;">You: ${escapeHtml(item.q)}</div>
                      <div class="small" style="margin-top:4px; white-space:pre-wrap;">${escapeHtml(item.a)}</div>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
              ${reviewQaError ? `<div class="feedback-box alert" style="margin-bottom:8px;">${escapeHtml(reviewQaError)}</div>` : ''}
              <div class="row" style="flex-wrap:wrap;">
                <input id="review-qa-input" class="input" style="flex:1; min-width:200px;" type="text" value="${escapeHtml(reviewQaDraft)}" placeholder="Ask a follow-up question about this chat..." />
                <button class="btn btn-sm btn-primary" data-action="ask-followup" ${reviewQaLoading ? 'disabled' : ''}>${reviewQaLoading ? 'Thinking...' : 'Ask'}</button>
              </div>
            </div>
          </div>
        ` : ''}

        ${state.savedReviews.length ? `
          <div class="card">
            <h3 class="h3" style="margin-bottom:8px;">Saved Review Notes (${state.savedReviews.length})</h3>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${state.savedReviews.slice(0, 5).map((sr) => `
                <div class="card-soft" style="padding:10px 12px;">
                  <div class="row-between">
                    <strong class="small">${escapeHtml(sr.headline)}</strong>
                    <span class="xs muted">${escapeHtml(sr.savedAt)}</span>
                  </div>
                  <p class="xs muted" style="margin:4px 0 0;">${escapeHtml(sr.nextMove)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function render() {
    let viewHtml = '';
    if (activeTab === 'today') viewHtml = renderToday();
    else if (activeTab === 'checkin') viewHtml = renderCheckIn();
    else if (activeTab === 'learn') viewHtml = renderLearn();
    else if (activeTab === 'practice') viewHtml = renderPractice();
    else if (activeTab === 'review') viewHtml = renderReview();

    rootEl.innerHTML = `
      <div class="app-shell">
        <header class="top-header">
          <div class="top-header-inner">
            <div class="brand">
              <div class="brand-mark">O</div>
              <div>
                <div class="brand-name">Orbit</div>
                <div class="brand-sub">Presence Coach</div>
              </div>
            </div>

            <nav class="desktop-nav" aria-label="Main navigation">
              ${NAV_ITEMS.map((item) => `
                <button class="nav-btn ${activeTab === item.id ? 'active' : ''}" data-action="goto" data-tab="${item.id}">
                  ${item.icon}<span>${item.label}</span>
                </button>
              `).join('')}
            </nav>

            <div class="stat-pills">
              <span class="pill pill-accent" title="Daily streak">🔥 ${state.streak}d</span>
              <span class="pill" title="Total XP">${state.xp} XP</span>
            </div>
          </div>
        </header>

        <main class="main-content">${viewHtml}</main>

        <nav class="bottom-nav" aria-label="Mobile navigation">
          ${NAV_ITEMS.map((item) => `
            <button class="nav-btn ${activeTab === item.id ? 'active' : ''}" data-action="goto" data-tab="${item.id}">
              ${item.icon}<span>${item.label}</span>
            </button>
          `).join('')}
        </nav>

        <div id="orbit-toast" class="toast" role="status" aria-live="polite"></div>
      </div>
    `;
  }

  rootEl.addEventListener('change', async (e) => {
    const target = e.target;
    if (target.id === 'ai-provider-select') {
      const provider = target.value === 'openai' ? 'openai' : 'gemini';
      const nextModel = provider === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash';
      aiDraftModel = nextModel;
      state = {
        ...state,
        aiSettings: {
          ...state.aiSettings,
          provider,
          model: nextModel
        }
      };
      persist();
      render();
    } else if (target.id === 'add-bubble-sender') {
      reviewNewBubbleSender = target.value;
    } else if (target.id === 'review-file-input' && target.files && target.files[0]) {
      const file = target.files[0];
      try {
        const text = await file.text();
        const parsed = parseChatFile(text, file.name);
        reviewAiReqSeq += 1;
        reviewAiLoading = false;
        reviewQaLoading = false;
        reviewRawText = text.length > 20000 ? text.slice(0, 20000) : text;
        reviewMessages = parsed.messages;
        reviewShowAllBubbles = false;
        reviewAiResult = null;
        reviewQaHistory = [];
        reviewQaError = '';
        recomputeReview();
        render();
        showToast(parsed.messages.length ? `Imported ${parsed.messages.length} messages (${parsed.detectedFormat})` : 'No messages detected in file');
      } catch {
        showToast('Could not read file');
      }
    } else if (target.id === 'review-img-input' && target.files && target.files.length) {
      const files = Array.from(target.files).slice(0, Math.max(0, 6 - reviewImages.length));
      if (!files.length) {
        showToast('Maximum 6 screenshots attached');
        return;
      }
      const loaded = [];
      for (const file of files) {
        if (!file.type || !file.type.startsWith('image/')) continue;
        const dataUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
          reader.onerror = () => resolve('');
          reader.readAsDataURL(file);
        });
        const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
        if (match) {
          loaded.push({
            mimeType: match[1],
            base64: match[2],
            name: file.name,
            previewUrl: dataUrl
          });
        }
      }
      if (loaded.length) {
        reviewAiReqSeq += 1;
        reviewImages = [...reviewImages, ...loaded].slice(0, 6);
        reviewAiResult = null;
        if (!state.aiSettings.apiKey) reviewAiOpen = true;
        render();
        showToast(`Attached ${loaded.length} screenshot${loaded.length > 1 ? 's' : ''}`);
      }
    }
  });

  rootEl.addEventListener('input', (e) => {
    const target = e.target;
    if (target.id === 'review-raw-input') reviewRawText = target.value;
    else if (target.id === 'review-context-input') reviewContext = target.value;
    else if (target.id === 'add-bubble-text') reviewNewBubbleText = target.value;
    else if (target.id === 'ai-model-input') aiDraftModel = target.value;
    else if (target.id === 'ai-key-input') aiDraftKey = target.value;
    else if (target.id === 'review-qa-input') reviewQaDraft = target.value;
  });

  rootEl.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === 'goto') {
      activeTab = btn.dataset.tab;
      if (activeTab !== 'learn') activeLesson = null;
      if (activeTab !== 'practice') practiceSubMode = 'menu';
      confirmReset = false;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action === 'open-lesson') {
      openLesson(btn.dataset.id);
      return;
    }

    if (action === 'open-sim') {
      openSimulator(btn.dataset.id);
      return;
    }

    if (action === 'start-diag') {
      diagIndex = 0;
      diagAnswers = {};
      diagMode = 'quiz';
      activeTab = 'checkin';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action === 'cancel-diag') {
      diagMode = state.diagnostic ? 'results' : 'intro';
      render();
      return;
    }

    if (action === 'diag-pick') {
      const q = DIAGNOSTIC_QUESTIONS[diagIndex];
      diagAnswers[q.id] = Number(btn.dataset.idx);
      render();
      return;
    }

    if (action === 'diag-prev') {
      if (diagIndex > 0) diagIndex -= 1;
      render();
      return;
    }

    if (action === 'diag-next') {
      if (diagIndex < DIAGNOSTIC_QUESTIONS.length - 1) {
        diagIndex += 1;
        render();
      } else {
        const scoreMap = {};
        for (const q of DIAGNOSTIC_QUESTIONS) {
          const pickedIdx = diagAnswers[q.id];
          scoreMap[q.id] = q.options[pickedIdx]?.score ?? 2;
        }
        const scored = scoreDiagnostic(scoreMap);
        state = {
          ...state,
          previousDiagnostic: state.diagnostic,
          diagnostic: { ...scored, takenAt: new Date().toLocaleDateString() }
        };
        const res = recordActivity(state, { type: 'diagnostic', id: 'checkin', xp: 20 });
        state = res.state;
        persist();
        diagMode = 'results';
        render();
        showToast(res.xpAwarded ? `Momentum profile updated! +${res.xpAwarded} XP` : 'Momentum profile updated!');
      }
      return;
    }

    if (action === 'close-lesson') {
      activeLesson = null;
      render();
      return;
    }

    if (action === 'lesson-d1') {
      lessonDrill1Pick = Number(btn.dataset.idx);
      render();
      return;
    }

    if (action === 'lesson-d2') {
      lessonDrill2Pick = Number(btn.dataset.idx);
      render();
      return;
    }

    if (action === 'lesson-prev') {
      if (lessonStep > 0) lessonStep -= 1;
      render();
      return;
    }

    if (action === 'lesson-next') {
      if (lessonStep < 4) {
        lessonStep += 1;
        if (lessonStep === 4 && activeLesson) {
          const res = recordActivity(state, { type: 'lesson', id: activeLesson.id, xp: 25 });
          state = res.state;
          lessonXpAwarded = res.xpAwarded;
          persist();
        }
        render();
      }
      return;
    }

    if (action === 'pin-lesson-quest' && activeLesson) {
      state = pinQuest(state, activeLesson.quest);
      persist();
      render();
      showToast('Pinned as Today\'s Quest!');
      return;
    }

    if (action === 'pin-default-quest') {
      const l = findLessonById(btn.dataset.lesson);
      state = pinQuest(state, l.quest);
      persist();
      render();
      showToast('Quest pinned for today!');
      return;
    }

    if (action === 'complete-quest') {
      const inp = rootEl.querySelector('#quest-reflection-input');
      const reflection = inp ? inp.value : '';
      const prevXp = state.xp;
      state = completeQuest(state, { reflection });
      const gained = state.xp - prevXp;
      persist();
      render();
      showToast(gained > 0 ? `Quest logged! +${gained} XP` : 'Quest reflection updated!');
      return;
    }

    if (action === 'clear-quest') {
      state = { ...state, activeQuest: null };
      persist();
      render();
      return;
    }

    if (action === 'ask-reset') {
      confirmReset = true;
      render();
      return;
    }

    if (action === 'cancel-reset') {
      confirmReset = false;
      render();
      return;
    }

    if (action === 'confirm-reset') {
      reviewAiReqSeq += 1;
      state = resetState();
      confirmReset = false;
      diagMode = 'intro';
      diagAnswers = {};
      activeLesson = null;
      practiceSubMode = 'menu';
      reviewRawText = '';
      reviewContext = '';
      reviewMessages = [];
      reviewAnalysis = null;
      reviewReport = null;
      reviewImages = [];
      reviewShowAllBubbles = false;
      reviewAiLoading = false;
      reviewAiResult = null;
      reviewQaHistory = [];
      reviewQaDraft = '';
      reviewQaLoading = false;
      reviewQaError = '';
      aiDraftModel = state.aiSettings.model;
      aiDraftKey = '';
      render();
      showToast('Local progress cleared');
      return;
    }

    if (action === 'practice-menu') {
      practiceSubMode = 'menu';
      activeSim = null;
      render();
      return;
    }

    if (action === 'sim-choice' && activeSim) {
      const node = activeSim.nodes[simNodeId];
      const choice = node.choices[Number(btn.dataset.idx)];
      if (!choice) return;
      simThread.push({ sender: 'me', text: choice.text.replace(/^"|"$/g, '') });
      if (choice.reply) simThread.push({ sender: 'her', text: choice.reply });
      simMeters = {
        warmth: clamp(simMeters.warmth + choice.deltas.warmth),
        space: clamp(simMeters.space + choice.deltas.space),
        clarity: clamp(simMeters.clarity + choice.deltas.clarity)
      };
      simLastCoachNote = choice.coachNote;
      simNodeId = choice.nextNode;

      const nextNode = activeSim.nodes[simNodeId];
      if (nextNode && nextNode.terminal) {
        const res = recordActivity(state, {
          type: 'sim',
          id: activeSim.id,
          xp: 30,
          meta: { outcome: nextNode.outcome }
        });
        state = res.state;
        persist();
      }
      render();
      return;
    }

    if (action === 'start-rapid') {
      startRapidFire();
      return;
    }

    if (action === 'rf-pick') {
      const cat = btn.dataset.cat;
      rfPick = cat;
      if (cat === RAPID_FIRE_CARDS[rfIndex].answer) rfScore += 1;
      render();
      return;
    }

    if (action === 'rf-next') {
      if (rfIndex < RAPID_FIRE_CARDS.length - 1) {
        rfIndex += 1;
        rfPick = null;
      } else {
        rfDone = true;
        const res = recordActivity(state, {
          type: 'rapid_fire',
          id: 'rf',
          xp: 20,
          meta: { score: rfScore }
        });
        state = res.state;
        persist();
      }
      render();
      return;
    }

    if (action === 'set-review-mode') {
      reviewMode = btn.dataset.mode === 'candid' ? 'candid' : 'calm';
      recomputeReview();
      render();
      showToast(reviewMode === 'candid' ? 'Switched to Candid Mode' : 'Switched to Calm Coach');
      return;
    }

    if (action === 'del-review-img') {
      const idx = Number(btn.dataset.idx);
      reviewAiReqSeq += 1;
      reviewImages.splice(idx, 1);
      reviewAiResult = null;
      render();
      return;
    }

    if (action === 'toggle-all-bubbles') {
      reviewShowAllBubbles = !reviewShowAllBubbles;
      render();
      return;
    }

    if (action === 'load-sample') {
      const sample = SAMPLE_THREADS.find((s) => s.id === btn.dataset.id);
      if (!sample) return;
      reviewAiReqSeq += 1;
      reviewAiLoading = false;
      reviewQaLoading = false;
      reviewRawText = sample.raw;
      reviewContext = sample.context;
      reviewMessages = parseIMessageText(sample.raw);
      reviewShowAllBubbles = false;
      reviewAiResult = null;
      reviewQaHistory = [];
      reviewQaError = '';
      recomputeReview();
      render();
      showToast('Sample thread loaded');
      return;
    }

    if (action === 'clear-review') {
      reviewAiReqSeq += 1;
      reviewAiLoading = false;
      reviewQaLoading = false;
      reviewRawText = '';
      reviewContext = '';
      reviewMessages = [];
      reviewImages = [];
      reviewShowAllBubbles = false;
      reviewAnalysis = null;
      reviewReport = null;
      reviewAiResult = null;
      reviewQaHistory = [];
      reviewQaDraft = '';
      reviewQaError = '';
      render();
      return;
    }

    if (action === 'parse-review') {
      reviewAiReqSeq += 1;
      reviewAiLoading = false;
      reviewQaLoading = false;
      reviewMessages = parseIMessageText(reviewRawText);
      reviewShowAllBubbles = false;
      reviewAiResult = null;
      reviewQaHistory = [];
      reviewQaError = '';
      recomputeReview();
      render();
      if (!reviewMessages.length && !reviewImages.length) {
        showToast('Paste messages, upload a file, or attach screenshots');
      }
      return;
    }

    if (action === 'flip-bubble') {
      const idx = Number(btn.dataset.idx);
      if (reviewMessages[idx]) {
        reviewAiReqSeq += 1;
        reviewAiLoading = false;
        reviewMessages[idx].sender = reviewMessages[idx].sender === 'me' ? 'her' : 'me';
        reviewAiResult = null;
        recomputeReview();
        render();
      }
      return;
    }

    if (action === 'del-bubble') {
      const idx = Number(btn.dataset.idx);
      reviewAiReqSeq += 1;
      reviewAiLoading = false;
      reviewMessages.splice(idx, 1);
      reviewAiResult = null;
      recomputeReview();
      render();
      return;
    }

    if (action === 'add-bubble') {
      const txt = reviewNewBubbleText.trim();
      if (!txt) return;
      reviewAiReqSeq += 1;
      reviewAiLoading = false;
      reviewMessages.push({ id: `m-add-${Date.now()}`, sender: reviewNewBubbleSender, text: txt });
      reviewNewBubbleText = '';
      reviewAiResult = null;
      recomputeReview();
      render();
      return;
    }

    if (action === 'copy-coach-prompt' && reviewAnalysis) {
      const prompt = buildCoachPrompt(reviewMessages, reviewAnalysis, reviewContext, {
        mode: reviewMode,
        report: reviewReport
      });
      copyText(prompt, 'Full report prompt copied!');
      return;
    }

    if (action === 'save-review-summary' && reviewAnalysis) {
      const entry = {
        headline: reviewReport ? reviewReport.verdict.call : reviewAnalysis.headline,
        nextMove: reviewAnalysis.nextMove,
        savedAt: new Date().toLocaleDateString()
      };
      state = { ...state, savedReviews: [entry, ...state.savedReviews].slice(0, 15) };
      persist();
      render();
      showToast('Summary note saved (raw texts not stored)');
      return;
    }

    if (action === 'toggle-ai-panel') {
      reviewAiOpen = !reviewAiOpen;
      render();
      return;
    }

    if (action === 'save-ai-settings') {
      const prov = rootEl.querySelector('#ai-provider-select')?.value || state.aiSettings.provider;
      const defaultMod = prov === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash';
      const mod = aiDraftModel.trim() || defaultMod;
      const key = aiDraftKey.trim();
      aiDraftModel = mod;
      aiDraftKey = key;
      state = { ...state, aiSettings: { provider: prov, model: mod, apiKey: key } };
      persist();
      render();
      showToast(key ? 'API key saved locally in browser' : 'Settings updated');
      return;
    }

    if (action === 'clear-ai-key') {
      aiDraftKey = '';
      state = { ...state, aiSettings: { ...state.aiSettings, apiKey: '' } };
      persist();
      render();
      showToast('API key cleared from browser');
      return;
    }

    if (action === 'run-live-ai') {
      const prov = state.aiSettings.provider;
      const defaultMod = prov === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash';
      const mod = aiDraftModel.trim() || defaultMod;
      const key = aiDraftKey.trim();
      aiDraftModel = mod;
      aiDraftKey = key;
      state = {
        ...state,
        aiSettings: { provider: prov, model: mod, apiKey: key }
      };
      persist();

      if (!key) {
        reviewAiOpen = true;
        reviewAiResult = { ok: false, error: 'Please paste your API key first to run a live AI report.' };
        render();
        return;
      }

      const reqId = ++reviewAiReqSeq;
      reviewAiLoading = true;
      reviewAiResult = null;
      render();

      const res = await runLiveAiReview({
        provider: state.aiSettings.provider,
        model: state.aiSettings.model,
        apiKey: state.aiSettings.apiKey,
        messages: reviewMessages.map((m) => ({ ...m })),
        analysis: reviewAnalysis,
        report: reviewReport,
        images: reviewImages.map(({ mimeType, base64, name }) => ({ mimeType, base64, name })),
        mode: reviewMode,
        context: reviewContext
      });
      if (reqId !== reviewAiReqSeq) return;
      reviewAiLoading = false;
      reviewAiResult = res;
      render();
      return;
    }

    if (action === 'ask-followup') {
      const q = reviewQaDraft.trim();
      if (!q) {
        reviewQaError = 'Type a question about this chat first.';
        render();
        return;
      }
      const prov = state.aiSettings.provider;
      const defaultMod = prov === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash';
      const mod = aiDraftModel.trim() || defaultMod;
      const key = aiDraftKey.trim();
      if (!key) {
        reviewAiOpen = true;
        reviewQaError = 'Paste your Gemini or OpenAI API key in Settings above to ask follow-up questions.';
        render();
        return;
      }
      state = { ...state, aiSettings: { provider: prov, model: mod, apiKey: key } };
      persist();

      const reqId = ++reviewAiReqSeq;
      reviewQaLoading = true;
      reviewQaError = '';
      render();

      const res = await askChatFollowUp({
        provider: state.aiSettings.provider,
        model: state.aiSettings.model,
        apiKey: state.aiSettings.apiKey,
        messages: reviewMessages.map((m) => ({ ...m })),
        images: reviewImages.map(({ mimeType, base64, name }) => ({ mimeType, base64, name })),
        history: reviewQaHistory.map((h) => ({ ...h })),
        question: q,
        mode: reviewMode,
        context: reviewContext
      });
      if (reqId !== reviewAiReqSeq) return;
      reviewQaLoading = false;
      if (res.ok) {
        reviewQaHistory = [...reviewQaHistory, { q, a: res.answer }];
        reviewQaDraft = '';
      } else {
        reviewQaError = res.error;
      }
      render();
      return;
    }

    if (action === 'copy-ai-reply' && reviewAiResult?.sections?.replies) {
      const rep = reviewAiResult.sections.replies[Number(btn.dataset.idx)];
      if (rep) copyText(rep.text, 'Reply copied!');
    }
  });

  render();
}
