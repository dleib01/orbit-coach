import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIAGNOSTIC_QUESTIONS,
  PILLAR_META,
  COURSES,
  SIMULATORS,
  RAPID_FIRE_CARDS,
  SAMPLE_THREADS
} from '../src/content.js';
import { getSceneSvg } from '../src/svg-art.js';

test('diagnostic has 8 questions (2 per pillar) with 4 scored options each', () => {
  assert.equal(DIAGNOSTIC_QUESTIONS.length, 8);
  const counts = {};
  for (const q of DIAGNOSTIC_QUESTIONS) {
    counts[q.pillar] = (counts[q.pillar] || 0) + 1;
    assert.equal(q.options.length, 4);
    for (const opt of q.options) {
      assert.ok(opt.score >= 1 && opt.score <= 4);
      assert.ok(opt.label.length > 5);
    }
  }
  assert.deepEqual(counts, { rhythm: 2, peak_end: 2, moments: 2, reciprocity: 2 });
});

test('courses contain 4 pillars x 3 lessons with valid drills, quests, and SVG art', () => {
  assert.equal(COURSES.length, 4);
  const ids = new Set();
  for (const course of COURSES) {
    assert.ok(PILLAR_META[course.id]);
    assert.equal(course.lessons.length, 3);
    for (const l of course.lessons) {
      assert.ok(!ids.has(l.id), `Duplicate lesson id ${l.id}`);
      ids.add(l.id);
      assert.ok(l.storyCard.headline && l.storyCard.body);
      assert.ok(l.psychologyCard.concept && l.psychologyCard.body);
      assert.ok(l.drill1.options.length >= 3);
      assert.ok(l.drill1.options.some((o) => o.correct));
      assert.equal(l.drill2.options.length, 3);
      assert.ok(l.drill2.options.some((o) => o.correct));
      assert.ok(l.quest.id && l.quest.title && l.quest.prompt);
      assert.ok(getSceneSvg(l.svgKey).trim().startsWith('<svg'));
    }
  }
});

test('all 4 branching simulators have reachable valid nodes and terminal debriefs', () => {
  assert.equal(SIMULATORS.length, 4);
  for (const sim of SIMULATORS) {
    assert.ok(sim.nodes[sim.startNode], `Missing startNode in ${sim.id}`);
    let hasTerminal = false;
    for (const node of Object.values(sim.nodes)) {
      if (node.terminal) {
        hasTerminal = true;
        assert.ok(node.debrief && node.debrief.summary && node.debrief.takeaway);
      } else {
        assert.ok(node.choices.length >= 2);
        for (const c of node.choices) {
          assert.ok(sim.nodes[c.nextNode], `Missing nextNode ${c.nextNode} in ${sim.id}`);
          assert.equal(typeof c.deltas.warmth, 'number');
          assert.equal(typeof c.deltas.space, 'number');
          assert.equal(typeof c.deltas.clarity, 'number');
        }
      }
    }
    assert.ok(hasTerminal, `No terminal node in ${sim.id}`);
  }
});

test('rapid fire has 8 cards across all 3 categories and 2 sample threads exist', () => {
  assert.equal(RAPID_FIRE_CARDS.length, 8);
  const cats = new Set(RAPID_FIRE_CARDS.map((c) => c.answer));
  assert.deepEqual(cats, new Set(['over_chasing', 'healthy_pull', 'mind_game']));
  assert.equal(SAMPLE_THREADS.length, 2);
  for (const t of SAMPLE_THREADS) {
    assert.ok(t.title && t.raw && t.context);
  }
});
