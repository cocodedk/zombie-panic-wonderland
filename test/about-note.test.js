import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const note = read('index.html').match(/<details id="about">([\s\S]*?)<\/details>/)[1];
const words = note.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean);

test('the about note is static HTML: 150 to 300 words, a label, and a link to cocode.dk', () => {
  assert.ok(words.length >= 150 && words.length <= 300, `${words.length} words`);
  assert.match(note, /<summary>About this game<\/summary>/);
  assert.match(note, /<a href="https:\/\/cocode\.dk\/">cocode\.dk<\/a>/);
  assert.doesNotMatch(note, /<script/);
});

test('the about note stacks above the plain page and is hidden while the game is on', () => {
  const css = read('style.css');
  const z = (sel) => Number(css.match(new RegExp(`${sel} \\{[^}]*z-index: (\\d+)`))[1]);
  assert.ok(z('#about') > z('#plain'));
  assert.match(css, /body\.playing #about \{ display: none; \}/);
});
