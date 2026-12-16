// Zet het versienummer en de datum en tijd van de laatste wijziging in de online kopie van de site (Remy, 16-12-2026).
// Elke wijziging op main telt: een directe push en een wens via Weaver. Het nummer staat dus nergens met de hand in git;
// het wordt bij het online zetten uitgerekend, zodat Weaver er niets van hoeft te weten en er niet op kan botsen.
//
// Gebruik: node scripts/versie-stempel.mjs <map met index.html> [commit]
// Regel: b1e8e83 (STARTER-1) was v1.0.2; elke commit op main daarna is één hoger. De tijd is die van de commit, in Nederlandse tijd.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const BASIS = 'b1e8e83';
export const BASIS_NR = 2;

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

/** Het versienummer en de datum en tijd voor een commit. */
export function versieVan(commit = 'HEAD') {
  const nr = BASIS_NR + Number(git('rev-list', '--count', `${BASIS}..${commit}`));
  const tijd = new Date(git('log', '-1', '--format=%cI', commit));
  const deel = Object.fromEntries(new Intl.DateTimeFormat('nl-NL', {
    timeZone: 'Europe/Amsterdam', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(tijd).map((p) => [p.type, p.value]));
  return { versie: `v1.0.${nr}`, tijd: `${deel.day}-${deel.month}-${deel.year} ${deel.hour}:${deel.minute}` };
}

/** Vervangt de inhoud van het versielabel. Gooit een fout als het label er niet (precies één keer) staat. */
export function stempel(html, { versie, tijd }) {
  const label = /(<small class="versie"[^>]*>)[\s\S]*?(<\/small>)/g;
  const aantal = (html.match(label) || []).length;
  if (aantal !== 1) throw new Error(`versielabel ${aantal} keer gevonden in index.html, verwacht 1`);
  return html.replace(label, `$1${versie} <span class="versie-tijd">${tijd}</span>$2`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  const map = process.argv[2];
  if (!map) { console.error('Gebruik: node scripts/versie-stempel.mjs <map> [commit]'); process.exit(2); }
  const bestand = path.join(map, 'index.html');
  const v = versieVan(process.argv[3] || 'HEAD');
  writeFileSync(bestand, stempel(readFileSync(bestand, 'utf8'), v));
  console.log(`${v.versie} ${v.tijd}`);
}
