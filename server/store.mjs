import fs from 'node:fs';
import path from 'node:path';

const file = path.join(process.cwd(), 'data', 'state.json');
const initial = {seo: {}, reservas: [], audits: []};

export const read = () => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return structuredClone(initial);
  }
};

export const save = (state) => fs.writeFileSync(file, JSON.stringify(state, null, 2));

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
