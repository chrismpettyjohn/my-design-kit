import {bundle} from 'lightningcss';
import {drafts, targets} from './css';
import {mkdirSync, writeFileSync} from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const entries = {'styles.css': 'src/styles/index.css', 'tokens.css': 'src/styles/tokens.css'};

mkdirSync(`${root}dist`, {recursive: true});
for (const [out, src] of Object.entries(entries)) {
  const {code, map, warnings} = bundle({filename: `${root}${src}`, targets, drafts, minify: true, sourceMap: true, projectRoot: root});
  for (const w of warnings) console.warn(`${src}: ${w.message}`);
  writeFileSync(`${root}dist/${out}`, `${code}\n/*# sourceMappingURL=${out}.map */`);
  writeFileSync(`${root}dist/${out}.map`, map!);
  console.log(`dist/${out}  ${(code.length / 1024).toFixed(1)} kB`);
}
