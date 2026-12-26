const NOISE_PATTERNS = [
  /^(?:not\s+)?delivered$/i,
  /^read(?:\s+(?:today|yesterday|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun|\d{1,2}:\d{2}(?:\s*(?:am|pm))?|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+\d{1,2}(?:,?\s+\d{4})?(?:,?\s*(?:at\s+)?\d{1,2}:\d{2}\s*(?:am|pm)?)?))?$/i,
  /^imessage$/i,
  /^text message$/i,
  /^sms$/i,
  /^(?:today|yesterday)$/i,
  /^(?:today|yesterday|mon|tue|wed|thu|fri|sat|sun|monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?:,?\s+(?:at\s+)?)?\d{1,2}:\d{2}\s*(?:am|pm)?$/i,
  /^\d{1,2}:\d{2}\s*(?:am|pm)$/i,
  /^(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+\d{1,2}(?:,?\s+\d{4})?(?:,?\s*(?:at\s+)?\d{1,2}:\d{2}\s*(?:am|pm)?)?$/i,
  /^(?:loved|liked|disliked|laughed at|emphasized|questioned)\s+[“"].+[”"]$/i,
  /^(?:me|her|she|i|myself|you|friend)\s*:\s*$/i
];

const NON_SPEAKER_PREFIXES = new Set([
  'plan', 'note', 'tip', 'update', 'context', 'subject', 'reminder', 'ps', 're', 'fyi', 'btw', 'tldr'
]);

const HEDGING_PATTERNS = [
  { label: 'no worries if not', regex: /\bno worries if\b|\bno pressure\b/i },
  { label: 'totally fine if busy', regex: /\btotally fine if\b|\bcompletely fine if\b|\bif you(?:'re| are) (?:super )?busy\b/i },
  { label: 'sorry to bother / bug', regex: /\bsorry to (?:bother|bug|annoy)\b|\bsorry random\b/i },
  { label: 'just checking in', regex: /\bjust checking\b|\bjust wanted to see\b/i },
  { label: 'whenever / up to you', regex: /\bwhenever you(?:'re| are) free\b|\btotally up to you\b|\bwhatever you want\b/i }
];

const FIZZLE_REGEX = /^(haha+|hahaha+|lol+|lmao+|yeah+|yep+|yup+|true+|nice+|cool+|for sure|same|ok+|okay|k|bet|word|sounds good|haha yeah|yeah haha|haha nice|lol yeah|haha true|it was (?:pretty )?good|haha yeah it was (?:pretty )?good)[\s!.?😂😅]*$/i;

const WARM_CONFIRM_REGEX = /\b(see you|can't wait|cant wait|deal|i'm in|im in|down|awesome|perfect|love|miss|yay|yes|excited|looking forward)\b|[!?😊🙌❤️🔥🥰✨]/i;

function isMetadataNoise(line) {
  return NOISE_PATTERNS.some((p) => p.test(line));
}

function countWords(text) {
  const cleaned = String(text || '').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

function redactSecret(text, secret) {
  let out = String(text || '');
  if (!secret) return out;
  const variants = [secret, encodeURIComponent(secret)];
  for (const v of variants) {
    if (v) out = out.split(v).join('[REDACTED]');
  }
  return out;
}

export function parseIMessageText(rawText) {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !isMetadataNoise(l));

  const messages = [];
  let nextAlternating = 'me';
  const namedSpeakers = new Map();

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const meMatch = line.match(/^(?:me|i|myself|you)\s*:\s*(.+)$/i);
    const herMatch = line.match(/^(?:her|she|them|friend)\s*:\s*(.+)$/i);
    const genericNameMatch = !meMatch && !herMatch ? line.match(/^([A-Z][a-z]{1,15})\s*:\s*(.+)$/) : null;

    let sender = nextAlternating;
    let text = line;

    if (meMatch) {
      sender = 'me';
      text = meMatch[1].trim();
      nextAlternating = 'her';
    } else if (herMatch) {
      sender = 'her';
      text = herMatch[1].trim();
      nextAlternating = 'me';
    } else if (genericNameMatch && !NON_SPEAKER_PREFIXES.has(genericNameMatch[1].toLowerCase())) {
      const key = genericNameMatch[1].toLowerCase();
      if (!namedSpeakers.has(key)) {
        const assigned = namedSpeakers.size === 0 ? 'me' : 'her';
        namedSpeakers.set(key, assigned);
      }
      sender = namedSpeakers.get(key);
      text = genericNameMatch[2].trim();
      nextAlternating = sender === 'me' ? 'her' : 'me';
    } else {
      nextAlternating = sender === 'me' ? 'her' : 'me';
    }

    if (text) {
      messages.push({ id: `m-${i}-${messages.length}`, sender, text });
    }
  }

  return messages;
}

export function analyzeConversation(messages = [], context = '') {
  const safeMsgs = Array.isArray(messages) ? messages.filter((m) => m && m.text && m.text.trim()) : [];
  let meMsgs = 0;
  let herMsgs = 0;
  let meWords = 0;
  let herWords = 0;
  let meQuestions = 0;
  let herQuestions = 0;

  let currentMeStreak = 0;
  let maxDoubleTextStreak = 0;
  let doubleTextEpisodes = 0;
  const hedgingSet = new Set();

  for (const m of safeMsgs) {
    const w = countWords(m.text);
    const hasQ = /\?/.test(m.text);
    if (m.sender === 'me') {
      meMsgs += 1;
      meWords += w;
      if (hasQ) meQuestions += 1;
      currentMeStreak += 1;
      if (currentMeStreak === 2) doubleTextEpisodes += 1;
      if (currentMeStreak > maxDoubleTextStreak) maxDoubleTextStreak = currentMeStreak;
      for (const h of HEDGING_PATTERNS) {
        if (h.regex.test(m.text)) hedgingSet.add(h.label);
      }
    } else {
      herMsgs += 1;
      herWords += w;
      if (hasQ) herQuestions += 1;
      currentMeStreak = 0;
    }
  }

  const hasBothSides = meMsgs > 0 && herMsgs > 0;
  const investmentRatio = hasBothSides && herWords > 0
    ? Number((meWords / herWords).toFixed(2))
    : meWords >= 15 && herWords === 0 ? 3.0 : 1.0;

  const hedgingHits = Array.from(hedgingSet);

  let endingState = 'high_note';
  if (safeMsgs.length > 0) {
    const last = safeMsgs[safeMsgs.length - 1];
    const lastWords = countWords(last.text);
    if (last.sender === 'me' && currentMeStreak >= 2) {
      endingState = 'unanswered_me';
    } else if (
      last.sender === 'her' &&
      (FIZZLE_REGEX.test(last.text) || (lastWords <= 2 && !WARM_CONFIRM_REGEX.test(last.text)))
    ) {
      endingState = 'fizzle';
    } else if (last.sender === 'me') {
      endingState = 'her_turn';
    } else {
      endingState = 'high_note';
    }
  }

  const signals = [];

  if (investmentRatio >= 1.8 && (hasBothSides || meWords >= 15)) {
    signals.push({
      tone: 'alert',
      title: `Heavy investment skew (${investmentRatio}x more words from you)`,
      detail: `You wrote ${meWords} word${meWords === 1 ? '' : 's'} vs. her ${herWords}. Writing much longer blocks than she sends makes the thread feel tilted and removes natural space.`
    });
  } else if (investmentRatio >= 0.65 && investmentRatio <= 1.55 && hasBothSides) {
    signals.push({
      tone: 'good',
      title: `Balanced word rhythm (${investmentRatio}x ratio)`,
      detail: `Your message length (${meWords} words) closely matches hers (${herWords} words)—relaxed and easy to read.`
    });
  }

  if (maxDoubleTextStreak >= 2) {
    signals.push({
      tone: maxDoubleTextStreak >= 3 ? 'alert' : 'warn',
      title: `${maxDoubleTextStreak}-message streak without a reply`,
      detail: 'Stacking multiple texts in a row removes breathing room and can make a fun thread feel slightly pressured.'
    });
  }

  if (hedgingHits.length > 0) {
    signals.push({
      tone: 'warn',
      title: `Over-hedging detected (${hedgingHits.join(', ')})`,
      detail: 'Phrases like "no worries if not" or "totally fine if busy" quietly undercut your confidence. State invites warmly once and trust her answer.'
    });
  }

  if (meQuestions >= 2 && herQuestions === 0) {
    signals.push({
      tone: 'warn',
      title: `One-sided curiosity (${meQuestions} questions from you, 0 from her)`,
      detail: 'You are carrying the conversational curiosity right now. Step back from interviewing so she has room to ask about *your* week.'
    });
  } else if (herQuestions >= 1) {
    signals.push({
      tone: 'good',
      title: `Mutual curiosity (${herQuestions} question${herQuestions > 1 ? 's' : ''} from her)`,
      detail: 'She is actively asking back—an encouraging sign of real engagement.'
    });
  }

  if (endingState === 'fizzle') {
    signals.push({
      tone: 'warn',
      title: 'Thread ended on a cool/dry beat',
      detail: 'Her last message is short/closing ("haha yeah" style). Trying to rescue it right now usually flattens momentum—let it rest and re-engage later with a fresh spark.'
    });
  } else if (endingState === 'unanswered_me') {
    signals.push({
      tone: 'alert',
      title: 'Unanswered multi-text burst at the end',
      detail: 'The ball is already firmly in her court. Sending another text right now will reduce pull—put the phone away and enjoy your own plans.'
    });
  } else if (endingState === 'high_note' && safeMsgs.length >= 2) {
    signals.push({
      tone: 'good',
      title: 'Strong warm ending energy',
      detail: 'The thread finished with genuine warmth or enthusiasm—a great spot to either lock a specific plan or close cleanly on a smile.'
    });
  }

  let primaryPillar = 'moments';
  let headline = 'Balanced foundation—time to add a distinct 1-on-1 spark.';
  let nextMove = 'Keep your own rhythm warm, skip generic check-ins, and propose one specific, fun 1-on-1 plan you genuinely want to do.';
  let recommendedLessonId = 'moments-1';
  let recommendedSimId = 'sim-upgrade';

  if (maxDoubleTextStreak >= 3 || endingState === 'unanswered_me') {
    primaryPillar = 'rhythm';
    headline = 'Pause chasing—give the thread real breathing room.';
    nextMove = 'Do not send another follow-up right now. Focus on your own week for 2–3 days so she has space to notice the quiet and reach out.';
    recommendedLessonId = 'rhythm-3';
    recommendedSimId = 'sim-last-minute';
  } else if (endingState === 'fizzle') {
    primaryPillar = 'peak_end';
    headline = 'Let this thread rest—next time, exit right after the laugh.';
    nextMove = 'Skip replying to a dry closing line. Let a few days pass naturally, then reach out only when you have a fun specific callback or concrete 1-on-1 invite.';
    recommendedLessonId = 'peak_end-2';
    recommendedSimId = 'sim-fizzle';
  } else if (investmentRatio >= 1.8 || (meQuestions >= 2 && herQuestions === 0)) {
    primaryPillar = 'reciprocity';
    headline = 'You are carrying most of the momentum right now.';
    nextMove = 'Pull back to 50/50 energy: keep replies closer to her length, drop extra follow-up questions, and leave space for her to initiate the next ping.';
    recommendedLessonId = 'reciprocity-1';
    recommendedSimId = 'sim-reciprocity';
  } else if (hedgingHits.length > 0) {
    primaryPillar = 'moments';
    headline = 'Drop the disclaimers—your invite is stronger without hedging.';
    nextMove = 'Next time you suggest seeing her, name one specific spot and day warmly without adding "no worries if you\'re busy."';
    recommendedLessonId = 'moments-1';
    recommendedSimId = 'sim-upgrade';
  } else if (endingState === 'high_note' && herQuestions >= 1) {
    primaryPillar = 'reciprocity';
    headline = 'Real warmth and reciprocity are showing up here.';
    nextMove = 'Match her warm energy, keep your plans grounded, and convert this spark into a fun 1-on-1 hangout (or exit warm so anticipation builds).';
    recommendedLessonId = 'reciprocity-3';
    recommendedSimId = 'sim-reciprocity';
  }

  return {
    counts: { meMsgs, herMsgs, meWords, herWords, meQuestions, herQuestions },
    investmentRatio,
    maxDoubleTextStreak,
    doubleTextEpisodes,
    endingState,
    hedgingHits,
    primaryPillar,
    headline,
    signals,
    nextMove,
    recommendedLessonId,
    recommendedSimId,
    context: String(context || '').trim()
  };
}

export function buildCoachPrompt(messages = [], analysis, context = '') {
  const transcript = messages
    .map((m) => `${m.sender === 'me' ? 'Me' : 'Her'}: ${m.text}`)
    .join('\n');

  const ctxLine = context ? `Context: ${context}\n` : '';
  const summaryLines = analysis
    ? [
        `- Investment ratio (Me:Her words): ${analysis.investmentRatio}x (${analysis.counts.meWords} vs ${analysis.counts.herWords} words)`,
        `- Max consecutive texts from Me: ${analysis.maxDoubleTextStreak}`,
        `- Questions asked (Me vs Her): ${analysis.counts.meQuestions} vs ${analysis.counts.herQuestions}`,
        `- Ending state: ${analysis.endingState}`,
        `- Hedging phrases spotted: ${analysis.hedgingHits.length ? analysis.hedgingHits.join(', ') : 'none'}`
      ].join('\n')
    : '';

  return [
    'You are Orbit, a warm, honest, grounded communication coach helping someone build genuine romantic momentum with a close female friend.',
    'STRICT PHILOSOPHY: Zero manipulation, zero fake ghosting, zero jealousy tricks, zero negging—no mind games. Focus on healthy space, Peak-End timing, memorable warmth, and honest reciprocity.',
    '',
    ctxLine + 'On-device pattern snapshot:',
    summaryLines,
    '',
    'Conversation transcript:',
    transcript,
    '',
    'Give me a candid, compassionate review with:',
    '1. Honest Subtext & Vibe Read (including whether interest looks mutual or lukewarm)',
    '2. What Is Working vs. What Is Leaking Pull',
    '3. Best Next Move (reply now, wrap up warm, or give space)',
    '4. 2–3 Natural Reply Options (or a "Do Not Text Right Now" plan if space is best)'
  ].join('\n');
}

function tryExtractJson(text) {
  const trimmed = String(text || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    const parsed = JSON.parse(candidate);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && (typeof parsed.subtext === 'string' || typeof parsed.nextMove === 'string')) {
      return {
        subtext: typeof parsed.subtext === 'string' ? parsed.subtext : '',
        workingAndLeaks: typeof parsed.workingAndLeaks === 'string' ? parsed.workingAndLeaks : '',
        nextMove: typeof parsed.nextMove === 'string' ? parsed.nextMove : '',
        replies: Array.isArray(parsed.replies)
          ? parsed.replies
              .map((r) => {
                if (typeof r === 'string' && r.trim()) return { label: 'Option', text: r.trim() };
                if (r && typeof r === 'object' && typeof r.text === 'string' && r.text.trim()) {
                  return { label: typeof r.label === 'string' && r.label.trim() ? r.label.trim() : 'Option', text: r.text.trim() };
                }
                return null;
              })
              .filter(Boolean)
          : []
      };
    }
  } catch {
    return null;
  }
  return null;
}

export async function runLiveAiReview({
  provider = 'gemini',
  model = '',
  apiKey = '',
  messages = [],
  analysis = null,
  context = '',
  fetchImpl = globalThis.fetch,
  timeoutMs = 25000
}) {
  const key = String(apiKey || '').trim();
  if (!key) {
    return { ok: false, error: 'Please paste your API key first to run a live AI tone read.' };
  }
  if (!messages.length) {
    return { ok: false, error: 'Paste at least one message before running a review.' };
  }
  if (typeof fetchImpl !== 'function') {
    return { ok: false, error: 'Browser fetch is unavailable in this environment.' };
  }

  const prompt = [
    buildCoachPrompt(messages, analysis, context),
    '',
    'Return ONLY valid JSON with this exact shape:',
    '{"subtext":"...","workingAndLeaks":"...","nextMove":"...","replies":[{"label":"...","text":"..."}]}'
  ].join('\n');

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller && timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    let rawModelText = '';

    if (provider === 'openai') {
      const chosenModel = (typeof model === 'string' ? model.trim() : '') || 'gpt-4o-mini';
      const opts = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`
        },
        body: JSON.stringify({
          model: chosenModel,
          temperature: 0.6,
          messages: [
            { role: 'system', content: 'You are Orbit, a grounded, anti-manipulation social coach. Output JSON only.' },
            { role: 'user', content: prompt }
          ]
        })
      };
      if (controller) opts.signal = controller.signal;
      const res = await fetchImpl('https://api.openai.com/v1/chat/completions', opts);

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = redactSecret(data?.error?.message || `HTTP ${res.status} from OpenAI`, key);
        return { ok: false, error: `OpenAI error (${res.status}): ${msg}` };
      }
      rawModelText = data?.choices?.[0]?.message?.content || '';
    } else {
      const chosenModel = (typeof model === 'string' ? model.trim() : '') || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chosenModel)}:generateContent?key=${encodeURIComponent(key)}`;
      const opts = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.6 }
        })
      };
      if (controller) opts.signal = controller.signal;
      const res = await fetchImpl(url, opts);

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = redactSecret(data?.error?.message || `HTTP ${res.status} from Gemini`, key);
        return { ok: false, error: `Gemini error (${res.status}): ${msg}` };
      }
      rawModelText = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n') || '';
    }

    if (!rawModelText.trim()) {
      return { ok: false, error: 'The model returned an empty response. Please try again.' };
    }

    const sections = tryExtractJson(rawModelText);
    if (sections) {
      return { ok: true, sections, rawText: rawModelText };
    }
    return { ok: true, rawText: rawModelText.trim() };
  } catch (err) {
    const safeMsg = err?.name === 'AbortError'
      ? 'Request timed out'
      : redactSecret(err?.message || 'request failed', key);
    return {
      ok: false,
      error: `Network or CORS error calling ${provider}: ${safeMsg}. You can still use the 1-click Copy Coach Prompt button above.`
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
