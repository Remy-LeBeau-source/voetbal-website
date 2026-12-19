// Mutatieproef op de eigen regels (bouwen.md §2.4, 19-12-2026). Eén keer per release, of per week.
// Het script saboteert telkens één regel, draait de tests en zet de regel daarna altijd terug.
// Blijft de suite groen bij een sabotage, dan is dat een blinde vlek: schrijf er een test bij en leg het vast.
//
// Gebruik: node scripts/mutatieproef.mjs [extra opties voor playwright, bijv. -c pw-lokaal.config.ts]
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const MUTATIES = [
  { bestand: 'index.html', naam: 'getal mag negatief zijn', van: '&& x >= 0;', naar: ';' },
  { bestand: 'index.html', naam: 'oneindig getal toegestaan', van: 'Number.isFinite(x) && ', naar: '' },
  { bestand: 'index.html', naam: 'soortcontrole weg', van: "if (typeof w !== typeof std || Array.isArray(w) !== Array.isArray(std)) return std;", naar: '' },
  { bestand: 'index.html', naam: 'inlognaam niet getoetst', van: 'Object.hasOwn(GEBRUIKERS, bewaard) ? bewaard : null', naar: 'bewaard' },
  { bestand: 'index.html', naam: 'fout wachtwoord accepteren', van: "GEBRUIKERS[naam] === inlogWachtwoord.value", naar: "true" },
  { bestand: 'scripts/versie-stempel.mjs', naam: 'versienummer telt af', van: 'BASIS_NR + Number(', naar: 'BASIS_NR - Number(' },
  { bestand: 'scripts/versie-stempel.mjs', naam: 'label meer dan eens toegestaan', van: 'if (aantal !== 1)', naar: 'if (aantal < 1)' },
];

const extra = process.argv.slice(2);
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const draai = (args) => spawnSync(npx, args, { stdio: 'ignore', shell: process.platform === 'win32' }).status;

if (draai(['bddgen']) !== 0 || draai(['playwright', 'test', '--grep-invert', '@zelf', ...extra]) !== 0) {
  console.error('De suite is zonder sabotage al rood; eerst herstellen.'); process.exit(2);
}
let blind = 0;
for (const m of MUTATIES) {
  const oud = readFileSync(m.bestand, 'utf8');
  if (oud.split(m.van).length !== 2) { console.log(`?  ${m.naam}: tekst niet precies één keer gevonden (script bijwerken)`); blind++; continue; }
  writeFileSync(m.bestand, oud.replace(m.van, m.naar));
  let status;
  try { status = draai(['playwright', 'test', '--grep-invert', '@zelf', '-x', ...extra]); } finally { writeFileSync(m.bestand, oud); }
  if (status === 0) blind++;
  console.log(`${status === 0 ? 'BLIND' : 'ok   '}  ${m.naam}`);
}
console.log(blind ? `${blind} van ${MUTATIES.length} sabotages niet gevangen` : `alle ${MUTATIES.length} sabotages gevangen`);
process.exit(blind ? 1 : 0);
