import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

test('built orbit_coach.html is self-contained, parses with zero syntax errors, and has no external script dependencies', () => {
  const html = fs.readFileSync(new URL('../dist/orbit_coach.html', import.meta.url), 'utf8');
  assert.match(html, /<!DOCTYPE html>/i);
  assert.match(html, /Orbit/);
  assert.match(html, /orbit_coach_v1/);
  assert.doesNotMatch(html, /<script\s+src=/i);

  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch, 'Inline <script> tag must exist');
  assert.match(scriptMatch[1], /document\.readyState/);
  assert.doesNotThrow(() => new vm.Script(scriptMatch[1]));
});
