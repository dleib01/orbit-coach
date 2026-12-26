import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseIMessageText,
  analyzeConversation,
  buildCoachPrompt,
  runLiveAiReview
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
