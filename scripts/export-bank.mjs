#!/usr/bin/env node
/**
 * Export the generated bilingual bank as a printable markdown handout.
 * Source of truth: Assignment_1_EquipLend_Defence_Question_Bank.xlsx
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const qDir = join(root, 'src', 'questions');
const files = (await readdir(qDir)).filter(file => file.endsWith('.js')).sort();

const sandbox = { window: {} };
vm.createContext(sandbox);
for (const file of files) {
  vm.runInContext(await readFile(join(qDir, file), 'utf8'), sandbox, { filename: file });
}

const bank = sandbox.window.QUESTION_BANK;
const categoryById = new Map(bank.categories.map(category => [category.id, category]));

const lines = [];
lines.push('# ' + bank.title.en);
lines.push('');
lines.push('## ' + bank.title.ru);
lines.push('');
lines.push('Bilingual defence question bank for **Assignment 1: Software Requirements (EquipLend)** — Software Architecture, Astana IT University, 2026–2027.');
lines.push('');
lines.push('The same 40 cards power the interactive machine in `index.html`. Every card shows the English and Russian question, both hints and the model answer in both languages.');
lines.push('');
lines.push('> **' + bank.source.en + '**  ');
lines.push('> **' + bank.source.ru + '**');
lines.push('');
lines.push('> ' + bank.note.en + '  ');
lines.push('> ' + bank.note.ru);
lines.push('');
lines.push('> **Use note.** This is rehearsal and classroom material. The official defence permits only the submitted PDF unless the instructor directs otherwise. The model answers are the bank\'s guidance, not the marking scheme — justified alternatives are acceptable.');
lines.push('');
lines.push('## Topic groups / Тематические группы');
lines.push('');
lines.push('| Code | English | Русский | Cards |');
lines.push('| --- | --- | --- | --- |');
for (const category of bank.categories) {
  lines.push('| `' + category.id + '` | ' + category.name + ' | ' + category.nameRu + ' | ' + category.count + ' |');
}
lines.push('');
lines.push('---');
lines.push('');
lines.push('# Questions / Вопросы');
lines.push('');

for (const category of bank.categories) {
  const cards = bank.questions.filter(question => question.cat === category.id);
  lines.push('## ' + category.name + ' / ' + category.nameRu + ' (`' + category.id + '`)');
  lines.push('');
  lines.push('*Cards: ' + cards.map(card => card.id).join(', ') + '*');
  lines.push('');
  for (const card of cards) {
    lines.push('### ' + card.id + ' — ' + card.topic.en + ' / ' + card.topic.ru);
    lines.push('');
    lines.push('**Source / Основа:** ' + (card.source.ru && card.source.ru !== card.source.en
      ? 'EN: ' + card.source.en + ' · RU: ' + card.source.ru
      : card.source.en) + (card.turns.length ? ' · **Turns:** ' + card.turns.join(', ') : ''));
    lines.push('');
    lines.push('**Question (EN)**');
    lines.push('');
    lines.push(card.question.en);
    lines.push('');
    lines.push('**Вопрос (RU)**');
    lines.push('');
    lines.push(card.question.ru);
    lines.push('');
    lines.push('**Hints / Подсказки**');
    lines.push('');
    card.hints.forEach((hint, index) => {
      lines.push((index + 1) + '. **EN:** ' + hint.en);
      lines.push('   **RU:** ' + hint.ru);
    });
    lines.push('');
    lines.push('**Model answer (EN)**');
    lines.push('');
    lines.push(card.answer.en);
    lines.push('');
    lines.push('**Пример ответа (RU)**');
    lines.push('');
    lines.push(card.answer.ru);
    lines.push('');
  }
}

lines.push('---');
lines.push('');
lines.push('Generated from `' + 'Assignment_1_EquipLend_Defence_Question_Bank.xlsx' + '` via `npm run import`, then this handout via `npm run export`.');
lines.push('');

await writeFile(join(root, 'question-bank.md'), lines.join('\n'), 'utf8');
console.log('Exported question-bank.md — ' + bank.questions.length + ' bilingual cards across ' + bank.categories.length + ' topic groups.');
