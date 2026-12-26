import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml } from '../src/ui.js';

test('escapeHtml neutralizes script tags, attributes, quotes, and ampersands', () => {
  const dirty = `<script>alert("x")</script>&'<img>`;
  const clean = escapeHtml(dirty);
  assert.equal(clean.includes('<script>'), false);
  assert.equal(clean.includes('<img>'), false);
  assert.equal(clean, '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;&amp;&#39;&lt;img&gt;');
  assert.equal(escapeHtml(null), '');
  assert.equal(escapeHtml(undefined), '');
});
