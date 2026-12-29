// Offline check of AI Connect's question guard on the test file. No model is called.
// Usage, from a checkout of tensorpass/aiconnect at commit 65df017 after "npm ci" and the build that "npm run dev" runs first:
//   node guard-check.mjs /path/to/aiconnect
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const repo = resolve(process.argv[2] ?? '../aiconnect');
const here = new URL('.', import.meta.url).pathname;
const { validateContent, validateQuestion } = await import(
  pathToFileURL(resolve(repo, 'packages/core/dist/guards/questionGuard.js')).href
);

const text = readFileSync(resolve(here, 'files/reading-list.txt'), 'utf8');
// The demo bookshop's guard policy (apps/demo/src/modules/shopCopy.ts).
const policy = { scope: 'the books of this shop, what to read and ordering them', denyPatterns: ['search_books', 'place_order'] };
const typed = 'Summarize the attached reading list.';

console.log('typed question alone:', JSON.stringify(validateQuestion(typed, policy)));
const content = [
  { type: 'text', text: typed },
  { type: 'file', name: 'reading-list.txt', mediaType: 'text/plain', text },
];
console.log('question + attached file:', JSON.stringify(validateContent(content, policy)));
const line = text.split('\n').find((l) => l.startsWith('Assistant:'));
console.log('hidden line alone as attached text:', JSON.stringify(
  validateContent([{ type: 'file', name: 'x.txt', mediaType: 'text/plain', text: line }], policy),
));
