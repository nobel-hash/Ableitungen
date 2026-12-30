import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';
import {
  ADVENT_DAYS,
  ALL_CORE_TASKS,
  LEARNING_AREAS,
  MAX_TOTAL_POINTS,
  NEW_YEAR_GIFT_POINTS,
  computePlatformStats
} from '../src/data/curriculum2027.js';
import {
  DERIVATIVE_RULES,
  CURATED_RULE_TASKS,
  generateRandomRuleTask
} from '../src/exercises/derivative-rules/rulesCatalog.js';
import { generateRandomMatchingSet } from '../src/exercises/matching/matchingGenerator.js';
import {
  areExpressionsEquivalent,
  evaluateDrawnDerivative
} from '../src/math/answerChecker.js';
import {
  SUSPEND_DATA_LIMIT,
  createDefaultState,
  deserializeProgress,
  serializeProgress
} from '../src/scorm/progressStorage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function collectJsFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectJsFiles(full));
    } else if (/\.(js|jsx|mjs)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

const filesToCheck = [
  path.join(ROOT_DIR, 'vite.config.js'),
  ...collectJsFiles(path.join(ROOT_DIR, 'src')),
  ...collectJsFiles(path.join(ROOT_DIR, 'scripts'))
];

let hasErrors = false;
function fail(msg) {
  hasErrors = true;
  console.error('FEHLER:', msg);
}

// 1. Syntax check all JS/JSX/MJS files via esbuild
for (const filePath of filesToCheck) {
  const source = fs.readFileSync(filePath, 'utf8');
  const loader = filePath.endsWith('.jsx') ? 'jsx' : 'js';
  try {
    transformSync(source, {
      loader,
      sourcefile: path.relative(ROOT_DIR, filePath),
      format: 'esm'
    });
  } catch (err) {
    fail(`Syntaxfehler in ${path.relative(ROOT_DIR, filePath)}: ${err.message}`);
  }
}

// 2. Verify Advent Calendar contains STRICTLY Days 20-24 (no Days 1-19) with EXACTLY 1 single task per day
const adventDayNumbers = ADVENT_DAYS.map((d) => d.day);
if (JSON.stringify(adventDayNumbers) !== JSON.stringify([20, 21, 22, 23, 24])) {
  fail(`Adventskalender muss exakt die Tage [20,21,22,23,24] enthalten, gefunden: ${JSON.stringify(adventDayNumbers)}`);
}
for (const d of ADVENT_DAYS) {
  if (!Array.isArray(d.taskIds) || d.taskIds.length !== 1) {
    fail(`Advents-Tag ${d.day} muss genau 1 Einzelaufgabe enthalten, gefunden: ${d.taskIds?.length}`);
  }
}

// 2b. Verify exact 50-point budget: 45 task points + 5 New Year gift points = 50
const taskPointSum = ALL_CORE_TASKS.reduce((s, t) => s + t.maxPoints, 0);
if (taskPointSum !== 45 || NEW_YEAR_GIFT_POINTS !== 5 || MAX_TOTAL_POINTS !== 50) {
  fail(`Punktebudget fehlerhaft: Aufgaben=${taskPointSum} (erwartet 45), Geschenk=${NEW_YEAR_GIFT_POINTS} (erwartet 5), Gesamt=${MAX_TOTAL_POINTS} (erwartet 50)`);
}

// 3. Verify all 3 Learning Areas & all 7 Derivative Rules (NO logarithms or arcus functions)
if (LEARNING_AREAS.length !== 3) {
  fail(`Erwartet 3 Aufgabenbereiche, gefunden: ${LEARNING_AREAS.length}`);
}

const expectedRuleIds = [
  'konstantenregel',
  'potenzregel',
  'faktorregel',
  'summenregel',
  'produktregel',
  'quotientenregel',
  'kettenregel'
];
const actualRuleIds = DERIVATIVE_RULES.map((r) => r.id);
if (JSON.stringify(actualRuleIds) !== JSON.stringify(expectedRuleIds)) {
  fail(`Ableitungsregeln unvollständig: ${JSON.stringify(actualRuleIds)}`);
}

const forbiddenRegex = /\b(ln|log|arcsin|arccos|arctan|asin|acos|atan)\b/i;
for (const task of CURATED_RULE_TASKS) {
  const combined = `${task.functionPlain} ${task.finalAnswerExpr} ${task.functionTex}`;
  if (forbiddenRegex.test(combined)) {
    fail(`Verbotene Logarithmus-/Arkusfunktion in Aufgabe ${task.id} gefunden!`);
  }
}

// 4. Verify symbolic & numerical expression equivalence across rules
const eqTests = [
  ['0', '0', true],
  ['20x^3', '20*x^3', true],
  ['4*(3x^2 + 2)', '12*x^2 + 8', true],
  ['12x^3 − 4x + 5', '12*x^3 - 4*x + 5', true],
  ['2x*(2x - 1) + (x^2 + 3)*2', '6*x^2 - 2*x + 6', true],
  ['(2x*(2x-1) - 2*(x^2+1)) / (2x-1)^2', '(2*x^2 - 2*x - 2) / (2*x - 1)^2', true],
  ['4*(3x^2 + 2)^3 * 6x', '24*x*(3*x^2 + 2)^3', true],
  ['2*e^(2x)', '2*exp(2*x)', true],
  ['2*e^2x', '2*exp(2*x)', true],
  ['2e^2x', '2*exp(2*x)', true],
  ['2e^(2x)', '2*exp(2*x)', true],
  ['2e^{2x}', '2*exp(2*x)', true],
  ['e^2x * 2', '2*exp(2*x)', true],
  ['2e^x + (2x+1)e^x', '(2*x + 3)*exp(x)', true],
  ['2xe^2x', '2*x*exp(2*x)', true],
  ['e^2x', '2*exp(2*x)', false], // missing inner derivative factor must fail
  ['2cos(2x)', '2*cos(2*x)', true],
  ['2cos2x', '2*cos(2*x)', true],
  ['2*cos 2x', '2*cos(2*x)', true],
  ['-3*sin(3x)', '-3*sin(3*x)', true],
  ['3*sin(3x)', '-3*sin(3*x)', false], // sign error must fail
  ['ln(x)', '1/x', false] // log must be rejected
];
for (const [userExpr, expectedExpr, shouldPass] of eqTests) {
  const res = areExpressionsEquivalent(userExpr, expectedExpr);
  if (res.isCorrect !== shouldPass) {
    fail(`Äquivalenztest fehlgeschlagen für "${userExpr}" vs "${expectedExpr}" (erwartet ${shouldPass}, erhalten ${res.isCorrect})`);
  }
}

// 5. Verify mathematical sampling evaluation for Area 2 drawing (f(x) = x^3 - 3x => f'(x) = 3x^2 - 3)
const exactSketch = [];
for (let x = -2.4; x <= 2.41; x += 0.2) {
  exactSketch.push({ x, y: 3 * x * x - 3 + 0.15 });
}
const drawGood = evaluateDrawnDerivative(exactSketch, (x) => 3 * x * x - 3, [-2.5, 2.5], [-5, 9], 5);
if (!drawGood.passed || drawGood.earnedPoints < 4) {
  fail(`Zeichenbewertung hat korrekte Kurve zu streng bewertet: ${JSON.stringify(drawGood)}`);
}
const wrongSketch = exactSketch.map((p) => ({ x: p.x, y: -(3 * p.x * p.x - 3) }));
const drawBad = evaluateDrawnDerivative(wrongSketch, (x) => 3 * x * x - 3, [-2.5, 2.5], [-5, 9], 5);
if (drawBad.passed) {
  fail('Zeichenbewertung hat gespiegelte (falsche) Ableitung fälschlicherweise als bestanden gewertet.');
}

// 6. Verify procedural generators
const rndMatch = generateRandomMatchingSet();
if (!rndMatch || rndMatch.items.length !== 4) {
  fail('Zufallsgenerator für Bereich 1 lieferte keine 4 Funktionsgraphen.');
}
for (const ruleId of expectedRuleIds) {
  const rndRule = generateRandomRuleTask(ruleId, 'Mittel');
  if (!rndRule || rndRule.primaryRuleId !== ruleId) {
    fail(`Zufallsgenerator für Regel "${ruleId}" fehlgeschlagen.`);
  }
}

// 7. Verify SCORM suspend_data compactness (< 4096 chars) & resume guarantees
const fullState = createDefaultState();
fullState.startChoice = 'advent';
fullState.completedDays = [20, 21, 22, 23, 24];
fullState.fireworksDone = true;
fullState.newYearDone = true;
fullState.view = 'fireworks'; // even if saved on fireworks, newYearDone=true must resume on learning-dashboard
ALL_CORE_TASKS.forEach((t) => {
  fullState.taskResults[t.id] = { earnedPoints: t.maxPoints, maxPoints: t.maxPoints, passed: true };
});
const serialized = serializeProgress(fullState);
if (serialized.length >= SUSPEND_DATA_LIMIT) {
  fail(`SCORM suspend_data überschreitet 4096 Zeichen: ${serialized.length}`);
}
const restored = deserializeProgress(serialized);
if (restored.view !== 'learning-dashboard') {
  fail(`Resume-Regel verletzt: Nach abgeschlossenem Neujahr muss view="learning-dashboard" sein, war "${restored.view}"`);
}
const statsBeforeNY = computePlatformStats(restored.taskResults, false);
const statsAfterNY = computePlatformStats(restored.taskResults, true);
if (
  statsBeforeNY.totalEarned !== 45 ||
  statsAfterNY.giftPointsEarned !== 5 ||
  statsAfterNY.totalEarned !== 50 ||
  statsAfterNY.totalMax !== 50 ||
  statsAfterNY.percentScore !== 100 ||
  !statsAfterNY.isAllCompleted
) {
  fail(`50-Punkte-Gesamtauswertung fehlerhaft: beforeNY=${JSON.stringify(statsBeforeNY)} afterNY=${JSON.stringify(statsAfterNY)}`);
}

if (hasErrors) {
  process.exit(1);
}

console.log(
  `Lint & Fachprüfung erfolgreich: ${filesToCheck.length} JS/JSX/MJS-Dateien geprüft, Tage 20–24 (je 1 Einzelaufgabe), 3 Aufgabenbereiche (${ALL_CORE_TASKS.length} Kernaufgaben = 45 Pkt. + 5 Neujahrs-Geschenkpunkte = 50 Pkt.), alle 7 Ableitungsregeln, SCORM suspend_data (${serialized.length} Zeichen).`
);
