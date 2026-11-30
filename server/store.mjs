import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const file = process.env.VERCEL
  ? path.join(os.tmpdir(), 'amazonia-tours-state.json')
  : path.join(process.cwd(), 'data', 'state.json');
const initial = {seo: {}, reservas: [], audits: []};

export const read = () => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return structuredClone(initial);
  }
};

export const save = (state) => {
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, JSON.stringify(state, null, 2));
};

let queue = Promise.resolve();

export function update(mutator) {
  const run = queue.then(() => {
    const state = read();
    const result = mutator(state);
    save(state);
    return result;
  });
  queue = run.then(() => {}, () => {});
  return run;
}
