import { compile, parse, simplify } from 'mathjs';

const SUPERSCRIPT_MAP = {
  '⁰': '^0',
  '¹': '^1',
  '²': '^2',
  '³': '^3',
  '⁴': '^4',
  '⁵': '^5',
  '⁶': '^6',
  '⁷': '^7',
  '⁸': '^8',
  '⁹': '^9'
};

/**
 * Normalizes student mathematical input (German & standard notation) into
 * clean mathjs-compatible syntax without relying on fragile string matching.
 */
export function normalizeMathInput(rawInput, variable = 'x') {
  if (typeof rawInput !== 'string') return '';
  let expr = rawInput.trim();
  if (!expr) return '';

  // Strip optional LHS prefixes like "f'(x) =", "u'(x) =", "g'(u) =", "y ="
  expr = expr.replace(/^[a-zA-Z]['′]?\s*\(\s*[a-zA-Z]\s*\)\s*=\s*/u, '');
  expr = expr.replace(/^[a-zA-Z]['′]?\s*=\s*/u, '');

  // Replace unicode minus, multiplication dots, and German decimal commas
  expr = expr
    .replace(/[−–—]/g, '-')
    .replace(/[·⋅×]/g, '*')
    .replace(/÷/g, '/')
    .replace(/\[/g, '(')
    .replace(/\]/g, ')')
    .replace(/\{/g, '(')
    .replace(/\}/g, ')')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/π/g, 'pi');

  // Replace unicode superscripts (x², x³, x⁴, etc.)
  expr = expr.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (ch) => SUPERSCRIPT_MAP[ch] || ch);

  // Normalize trig/exp function names (case-insensitive, also after digits like 2Cos(2x))
  expr = expr.replace(/(^|[^a-zA-Z])(sin|cos|tan|exp)(?![a-zA-Z])/gi, (_, pre, fn) => `${pre}${fn.toLowerCase()}`);

  // Normalize uppercase Euler's E^... -> e^...
  expr = expr.replace(/(^|[^a-zA-Z])E(\s*\^)/g, '$1e$2');

  const varEsc = variable.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Separate implicit multiplication right before e^... BEFORE converting e^... -> exp(...)
  // Handles: 2e^2x, 2e^(2x), 2e^-2x, xe^x, 2xe^2x, (2x+1)e^x
  expr = expr.replace(
    new RegExp(`(\\d|\\)|(?:^|[^a-zA-Z])${varEsc})\\s*(e\\s*\\^)`, 'g'),
    '$1*$2'
  );

  // Separate implicit multiplication before function names (e.g. 2cos(2x), 2cos2x, 2exp(x), xsin(x))
  expr = expr.replace(
    new RegExp(`(\\d|\\)|(?:^|[^a-zA-Z])${varEsc})\\s*(sin|cos|tan|exp)(?![a-zA-Z])`, 'g'),
    '$1*$2'
  );

  // Normalize e^(...) and e^2x / e^-2x / e^x -> exp(...) while preserving mathjs `e` constant
  expr = expr.replace(/\be\s*\^\s*\(/g, 'exp(');
  expr = expr.replace(/\be\s*\^\s*([+-]?\d*\.?\d*[a-zA-Z](?:\^\d+)?)(?![a-zA-Z])/g, 'exp($1)');

  // Normalize trig without parentheses: sin x, cos 2x, cos2x -> sin(x), cos(2x)
  expr = expr.replace(/\b(sin|cos|tan)\s*([+-]?\d*\.?\d*[a-zA-Z](?:\^\d+)?)(?![a-zA-Z(])/g, '$1($2)');

  // Insert remaining implicit multiplication safely:
  // 1) number followed by variable, function, or "(" -> e.g. 2x, 3sin(x), 4(x+1), 2(e^x)
  expr = expr.replace(/(\d)\s*([a-zA-Z(])/g, '$1*$2');
  // 2) ")" followed by "(", number, or letter -> e.g. (x+1)(x-2), (x+1)2, (x+1)x
  expr = expr.replace(/\)\s*([a-zA-Z0-9(])/g, ')*$1');
  // 3) variable (x or u) followed by "(" -> e.g. x(2x-1)
  expr = expr.replace(new RegExp(`\\b(${varEsc})\\s*\\(`, 'g'), '$1*(');
  // 4) variable followed by function name like x*sin(x) written as xsin(x) or xexp(x)
  expr = expr.replace(new RegExp(`\\b(${varEsc})\\s*(sin|cos|tan|exp)\\b`, 'g'), '$1*$2');
  // 5) ")" followed by "^" stays intact (handled above)

  // Clean accidental whitespace
  expr = expr.replace(/\s+/g, ' ').trim();
  return expr;
}

/**
 * Compiles a student or expected mathematical expression into a fast evaluator function.
 */
export function compileMathExpression(rawInput, variable = 'x', lang = 'de') {
  const isEn = lang === 'en';
  const normalized = normalizeMathInput(rawInput, variable);
  if (!normalized) {
    return {
      ok: false,
      error: isEn
        ? 'Please enter a mathematical expression.'
        : 'Bitte gib einen mathematischen Ausdruck ein.',
      normalized: ''
    };
  }

  // Disallow logarithms & inverse trig per curriculum requirement
  if (/\b(ln|log|log10|log2|asin|acos|atan|arcsin|arccos|arctan)\b/i.test(normalized)) {
    return {
      ok: false,
      error: isEn
        ? 'Logarithmic and inverse trigonometric functions are not part of this exercise area.'
        : 'Logarithmus- und Arkusfunktionen gehören nicht zu diesem Aufgabenbereich.',
      normalized
    };
  }

  try {
    const parsedNode = parse(normalized);
    const compiled = compile(normalized);

    // Quick test evaluation to ensure no unknown symbols exist
    const testScope = { [variable]: 1.2345, e: Math.E, pi: Math.PI };
    const testVal = compiled.evaluate(testScope);
    if (typeof testVal !== 'number' && typeof testVal !== 'bigint') {
      return {
        ok: false,
        error: isEn
          ? 'The expression does not evaluate to a valid numerical value.'
          : 'Der Ausdruck ergibt keinen gültigen Zahlenwert.',
        normalized
      };
    }

    const fn = (val) => {
      try {
        const res = compiled.evaluate({ [variable]: val, e: Math.E, pi: Math.PI });
        return typeof res === 'number' && Number.isFinite(res) ? res : NaN;
      } catch {
        return NaN;
      }
    };

    return {
      ok: true,
      fn,
      node: parsedNode,
      normalized,
      error: null
    };
  } catch {
    return {
      ok: false,
      error: isEn
        ? 'Could not parse the expression. Check parentheses, exponents (e.g. x^2), and operators.'
        : 'Der Ausdruck konnte nicht gelesen werden. Prüfe Klammern, Potenzen (z. B. x^2) und Rechenzeichen.',
      normalized
    };
  }
}

/**
 * Attempts symbolic equivalence via mathjs simplify((a) - (b)) === 0.
 */
export function areSymbolicallyEqual(normA, normB) {
  try {
    const diff = simplify(`(${normA}) - (${normB})`);
    const asString = diff.toString().replace(/\s+/g, '');
    return asString === '0' || asString === '-0';
  } catch {
    return false;
  }
}
