#!/usr/bin/env node
/**
 * Structural validation of the generated bilingual bank.
 * The content authority is the XLSX; this checks the generated deck.
 */
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const qDir = join(root, 'src', 'questions');

const files = (await readdir(qDir))
  .filter(file => file.endsWith('.js'))
  .sort((a, b) => (a === 'core.js' ? -1 : b === 'core.js' ? 1 : a.localeCompare(b)));

const sandbox = { window: {} };
vm.createContext(sandbox);
for (const file of files) {
  vm.runInContext(await readFile(join(qDir, file), 'utf8'), sandbox, { filename: file });
}

const bank = sandbox.window.QUESTION_BANK;
const errors = [];
const fail = message => errors.push(message);
const cyrillic = /[Ѐ-ӿ]/;
const latin = /[A-Za-z]/;

if (!bank) fail('QUESTION_BANK was not created');
if (!bank || !Array.isArray(bank.categories) || bank.categories.length !== 6) {
  fail(`expected 6 categories, found ${bank?.categories?.length}`);
}
if (!Array.isArray(bank.questions) || bank.questions.length !== 40) {
  fail(`expected 40 questions, found ${bank?.questions?.length}`);
}
for (const field of ['title', 'source', 'note']) {
  for (const lang of ['en', 'ru']) {
    if (typeof bank?.[field]?.[lang] !== 'string' || !bank[field][lang].trim()) {
      fail(`missing bank.${field}.${lang}`);
    }
  }
}

const categories = new Map((bank.categories || []).map(category => [category.id, category]));
const counts = new Map([...categories.keys()].map(id => [id, 0]));
const ids = new Set();
const expectedIds = Array.from({ length: 40 }, (_, index) => 'Q' + String(index + 1).padStart(2, '0'));

for (const question of bank.questions || []) {
  const where = question.id || '(missing id)';
  if (!question.id) fail('question without id');
  if (ids.has(question.id)) fail(`${where}: duplicate id`);
  ids.add(question.id);
  if (!/^Q\d{2}$/.test(question.id || '')) fail(`${where}: id format`);
  if (!categories.has(question.cat)) fail(`${where}: unknown category ${question.cat}`);
  else counts.set(question.cat, (counts.get(question.cat) || 0) + 1);

  for (const field of ['topic', 'source', 'question', 'answer']) {
    const value = question[field];
    if (!value || typeof value.en !== 'string' || typeof value.ru !== 'string') {
      fail(`${where}: missing bilingual ${field}`);
      continue;
    }
    if (!value.en.trim()) fail(`${where}: empty ${field}.en`);
    if (!value.ru.trim()) fail(`${where}: empty ${field}.ru`);
    // Source references can be language-neutral (e.g. "T12–T14"), so only
    // require Cyrillic where the bank actually translates content.
    if (field !== 'source' && !cyrillic.test(value.ru)) fail(`${where}: ${field}.ru has no Cyrillic`);
    if (!latin.test(value.en)) fail(`${where}: ${field}.en has no Latin text`);
  }

  if (question.topic && categories.has(question.cat)) {
    const category = categories.get(question.cat);
    if (question.topic.en !== category.name) fail(`${where}: topic.en does not match category`);
    if (question.topic.ru !== category.nameRu) fail(`${where}: topic.ru does not match category`);
  }

  if (!Array.isArray(question.turns)) fail(`${where}: turns is not an array`);
  for (const turn of question.turns || []) {
    if (!/^T([1-9]|1[0-9]|2[0-2])$/.test(turn)) fail(`${where}: invalid turn ${turn}`);
  }

  if (!Array.isArray(question.hints) || question.hints.length !== 2) {
    fail(`${where}: expected exactly 2 hints`);
  }
  for (const hint of question.hints || []) {
    for (const lang of ['en', 'ru']) {
      if (typeof hint[lang] !== 'string' || !hint[lang].trim()) fail(`${where}: empty hint.${lang}`);
    }
    if (typeof hint.ru === 'string' && !cyrillic.test(hint.ru)) fail(`${where}: hint.ru has no Cyrillic`);
  }

  if (question.id && Number(question.id.slice(1)) >= 31 && question.cat !== 'CHG') {
    fail(`${where}: Q31–Q40 must be Change request cards`);
  }
}

for (const id of expectedIds) {
  if (!ids.has(id)) fail(`missing question ${id}`);
}

for (const [id, count] of counts.entries()) {
  const declared = categories.get(id)?.count;
  if (declared !== count) fail(`${id}: category count says ${declared}, found ${count}`);
}
for (const category of categories.values()) {
  for (const field of ['name', 'nameRu', 'icon', 'accent']) {
    if (typeof category[field] !== 'string' || !category[field].trim()) fail(`${category.id}: missing ${field}`);
  }
}

if (errors.length) {
  console.error(`Question bank invalid — ${errors.length} error(s):`);
  for (const error of errors) console.error('  ✗ ' + error);
  process.exit(1);
}

console.log('Question bank valid.');
console.log(`  ${bank.categories.length} topic groups, ${bank.questions.length} bilingual questions`);
console.log('  per group: ' + [...categories.values()].map(category => `${category.id} ${category.count}`).join(' · '));
console.log('  languages: English + Russian in question, both hints, answer, topic and source');
