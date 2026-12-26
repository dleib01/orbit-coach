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

const STOP_WORDS = new Set([
  'about', 'after', 'again', 'also', 'always', 'around', 'back', 'because', 'been', 'before',
  'being', 'both', 'came', 'come', 'could', 'doing', 'done', 'down', 'even', 'ever', 'feel',
  'fine', 'from', 'good', 'gonna', 'gotta', 'great', 'haha', 'hahaha', 'have', 'here', 'hope',
  'into', 'just', 'know', 'last', 'later', 'like', 'little', 'lmao', 'long', 'look', 'make',
  'maybe', 'more', 'much', 'need', 'next', 'nice', 'night', 'okay', 'only', 'other', 'over',
  'pretty', 'really', 'right', 'said', 'same', 'some', 'soon', 'sorry', 'still', 'sure',
  'take', 'talk', 'than', 'thank', 'thanks', 'that', 'their', 'them', 'then', 'there', 'they',
  'thing', 'think', 'this', 'though', 'time', 'today', 'told', 'tomorrow', 'tonight', 'totally',
  'very', 'want', 'week', 'well', 'were', 'what', 'when', 'where', 'which', 'while', 'will',
  'with', 'work', 'would', 'yeah', 'your', 'youre'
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

const WARMTH_CUES_REGEX = /\b(haha+|lol|lmao|love|awesome|amazing|excited|miss|fun|can't wait|cant wait|ooh|yay|definitely|totally|deal|yes+|sounds great)\b|[!😂😊🙌❤️🔥🥰✨]/gi;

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

function parseTimestampMs(raw) {
  const str = String(raw || '').trim().replace(/^\[|\]$/g, '').trim();
  if (!str) return null;

  // Handle MM/DD/YY, HH:MM(:SS) AM/PM (WhatsApp)
  const usShort = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (usShort) {
    let [, mo, day, yr, hr, min, sec = '0', ap] = usShort;
    let year = Number(yr);
    if (year < 100) year += 2000;
    let hour = Number(hr);
    if (ap) {
      const upper = ap.toUpperCase();
      if (upper === 'PM' && hour < 12) hour += 12;
      if (upper === 'AM' && hour === 12) hour = 0;
    }
    const ms = Date.UTC(year, Number(mo) - 1, Number(day), hour, Number(min), Number(sec));
    return Number.isFinite(ms) ? ms : null;
  }

  // Handle ISO-like YYYY-MM-DD HH:MM(:SS)
  const isoLike = str.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (isoLike) {
    const [, y, m, d, hr, min, sec = '0'] = isoLike;
    const ms = Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hr), Number(min), Number(sec));
    return Number.isFinite(ms) ? ms : null;
  }

  const parsed = Date.parse(str);
  return Number.isFinite(parsed) ? parsed : null;
}

function resolveSpeakerName(rawName, namedSpeakers) {
  const cleaned = String(rawName || '').trim();
  if (/^(?:me|i|myself|you)$/i.test(cleaned)) return 'me';
  if (/^(?:her|she|them|friend)$/i.test(cleaned)) return 'her';
  const key = cleaned.toLowerCase();
  if (!namedSpeakers.has(key)) {
    // If "me" hasn't been explicitly used yet, first distinct name becomes 'me', second becomes 'her'
    const assigned = namedSpeakers.size === 0 ? 'me' : 'her';
    namedSpeakers.set(key, assigned);
  }
  return namedSpeakers.get(key);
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

    // Check WhatsApp / timestamped line formats first:
    // [12/20/26, 8:00:00 PM] Name: Message
    // 12/20/26, 8:00 PM - Name: Message
    // [2026-12-20 18:00] Name: Message
    const tsBracket = line.match(/^\[([^\]]+)\]\s+([^:]{1,32}):\s*(.+)$/);
    const tsDash = !tsBracket ? line.match(/^(\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM)?)\s*[-–]\s*([^:]{1,32}):\s*(.+)$/i) : null;
    const tsMatch = tsBracket || tsDash;

    if (tsMatch) {
      const tsMs = parseTimestampMs(tsMatch[1]);
      const rawSpeaker = tsMatch[2].trim();
      const body = tsMatch[3].trim();
      if (body && !/^<media omitted>$/i.test(body)) {
        const sender = resolveSpeakerName(rawSpeaker, namedSpeakers);
        if (sender === 'me' && !/^(?:me|i|myself|you)$/i.test(rawSpeaker)) {
          // already mapped
        } else if (/^(?:me|i|myself|you)$/i.test(rawSpeaker)) {
          namedSpeakers.set('__explicit_me__', 'me');
        }
        nextAlternating = sender === 'me' ? 'her' : 'me';
        const msg = { id: `m-${i}-${messages.length}`, sender, text: body };
        if (tsMs !== null) msg.timestampMs = tsMs;
        messages.push(msg);
      }
      continue;
    }

    const meMatch = line.match(/^(?:me|i|myself|you)\s*:\s*(.+)$/i);
    const herMatch = line.match(/^(?:her|she|them|friend)\s*:\s*(.+)$/i);
    const genericNameMatch = !meMatch && !herMatch ? line.match(/^([A-Z][a-z]{1,15})\s*:\s*(.+)$/) : null;

    let sender = nextAlternating;
    let text = line;

    if (meMatch) {
      sender = 'me';
      text = meMatch[1].trim();
      namedSpeakers.set('__explicit_me__', 'me');
      nextAlternating = 'her';
    } else if (herMatch) {
      sender = 'her';
      text = herMatch[1].trim();
      nextAlternating = 'me';
    } else if (genericNameMatch && !NON_SPEAKER_PREFIXES.has(genericNameMatch[1].toLowerCase())) {
      sender = resolveSpeakerName(genericNameMatch[1], namedSpeakers);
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

function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

export function parseChatFile(content, filename = '') {
  const raw = String(content || '');
  const isCsvName = /\.csv$/i.test(filename);
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);

  if (lines.length >= 2) {
    const firstCols = parseCsvLine(lines[0]).map((c) => c.toLowerCase());
    const dateIdx = firstCols.findIndex((c) => /date|time|timestamp/.test(c));
    const senderIdx = firstCols.findIndex((c) => /sender|from|author|name|who|is_from_me/.test(c));
    const textIdx = firstCols.findIndex((c) => /message|text|body|content/.test(c));

    if ((isCsvName || (senderIdx !== -1 && textIdx !== -1)) && textIdx !== -1) {
      const namedSpeakers = new Map();
      const messages = [];
      for (let i = 1; i < lines.length; i += 1) {
        const cols = parseCsvLine(lines[i]);
        const body = (cols[textIdx] || '').trim();
        if (!body || isMetadataNoise(body)) continue;
        const rawSender = senderIdx !== -1 ? (cols[senderIdx] || '').trim() : '';
        let sender = 'her';
        if (rawSender === '1' || /^true$/i.test(rawSender)) sender = 'me';
        else if (rawSender === '0' || /^false$/i.test(rawSender)) sender = 'her';
        else if (rawSender) sender = resolveSpeakerName(rawSender, namedSpeakers);
        const msg = { id: `csv-${i}-${messages.length}`, sender, text: body };
        if (dateIdx !== -1 && cols[dateIdx]) {
          const tsMs = parseTimestampMs(cols[dateIdx]);
          if (tsMs !== null) msg.timestampMs = tsMs;
        }
        messages.push(msg);
      }
      return { messages, detectedFormat: 'csv' };
    }
  }

  return { messages: parseIMessageText(raw), detectedFormat: 'text' };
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

function scoreMessageWarmth(text) {
  const words = countWords(text);
  const cues = (String(text || '').match(WARMTH_CUES_REGEX) || []).length;
  const hasQ = /\?/.test(text) ? 1 : 0;
  const isFizzle = FIZZLE_REGEX.test(text) ? 1 : 0;
  if (isFizzle) return 18;
  const base = Math.min(45, words * 4.5) + Math.min(35, cues * 14) + hasQ * 20;
  return Math.max(15, Math.min(100, Math.round(base)));
}

function extractSharedWords(messages) {
  const meWords = new Map();
  const herWords = new Map();
  for (const m of messages) {
    const tokens = String(m.text || '')
      .toLowerCase()
      .replace(/[^a-z'\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
    const target = m.sender === 'me' ? meWords : herWords;
    for (const t of tokens) {
      target.set(t, (target.get(t) || 0) + 1);
    }
  }
  const shared = [];
  for (const [w, mc] of meWords.entries()) {
    if (herWords.has(w)) {
      shared.push({ word: w, total: mc + herWords.get(w) });
    }
  }
  shared.sort((a, b) => b.total - a.total);
  return shared.slice(0, 6).map((s) => s.word);
}

function quoteTrim(text, maxLen = 96) {
  const clean = String(text || '').trim();
  return clean.length > maxLen ? `${clean.slice(0, maxLen - 1)}…` : clean;
}

export function buildFullChatReport(messages = [], analysis = null, { mode = 'calm', context = '' } = {}) {
  const safeMsgs = Array.isArray(messages) ? messages.filter((m) => m && m.text && m.text.trim()) : [];
  const a = analysis || analyzeConversation(safeMsgs, context);
  const candid = mode === 'candid';

  const totalMsgs = Math.max(1, a.counts.meMsgs + a.counts.herMsgs);
  const totalWords = Math.max(1, a.counts.meWords + a.counts.herWords);
  const meMsgPct = Math.round((a.counts.meMsgs / totalMsgs) * 100);
  const herMsgPct = 100 - meMsgPct;
  const meWordPct = Math.round((a.counts.meWords / totalWords) * 100);
  const herWordPct = 100 - meWordPct;

  // Initiation & reply tempo from timestamps (if >= 2 timestamped messages)
  const timestamped = safeMsgs.filter((m) => typeof m.timestampMs === 'number' && Number.isFinite(m.timestampMs));
  const hasTimestamps = timestamped.length >= 2;
  let meSessions = 0;
  let herSessions = 0;
  const meReplyMins = [];
  const herReplyMins = [];

  if (hasTimestamps) {
    const GAP_MS = 4 * 60 * 60 * 1000; // 4-hour quiet gap starts a new session
    const MAX_REPLY_MS = 12 * 60 * 60 * 1000;
    let prev = null;
    for (const m of timestamped) {
      if (!prev || m.timestampMs - prev.timestampMs >= GAP_MS) {
        if (m.sender === 'me') meSessions += 1;
        else herSessions += 1;
      } else if (m.sender !== prev.sender && m.timestampMs > prev.timestampMs && m.timestampMs - prev.timestampMs <= MAX_REPLY_MS) {
        const mins = Math.round((m.timestampMs - prev.timestampMs) / 60000);
        if (m.sender === 'me') meReplyMins.push(mins);
        else herReplyMins.push(mins);
      }
      prev = m;
    }
  } else if (safeMsgs.length > 0) {
    if (safeMsgs[0].sender === 'me') meSessions = 1;
    else herSessions = 1;
  }

  const avg = (arr) => (arr.length ? Math.round(arr.reduce((s, n) => s + n, 0) / arr.length) : null);
  const avgMeReplyMin = avg(meReplyMins);
  const avgHerReplyMin = avg(herReplyMins);

  // Receipts for Your Half
  const yourReceipts = [];
  const meMsgsList = safeMsgs.filter((m) => m.sender === 'me');
  const herMsgsList = safeMsgs.filter((m) => m.sender === 'her');

  for (const m of meMsgsList) {
    if (yourReceipts.length < 3 && HEDGING_PATTERNS.some((h) => h.regex.test(m.text))) {
      yourReceipts.push({
        quote: quoteTrim(m.text),
        note: candid
          ? 'You pre-apologized for asking a totally normal question. Drop the disclaimer.'
          : 'Hedging softens your confidence—state the invite once warmly and let it stand.'
      });
    }
  }
  if (a.maxDoubleTextStreak >= 2 && yourReceipts.length < 3) {
    let run = [];
    for (const m of safeMsgs) {
      if (m.sender === 'me') {
        run.push(m);
        if (run.length >= 2) {
          yourReceipts.push({
            quote: quoteTrim(run[run.length - 1].text),
            note: candid
              ? `Message #${run.length} in a row before she even replied—give her phone a second to miss you.`
              : `Consecutive follow-up (#${run.length} in a row) reduces breathing room.`
          });
          break;
        }
      } else {
        run = [];
      }
    }
  }
  if (yourReceipts.length === 0 && meMsgsList.length > 0) {
    const longestMe = [...meMsgsList].sort((x, y) => countWords(y.text) - countWords(x.text))[0];
    yourReceipts.push({
      quote: quoteTrim(longestMe.text),
      note: candid
        ? 'Your most invested text in this stretch—clean when matched, risky if she answers in two words.'
        : 'Your highest-investment message here—good anchor for checking length balance.'
    });
  }

  // Receipts for Her Half
  const herReceipts = [];
  if (herMsgsList.length > 0) {
    const warmestHer = [...herMsgsList].sort((x, y) => scoreMessageWarmth(y.text) - scoreMessageWarmth(x.text))[0];
    if (scoreMessageWarmth(warmestHer.text) >= 50) {
      herReceipts.push({
        quote: quoteTrim(warmestHer.text),
        note: candid
          ? 'Actual spark right here—notice what energy you brought right before she sent this.'
          : 'High-warmth reply showing genuine engagement in this moment.'
      });
    }
    const dryHer = herMsgsList.find((m) => FIZZLE_REGEX.test(m.text));
    if (dryHer && herReceipts.length < 3) {
      herReceipts.push({
        quote: quoteTrim(dryHer.text),
        note: candid
          ? 'Polite exit ramp. Do not try to resuscitate a "haha yeah" text.'
          : 'Short closing reply—best left to rest rather than pushing another topic.'
      });
    }
    if (herReceipts.length === 0) {
      herReceipts.push({
        quote: quoteTrim(herMsgsList[herMsgsList.length - 1].text),
        note: candid
          ? 'Her latest tone snapshot—steady, not overwhelmed, not chasing either.'
          : 'Her most recent tone signal in this thread.'
      });
    }
  }

  // Your Half Archetype & Summary
  let yourArchetype = 'The Grounded Anchor';
  let yourSummary = candid
    ? 'Honestly? Pretty composed. You are not flooding her phone or begging for attention—now it is about making your 1-on-1 invites vivid enough to look forward to.'
    : 'Your pacing looks steady and respectful. Your biggest upside is adding playful specificity so hangouts feel distinct.';
  if (a.maxDoubleTextStreak >= 2 || a.investmentRatio >= 1.8) {
    yourArchetype = candid ? 'The Over-Invested Closer' : 'The High-Effort Pursuer';
    yourSummary = candid
      ? `You are doing ${meWordPct}% of the talking and double-texting before she even gets a chance to wonder what you are up to. You care a lot—it is just leaking out as extra words instead of cool confidence.`
      : `You are carrying ${meWordPct}% of the word count${a.maxDoubleTextStreak >= 2 ? ` with a ${a.maxDoubleTextStreak}-text streak` : ''}. Scaling back to match her rhythm creates space for her to lean in.`;
  } else if (a.hedgingHits.length > 0) {
    yourArchetype = candid ? 'The "No Worries" Apologizer' : 'The Cautious Hedger';
    yourSummary = candid
      ? 'You pitch good ideas and then immediately talk her out of them with "totally fine if you\'re busy." Say what you want once, warmly, and stop adding escape hatches.'
      : 'You bring warm ideas, then soften them with disclaimers. Letting an invite stand cleanly reads as much more confident.';
  } else if (a.endingState === 'fizzle') {
    yourArchetype = candid ? 'The Overtime Texter' : 'The Late Exiter';
    yourSummary = candid
      ? 'The chat had a solid beat, and then it kept rolling right past the fun part into "haha yeah" territory. Leave while the joke is still warm.'
      : 'You keep threads warm, but letting them run past their natural high point dulls the anticipation for next time.';
  }

  // Her Half Archetype & Summary
  let herArchetype = 'Warm & Reciprocating';
  let herSummary = candid
    ? 'Green flags here—she is asking questions back and matching your energy instead of just politely answering roll call.'
    : 'She is showing active engagement—asking back and matching warmth rather than giving purely passive answers.';
  if (herMsgsList.length === 0) {
    herArchetype = 'No Replies Included Yet';
    herSummary = 'Paste her side of the thread too (or tap bubbles to flip Me ↔ Her) to get a balanced read on her effort.';
  } else if (a.counts.herQuestions === 0 && (a.investmentRatio >= 1.7 || a.endingState === 'fizzle')) {
    herArchetype = candid ? 'Friendly on Autopilot' : 'Polite & Passive Responder';
    herSummary = candid
      ? 'She is nice to you when you show up, but she is not steering the car yet—zero questions back and shorter replies. Give her real space so you can see if she actually misses your energy when you stop pushing.'
      : 'Her replies are polite but mostly reactive (0 questions back so far). Stepping back to 50/50 initiation will show whether active pull is there.';
  } else if (a.counts.herQuestions === 0) {
    herArchetype = candid ? 'Warm, Waiting on a Spark' : 'Warm but Guarded';
    herSummary = candid
      ? 'She enjoys talking to you, just hasn\'t shifted out of comfortable friend gear yet. A specific, playful 1-on-1 plan will tell you way more than twenty more texts.'
      : 'Friendly and comfortable, though not yet initiating new threads. A distinct 1-on-1 invite plus healthy breathing room is the clearest test.';
  }

  // Timeline (Early -> Middle -> Recent vibe shift)
  let phases = [];
  let trend = 'too_short';
  let turningPoint = null;

  if (safeMsgs.length >= 4) {
    const bucketCount = safeMsgs.length >= 6 ? 3 : 2;
    const labels = bucketCount === 3 ? ['Early', 'Middle', 'Recent'] : ['Earlier', 'Recent'];
    const size = Math.ceil(safeMsgs.length / bucketCount);

    for (let b = 0; b < bucketCount; b += 1) {
      const slice = safeMsgs.slice(b * size, (b + 1) * size);
      if (!slice.length) continue;
      const herSlice = slice.filter((m) => m.sender === 'her');
      const herWarmth = herSlice.length
        ? Math.round(herSlice.reduce((sum, m) => sum + scoreMessageWarmth(m.text), 0) / herSlice.length)
        : 35;
      const herAvgWords = herSlice.length
        ? Math.round(herSlice.reduce((sum, m) => sum + countWords(m.text), 0) / herSlice.length)
        : 0;
      phases.push({
        label: labels[b],
        count: slice.length,
        herWarmth,
        herAvgWords,
        sample: quoteTrim((herSlice[herSlice.length - 1] || slice[slice.length - 1]).text, 64)
      });
    }

    if (phases.length >= 2) {
      const delta = phases[phases.length - 1].herWarmth - phases[0].herWarmth;
      if (delta >= 12) trend = 'warming_up';
      else if (delta <= -12) trend = 'cooling_off';
      else trend = 'steady';

      // Pick sharpest turning-point message
      let biggestDrop = 0;
      for (let i = 1; i < herMsgsList.length; i += 1) {
        const diff = scoreMessageWarmth(herMsgsList[i].text) - scoreMessageWarmth(herMsgsList[i - 1].text);
        if (Math.abs(diff) > Math.abs(biggestDrop)) {
          biggestDrop = diff;
          turningPoint = {
            direction: diff < 0 ? 'cooled' : 'warmed',
            quote: quoteTrim(herMsgsList[i].text, 88),
            note: diff < 0
              ? 'Noticeable dip in her energy here compared to earlier replies.'
              : 'Clear spike in warmth/enthusiasm right here.'
          };
        }
      }
    }
  }

  // Honest Verdict + Strongest Alternative Explanation
  const confidence = safeMsgs.length >= 20 ? 'High (extended thread)' : safeMsgs.length >= 8 ? 'Medium' : 'Low (short snippet)';
  let call = a.headline;
  let alternativeRead = 'Text tone is only half the picture—she may simply be swamped with work/school or be a naturally brief texter who is warmer in person.';
  let whatConfirms = 'Watch active behavior over the next 7 days: if you leave breathing room and she texts first or counter-offers a day when busy, the pull is real.';

  if (trend === 'cooling_off') {
    call = candid
      ? 'Energy started warmer and cooled off by the end—classic sign you stayed on the field past the highlight.'
      : 'Engagement started stronger than it finished; pausing now preserves warmth better than sending another check-in.';
    alternativeRead = 'She may have genuinely gotten busy or tired late in the day rather than losing interest.';
    whatConfirms = 'Give 2–3 quiet days. If she pings you warmly or jumps at a concrete, no-hedging 1-on-1 invite next week, it was just timing.';
  } else if (trend === 'warming_up' || (a.counts.herQuestions >= 1 && a.endingState === 'high_note')) {
    call = candid
      ? 'Not one-sided at all—she is leaning into the banter. Stop overthinking and lock a fun 1-on-1 plan.'
      : 'Mutual warmth and curiosity are showing up cleanly—great moment to build real-life 1-on-1 momentum.';
    alternativeRead = 'Close friends can also banter warmly without realizing you want something romantic—until you make an intentional 1-on-1 move.';
    whatConfirms = 'Suggest a specific, memorable 1-on-1 plan (or real date) and watch whether she enthusiastically protects that time.';
  }

  return {
    mode: candid ? 'candid' : 'calm',
    share: { meMsgPct, herMsgPct, meWordPct, herWordPct },
    initiation: { hasTimestamps, meSessions, herSessions },
    replyTempo: { hasTimestamps, avgMeReplyMin, avgHerReplyMin },
    sharedWords: extractSharedWords(safeMsgs),
    yourHalf: {
      archetype: yourArchetype,
      summary: yourSummary,
      receipts: yourReceipts
    },
    herHalf: {
      archetype: herArchetype,
      summary: herSummary,
      receipts: herReceipts
    },
    timeline: { phases, trend, turningPoint },
    verdict: { call, confidence, alternativeRead, whatConfirms }
  };
}

export function buildCoachPrompt(messages = [], analysis, context = '', { mode = 'calm', report = null } = {}) {
  const transcript = messages
    .map((m) => `${m.sender === 'me' ? 'Me' : 'Her'}: ${m.text}`)
    .join('\n');

  const ctxLine = context ? `Context: ${context}\n` : '';
  const r = report || (messages.length ? buildFullChatReport(messages, analysis, { mode, context }) : null);
  const summaryLines = analysis
    ? [
        `- Message / word share: ${r ? `${r.share.meMsgPct}% Me / ${r.share.herMsgPct}% Her msgs (${r.share.meWordPct}% / ${r.share.herWordPct}% words)` : ''}`,
        `- Investment ratio (Me:Her words): ${analysis.investmentRatio}x (${analysis.counts.meWords} vs ${analysis.counts.herWords} words)`,
        `- Max consecutive texts from Me: ${analysis.maxDoubleTextStreak}`,
        `- Questions asked (Me vs Her): ${analysis.counts.meQuestions} vs ${analysis.counts.herQuestions}`,
        `- Ending state: ${analysis.endingState}`,
        `- Vibe shift trend: ${r ? r.timeline.trend : 'unknown'}`,
        `- Hedging phrases spotted: ${analysis.hedgingHits.length ? analysis.hedgingHits.join(', ') : 'none'}`
      ].join('\n')
    : '';

  const voiceLine = mode === 'candid'
    ? 'VOICE: Candid, sharp, witty close friend (like "What Brandon Thinks")—bring receipts by quoting exact lines, gently roast blind spots on "Your Half" with humor and warmth, stay brutally honest without ever being cruel.'
    : 'VOICE: Calm, empathetic, clear-eyed coach—grounded, constructive, zero judgment, quoting specific lines as evidence.';

  return [
    'You are Orbit, a grounded communication coach reviewing a 1-on-1 chat between the user ("Me") and a female friend ("Her") he wants to build genuine romantic momentum with.',
    voiceLine,
    'STRICT PHILOSOPHY: Zero manipulation, zero fake ghosting, zero jealousy tricks, zero negging—no mind games. Focus on healthy space, Peak-End timing, memorable warmth, and honest reciprocity. Separate observable receipts from interpretation and leave room to be wrong.',
    '',
    ctxLine + (summaryLines ? `On-device pattern snapshot:\n${summaryLines}\n` : ''),
    transcript ? `Conversation transcript:\n${transcript}\n` : 'Analyze the attached iMessage screenshot(s) carefully (blue right-aligned = Me, gray left-aligned = Her).\n',
    'Give me a candid, receipt-backed report with:',
    '1. Honest Verdict ("What\'s Really Going On")',
    '2. Your Half (your habits, blind spots, and what you are accidentally signaling)',
    '3. Her Half (her warmth, effort, consistency, and signals)',
    '4. Vibe Shift Over Time (how energy evolved from start to end)',
    '5. Receipts (2–3 exact short quotes from the chat + what each reveals)',
    '6. Strongest Alternative Read (how this could mean something different + what would confirm it)',
    '7. Best Next Move (reply now, wrap up warm, or give space)',
    '8. 2–3 Natural Reply Options (or a "Do Not Text Right Now" plan if space is best)'
  ].join('\n');
}

function tryExtractJson(text) {
  const trimmed = String(text || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    const parsed = JSON.parse(candidate);
    if (
      parsed &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed) &&
      (typeof parsed.verdict === 'string' || typeof parsed.subtext === 'string' || typeof parsed.nextMove === 'string')
    ) {
      const verdict = typeof parsed.verdict === 'string' ? parsed.verdict : (typeof parsed.subtext === 'string' ? parsed.subtext : '');
      const yourHalf = typeof parsed.yourHalf === 'string' ? parsed.yourHalf : (typeof parsed.workingAndLeaks === 'string' ? parsed.workingAndLeaks : '');
      const herHalf = typeof parsed.herHalf === 'string' ? parsed.herHalf : '';
      const vibeShift = typeof parsed.vibeShift === 'string' ? parsed.vibeShift : '';
      const alternativeRead = typeof parsed.alternativeRead === 'string' ? parsed.alternativeRead : '';
      const receipts = Array.isArray(parsed.receipts)
        ? parsed.receipts
            .filter((x) => x && typeof x === 'object' && typeof x.quote === 'string' && x.quote.trim())
            .map((x) => ({ quote: x.quote.trim(), note: typeof x.note === 'string' ? x.note.trim() : '' }))
        : [];

      return {
        verdict,
        subtext: typeof parsed.subtext === 'string' ? parsed.subtext : verdict,
        yourHalf,
        herHalf,
        workingAndLeaks: typeof parsed.workingAndLeaks === 'string' ? parsed.workingAndLeaks : yourHalf,
        vibeShift,
        receipts,
        alternativeRead,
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

async function callProviderModel({ provider, model, apiKey, systemPrompt, userPrompt, images = [], fetchImpl = globalThis.fetch, timeoutMs = 25000 }) {
  const key = String(apiKey || '').trim();
  const safeImages = Array.isArray(images) ? images.slice(0, 6).filter((img) => img && img.base64) : [];
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller && timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    let rawModelText = '';

    if (provider === 'openai') {
      const chosenModel = (typeof model === 'string' ? model.trim() : '') || 'gpt-4o-mini';
      const userContent = safeImages.length
        ? [
            { type: 'text', text: userPrompt },
            ...safeImages.map((img) => ({
              type: 'image_url',
              image_url: { url: `data:${img.mimeType || 'image/png'};base64,${img.base64}` }
            }))
          ]
        : userPrompt;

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
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userContent }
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
      const parts = [{ text: userPrompt }];
      for (const img of safeImages) {
        parts.push({ inline_data: { mime_type: img.mimeType || 'image/png', data: img.base64 } });
      }
      const opts = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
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
    return { ok: true, text: rawModelText };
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

export async function runLiveAiReview({
  provider = 'gemini',
  model = '',
  apiKey = '',
  messages = [],
  analysis = null,
  report = null,
  images = [],
  mode = 'calm',
  context = '',
  fetchImpl = globalThis.fetch,
  timeoutMs = 25000
}) {
  const key = String(apiKey || '').trim();
  if (!key) {
    return { ok: false, error: 'Please paste your API key first to run a live AI tone read.' };
  }
  const hasImages = Array.isArray(images) && images.some((i) => i && i.base64);
  if (!messages.length && !hasImages) {
    return { ok: false, error: 'Paste messages, upload a chat export, or attach at least one screenshot first.' };
  }
  if (typeof fetchImpl !== 'function') {
    return { ok: false, error: 'Browser fetch is unavailable in this environment.' };
  }

  const prompt = [
    buildCoachPrompt(messages, analysis, context, { mode, report }),
    '',
    'Return ONLY valid JSON with this exact shape:',
    '{"verdict":"...","yourHalf":"...","herHalf":"...","vibeShift":"...","receipts":[{"quote":"...","note":"..."}],"alternativeRead":"...","nextMove":"...","replies":[{"label":"...","text":"..."}]}'
  ].join('\n');

  const res = await callProviderModel({
    provider,
    model,
    apiKey: key,
    systemPrompt: 'You are Orbit, a grounded, anti-manipulation social coach. Output JSON only.',
    userPrompt: prompt,
    images,
    fetchImpl,
    timeoutMs
  });

  if (!res.ok) return res;
  const sections = tryExtractJson(res.text);
  if (sections) {
    return { ok: true, sections, rawText: res.text };
  }
  return { ok: true, rawText: res.text.trim() };
}

export async function askChatFollowUp({
  provider = 'gemini',
  model = '',
  apiKey = '',
  messages = [],
  images = [],
  history = [],
  question = '',
  mode = 'calm',
  context = '',
  fetchImpl = globalThis.fetch,
  timeoutMs = 25000
}) {
  const key = String(apiKey || '').trim();
  const q = String(question || '').trim();
  if (!key) {
    return { ok: false, error: 'Paste your API key in Settings above to ask follow-up questions.' };
  }
  if (!q) {
    return { ok: false, error: 'Type a question about the chat first.' };
  }
  if (typeof fetchImpl !== 'function') {
    return { ok: false, error: 'Browser fetch is unavailable in this environment.' };
  }

  const transcript = messages.map((m) => `${m.sender === 'me' ? 'Me' : 'Her'}: ${m.text}`).join('\n');
  const histLines = (history || [])
    .slice(-6)
    .map((h) => `User: ${h.q}\nCoach: ${h.a}`)
    .join('\n\n');

  const voice = mode === 'candid'
    ? 'Be candid, sharp, slightly witty like a trusted friend ("What Brandon Thinks" style), quoting lines where helpful—never manipulative or cruel.'
    : 'Be calm, empathetic, practical, and honest—zero manipulation or mind games.';

  const userPrompt = [
    `You are Orbit answering a follow-up question about a 1-on-1 chat. ${voice}`,
    context ? `Context: ${context}` : '',
    transcript ? `Chat transcript:\n${transcript}` : 'Refer to the attached iMessage screenshot(s).',
    histLines ? `Earlier Q&A:\n${histLines}` : '',
    `Question: ${q}`,
    'Answer concisely in 2–5 crisp sentences with concrete, grounded direction.'
  ].filter(Boolean).join('\n\n');

  const res = await callProviderModel({
    provider,
    model,
    apiKey: key,
    systemPrompt: 'You are Orbit, a candid, grounded, anti-manipulation relationship communication coach.',
    userPrompt,
    images,
    fetchImpl,
    timeoutMs
  });

  if (!res.ok) return res;
  return { ok: true, answer: res.text.trim() };
}
