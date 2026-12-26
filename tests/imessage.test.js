import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseIMessageText,
  parseChatFile,
  analyzeConversation,
  buildFullChatReport,
  buildCoachPrompt,
  runLiveAiReview,
  askChatFollowUp
} from '../src/imessage.js';

test('parseIMessageText strips iMessage timestamps/receipts and parses labeled or alternating lines', () => {
  const raw = `
    Yesterday 10:42 PM
    iMessage
    Me: Hey! Still up?
    Delivered
    Her: Yeah just watching a show
    Read 10:45 PM
    Me: Haha nice what show
  `;
  const msgs = parseIMessageText(raw);
  assert.equal(msgs.length, 3);
  assert.deepEqual(msgs.map((m) => m.sender), ['me', 'her', 'me']);
  assert.equal(msgs[0].text, 'Hey! Still up?');

  const unlabeled = parseIMessageText('Hey what are you up to\nJust got back from yoga\nNice!');
  assert.equal(unlabeled.length, 3);
  assert.deepEqual(unlabeled.map((m) => m.sender), ['me', 'her', 'me']);

  assert.equal(parseIMessageText('   \n  \nDelivered\nToday 9:00 AM').length, 0);
});

test('analyzeConversation detects over-investing, double-texting, hedging, and fizzle endings', () => {
  const msgs = [
    { sender: 'me', text: 'Hey! Just checking in, no worries if not free this week, totally fine if you are busy!' },
    { sender: 'me', text: 'Also did you end up trying that new taco spot?' },
    { sender: 'me', text: 'Let me know what you think!' },
    { sender: 'her', text: 'haha yeah' }
  ];
  const report = analyzeConversation(msgs, 'Hung out Saturday');
  assert.ok(report.investmentRatio > 2);
  assert.equal(report.maxDoubleTextStreak, 3);
  assert.equal(report.doubleTextEpisodes, 1);
  assert.equal(report.endingState, 'fizzle');
  assert.ok(report.hedgingHits.length >= 2);
  assert.ok(report.recommendedLessonId);
  assert.ok(report.recommendedSimId);
  assert.ok(report.signals.length >= 2);

  const prompt = buildCoachPrompt(msgs, report, 'Hung out Saturday');
  assert.match(prompt, /Hung out Saturday/);
  assert.match(prompt, /Investment ratio/i);
  assert.match(prompt, /no mind games/i);
});

test('analyzeConversation recognizes balanced warm threads', () => {
  const msgs = [
    { sender: 'her', text: 'Still laughing about that coffee spot 😂 what are you up to Sunday?' },
    { sender: 'me', text: 'Free afternoon—wanna test that bakery on 4th at 2?' },
    { sender: 'her', text: 'Ooh yes, Sunday at 2 is a deal!' }
  ];
  const report = analyzeConversation(msgs);
  assert.equal(report.maxDoubleTextStreak, 1);
  assert.equal(report.endingState, 'high_note');
  assert.equal(report.hedgingHits.length, 0);
  assert.ok(report.counts.herQuestions >= 1);
});

test('runLiveAiReview handles missing key, HTTP 401, structured JSON, and non-JSON fallback gracefully', async () => {
  const msgs = [{ sender: 'me', text: 'Hey' }, { sender: 'her', text: 'Hey!' }];
  const analysis = analyzeConversation(msgs);

  const noKey = await runLiveAiReview({
    provider: 'gemini',
    model: 'gemini-2.5-flash',
    apiKey: '',
    messages: msgs,
    analysis
  });
  assert.equal(noKey.ok, false);
  assert.match(noKey.error, /API key/i);

  const authFail = await runLiveAiReview({
    provider: 'openai',
    model: 'gpt-4o-mini',
    apiKey: 'sk-bad',
    messages: msgs,
    analysis,
    fetchImpl: async () => ({
      ok: false,
      status: 401,
      json: async () => ({ error: { message: 'Invalid API key' } })
    })
  });
  assert.equal(authFail.ok, false);
  assert.match(authFail.error, /401|Invalid API key/i);

  const structured = await runLiveAiReview({
    provider: 'gemini',
    model: 'gemini-2.5-flash',
    apiKey: 'test-key',
    messages: msgs,
    analysis,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [{
          content: {
            parts: [{
              text: JSON.stringify({
                subtext: 'Warm and friendly opening.',
                workingAndLeaks: 'Balanced energy so far.',
                nextMove: 'Suggest a specific fun plan.',
                replies: [{ label: 'Warm & Specific', text: 'Want to grab tacos Thursday at 6?' }]
              })
            }]
          }
        }]
      })
    })
  });
  assert.equal(structured.ok, true);
  assert.equal(structured.sections.subtext, 'Warm and friendly opening.');
  assert.equal(structured.sections.replies.length, 1);

  const plainTextFallback = await runLiveAiReview({
    provider: 'gemini',
    model: 'gemini-2.5-flash',
    apiKey: 'test-key',
    messages: msgs,
    analysis,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Plain unformatted coaching advice.' }] } }]
      })
    })
  });
  assert.equal(plainTextFallback.ok, true);
  assert.equal(plainTextFallback.rawText, 'Plain unformatted coaching advice.');
});

test('parseIMessageText preserves real sentences starting with Read/Today/Friday and handles two named speakers and tapbacks', () => {
  const raw = `
    Yesterday
    Read that article you sent, loved it!
    Today was crazy, got home at 10:30 pm
    Friday works, meet at 7:00
    Emphasized "Friday works, meet at 7:00"
    Not Delivered
    Oct 12, 2026, 10:42 PM
    Read Yesterday
  `;
  const msgs = parseIMessageText(raw);
  assert.equal(msgs.length, 3);
  assert.equal(msgs[0].text, 'Read that article you sent, loved it!');
  assert.equal(msgs[1].text, 'Today was crazy, got home at 10:30 pm');
  assert.equal(msgs[2].text, 'Friday works, meet at 7:00');

  const named = parseIMessageText('Alex: Hey what is up\nSam: Not much, you?\nAlex: Wanna grab coffee?');
  assert.deepEqual(named.map((m) => m.sender), ['me', 'her', 'me']);
});

test('analyzeConversation handles single-line paste without false 3x skew and does not mark warm confirmation as fizzle', () => {
  const single = analyzeConversation([{ sender: 'me', text: 'Hey' }]);
  assert.equal(single.investmentRatio, 1);
  assert.equal(single.signals.some((s) => /Heavy investment skew/i.test(s.title)), false);

  const warmConfirm = analyzeConversation([
    { sender: 'me', text: 'Tacos at 7 on Thursday?' },
    { sender: 'her', text: 'See you at 7' }
  ]);
  assert.equal(warmConfirm.endingState, 'high_note');
});

test('runLiveAiReview redacts API key from network errors and falls back cleanly on whitespace model', async () => {
  const msgs = [{ sender: 'me', text: 'Hey' }, { sender: 'her', text: 'Hey!' }];
  const analysis = analyzeConversation(msgs);
  const secret = 'AIzaSuperSecretKey12345';

  let calledUrl = '';
  const netFail = await runLiveAiReview({
    provider: 'gemini',
    model: '   ',
    apiKey: secret,
    messages: msgs,
    analysis,
    fetchImpl: async (url) => {
      calledUrl = url;
      throw new Error(`Failed to fetch ${url}`);
    }
  });
  assert.equal(netFail.ok, false);
  assert.match(calledUrl, /gemini-2\.5-flash/);
  assert.equal(netFail.error.includes(secret), false, 'API key must never appear in UI error');
});

test('parseChatFile parses WhatsApp timestamped .txt and iMessage .csv exports with timestamps', () => {
  const waTxt = [
    '[12/20/26, 8:00:00 PM] Me: Hey! Still up for coffee?',
    '[12/20/26, 8:15:00 PM] Maya: Yes! Let us go to the spot on 4th.',
    '[12/22/26, 1:00:00 PM] Maya: Still thinking about that croissant!'
  ].join('\n');
  const wa = parseChatFile(waTxt, 'chat.txt');
  assert.equal(wa.messages.length, 3);
  assert.deepEqual(wa.messages.map((m) => m.sender), ['me', 'her', 'her']);
  assert.ok(typeof wa.messages[0].timestampMs === 'number');
  assert.ok(wa.messages[2].timestampMs > wa.messages[1].timestampMs);

  const csv = [
    'Date,Sender,Message',
    '2026-12-20 18:00:00,Me,"Hey, want to grab tacos Thursday?"',
    '2026-12-20 18:12:00,Her,"Ooh yes, Thursday works!"'
  ].join('\n');
  const parsedCsv = parseChatFile(csv, 'imessage_export.csv');
  assert.equal(parsedCsv.detectedFormat, 'csv');
  assert.equal(parsedCsv.messages.length, 2);
  assert.equal(parsedCsv.messages[0].text, 'Hey, want to grab tacos Thursday?');
  assert.equal(parsedCsv.messages[1].sender, 'her');
});

test('buildFullChatReport produces Your Half, Her Half, quoted receipts, initiation count, vibe shift phases, and tone modes', () => {
  const msgs = [
    { sender: 'me', text: 'Hey! Still up for coffee this week?', timestampMs: Date.parse('2026-12-18T18:00:00Z') },
    { sender: 'her', text: 'Ooh yes!! I have been craving that bakery coffee so much! What day works for you?', timestampMs: Date.parse('2026-12-18T18:10:00Z') },
    { sender: 'me', text: 'How about Saturday morning at 10? No worries if not though!', timestampMs: Date.parse('2026-12-18T18:14:00Z') },
    { sender: 'her', text: 'Saturday at 10 sounds great!', timestampMs: Date.parse('2026-12-18T18:20:00Z') },
    { sender: 'me', text: 'Hey just checking if we are still on for coffee tomorrow?', timestampMs: Date.parse('2026-12-19T18:00:00Z') },
    { sender: 'me', text: 'Totally fine if you are busy!', timestampMs: Date.parse('2026-12-19T18:30:00Z') },
    { sender: 'her', text: 'haha yeah', timestampMs: Date.parse('2026-12-19T22:00:00Z') }
  ];
  const analysis = analyzeConversation(msgs);
  const calmReport = buildFullChatReport(msgs, analysis, { mode: 'calm' });
  const candidReport = buildFullChatReport(msgs, analysis, { mode: 'candid' });

  assert.equal(calmReport.share.meMsgPct + calmReport.share.herMsgPct, 100);
  assert.equal(calmReport.initiation.hasTimestamps, true);
  assert.equal(calmReport.initiation.meSessions, 2);
  assert.equal(calmReport.initiation.herSessions, 0);
  assert.ok(calmReport.yourHalf.archetype && calmReport.yourHalf.receipts.length >= 1);
  assert.ok(calmReport.herHalf.archetype && calmReport.herHalf.receipts.length >= 1);
  assert.equal(calmReport.timeline.phases.length, 3);
  assert.equal(calmReport.timeline.trend, 'cooling_off');
  assert.ok(calmReport.sharedWords.includes('coffee'));
  assert.ok(calmReport.verdict.call && calmReport.verdict.alternativeRead);
  assert.notEqual(calmReport.yourHalf.summary, candidReport.yourHalf.summary);
});

test('runLiveAiReview supports screenshot-only vision input and candid mode, and askChatFollowUp answers questions safely', async () => {
  const secret = 'AIzaTestSecret999';
  let capturedBody = null;
  const imgOnly = await runLiveAiReview({
    provider: 'gemini',
    model: 'gemini-2.5-flash',
    apiKey: secret,
    messages: [],
    images: [{ mimeType: 'image/png', base64: 'AAAA', name: 'shot1.png' }],
    mode: 'candid',
    fetchImpl: async (_url, opts) => {
      capturedBody = JSON.parse(opts.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [{
            content: {
              parts: [{
                text: JSON.stringify({
                  verdict: 'She is warm when you are playful, cooler when you hedge.',
                  yourHalf: 'You double-texted right after a good joke.',
                  herHalf: 'She laughs and asks back when the vibe is light.',
                  vibeShift: 'Warmed up mid-thread then dipped at the end.',
                  receipts: [{ quote: 'No worries if not', note: 'Classic confidence leak.' }],
                  alternativeRead: 'She may simply have been busy at work that evening.',
                  nextMove: 'Give it 48 hours, then pitch one concrete plan.',
                  replies: [{ label: 'Clean & Light', text: 'Tacos Thursday at 6:30?' }]
                })
              }]
            }
          }]
        })
      };
    }
  });

  assert.equal(imgOnly.ok, true);
  assert.ok(capturedBody.contents[0].parts.some((p) => p.inline_data && p.inline_data.data === 'AAAA'));
  assert.equal(imgOnly.sections.verdict, 'She is warm when you are playful, cooler when you hedge.');
  assert.equal(imgOnly.sections.receipts.length, 1);
  assert.ok(imgOnly.sections.alternativeRead);

  const qa = await askChatFollowUp({
    provider: 'openai',
    model: 'gpt-4o-mini',
    apiKey: 'sk-test',
    messages: [{ sender: 'her', text: 'been a crazy week' }],
    question: 'Should I reply tonight or wait?',
    mode: 'candid',
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ choices: [{ message: { content: 'Wait until tomorrow and keep it light.' } }] })
    })
  });
  assert.equal(qa.ok, true);
  assert.match(qa.answer, /Wait until tomorrow/);
});
