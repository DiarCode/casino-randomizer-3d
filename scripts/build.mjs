#!/usr/bin/env node
/**
 * Build the single-file machine: index.html
 * Everything — fonts, CSS, question bank, app — is inlined so the file
 * works offline, from a USB stick, or attached to an email.
 */
import { readFile, readdir, writeFile, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const read = path => readFile(join(root, path), 'utf8');
const readDir = async path => (await readdir(join(root, path))).filter(name => name.endsWith('.js') || name.endsWith('.css'));

const template = await read('src/template.html');
const fonts = await read('assets/fonts.css');

const styleFiles = (await readDir('src/styles')).filter(name => name.endsWith('.css')).sort();
const styles = (await Promise.all(styleFiles.map(file => read(join('src/styles', file))))).join('\n');

const questionFiles = await readDir('src/questions');
questionFiles.sort((a, b) => (a === 'core.js' ? -1 : b === 'core.js' ? 1 : a.localeCompare(b)));
const questions = (await Promise.all(questionFiles.map(file => read(join('src/questions', file))))).join('\n');

const appFiles = (await readDir('src/app')).filter(name => name.endsWith('.js')).sort();
const app = (await Promise.all(appFiles.map(file => read(join('src/app', file))))).join('\n');

let html = template
  .replace('/*__FONTS__*/', () => fonts)
  .replace('/*__STYLES__*/', () => styles)
  .replace('/*__QUESTIONS__*/', () => questions)
  .replace('/*__APP__*/', () => app);

const banner = `<!--
  The Requirements Draw — EquipLend question machine
  Built ${new Date().toISOString()}
  Questions: Assignment_1_EquipLend_Defence_Question_Bank.xlsx (RU/EN),
             imported by scripts/import-xlsx.py. 40 questions, six topic groups.
  Fonts: Fraunces, PT Serif and Manrope (SIL OFL).
  This file is self-contained. Open it in any modern browser.
-->\n`;
html = html.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n' + banner);

await writeFile(join(root, 'index.html'), html, 'utf8');
const info = await stat(join(root, 'index.html'));
const kb = (info.size / 1024).toFixed(0);
console.log('Built index.html — ' + kb + ' KB');
console.log('  styles: ' + styleFiles.length + ' files · questions: ' + questionFiles.length + ' files · app: ' + appFiles.length + ' files');
if (html.includes('/*__')) {
  console.warn('Warning: an unreplaced build placeholder remains.');
  process.exitCode = 1;
}
