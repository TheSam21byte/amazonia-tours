import fs from 'node:fs';
import path from 'node:path';

const from = path.resolve('dist/client/index.html');
const to = path.resolve('dist/server/index.html');

if (fs.existsSync(from)) {
  fs.mkdirSync(path.dirname(to), {recursive: true});
  fs.renameSync(from, to);
}
