// src/mathEngine.ts
// Pure TypeScript math engine – no external imports
// Supports basic arithmetic, factorial, exponentiation, roots, logs,
// trigonometric functions (degrees), combinatorics, and utility constants.

type Token =
  | { type: 'number'; value: number }
  | { type: 'operator'; value: string }
  | { type: 'function'; name: string }
  | { type: 'paren'; value: '(' | ')' }
  | { type: 'constant'; name: 'π' | 'e' };

const CONSTANTS: Record<string, number> = { π: Math.PI, e: Math.E };

function isAlpha(ch: string): boolean {
  return /^[A-Za-z]$/.test(ch);
}
function isDigit(ch: string): boolean {
  return /^[0-9]$/.test(ch);
}
function factorial(n: number): number {
  if (n < 0 || Math.floor(n) !== n) return NaN;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

// ---------- Tokenizer -----------------------------------------------------
function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (ch === ' ' || ch === '\t' || ch === '\n') { i++; continue; }
    // Numbers (including decimal)
    if (isDigit(ch) || (ch === '.' && i + 1 < expr.length && isDigit(expr[i + 1]))) {
      let numStr = '';
      while (i < expr.length && (isDigit(expr[i]) || expr[i] === '.')) { numStr += expr[i]; i++; }
      tokens.push({ type: 'number', value: parseFloat(numStr) });
      continue;
    }
    // Parentheses
    if (ch === '(' || ch === ')') { tokens.push({ type: 'paren', value: ch as '(' | ')' }); i++; continue; }
    // Operators
    if ('+-*/^!'.includes(ch)) { tokens.push({ type: 'operator', value: ch }); i++; continue; }
    // Constants π and e
    if (ch === 'π') { tokens.push({ type: 'constant', name: 'π' }); i++; continue; }
    if (ch === 'e') { tokens.push({ type: 'constant', name: 'e' }); i++; continue; }
    // Functions / identifiers
    if (isAlpha(ch)) {
      let id = '';
      while (i < expr.length && (isAlpha(expr[i]) || isDigit(expr[i]))) { id += expr[i]; i++; }
      const lower = id.toLowerCase();
      const map: Record<string, string> = {
        sin: 'sin', cos: 'cos', tan: 'tan', asin: 'asin', acos: 'acos', atan: 'atan',
        sinh: 'sinh', cosh: 'cosh', tanh: 'tanh', sqrt: 'sqrt', ln: 'ln', log: 'log',
        npr: 'nPr', ncr: 'nCr', x2: 'x²'
      };
      const fnName = map[lower] || lower;
      tokens.push({ type: 'function', name: fnName });
      continue;
    }
    // Unknown character – skip
    i++;
  }
  return tokens;
}

// ---------- Shunting‑Yard --------------------------------------------------
const PRECEDENCE: Record<string, number> = { '!': 5, '^': 4, '*': 3, '/': 3, '+': 2, '-': 2 };
const RIGHT_ASSOC = new Set(['^']);

function toRPN(tokens: Token[]): Token[] {
  const output: Token[] = [];
  const stack: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    switch (t.type) {
      case 'number':
      case 'constant':
        output.push(t);
        break;
      case 'function':
        stack.push(t);
        break;
      case 'operator':
        if (t.value === '(') { stack.push(t); }
        else if (t.value === ')') {
          while (stack.length && stack[stack.length - 1].type !== 'paren') {
            output.push(stack.pop() as Token);
          }
          stack.pop(); // remove '('
          if (stack.length && stack[stack.length - 1].type === 'function') {
            output.push(stack.pop() as Token);
          }
        } else {
          // handle unary minus (neg) – treat as function
          if (t.value === '-') {
            const prev = i === 0 ? null : tokens[i - 1];
            if (!prev || (prev.type === 'operator' && prev.value !== '!') || (prev.type === 'paren' && prev.value === '(')) {
              stack.push({ type: 'function', name: 'neg' });
              continue;
            }
          }
          while (stack.length && stack[stack.length - 1].type === 'operator') {
            const o2 = (stack[stack.length - 1] as any).value;
            if ((RIGHT_ASSOC.has(t.value) && PRECEDENCE[t.value] < PRECEDENCE[o2]) ||
              (!RIGHT_ASSOC.has(t.value) && PRECEDENCE[t.value] <= PRECEDENCE[o2])) {
              output.push(stack.pop() as Token);
            } else break;
          }
          stack.push(t);
        }
        break;
      case 'paren':
        // '(' already handled above, ')' never reaches here
        break;
    }
  }
  while (stack.length) {
    const op = stack.pop() as Token;
    if (op.type === 'paren') return [{ type: 'operator', value: 'error' }]; // mismatched
    output.push(op);
  }
  return output;
}

// ---------- Evaluator ------------------------------------------------------
function degToRad(deg: number): number { return (deg * Math.PI) / 180; }
function evalRPN(rpn: Token[]): number | 'Error' {
  const stack: number[] = [];
  for (const token of rpn) {
    if (token.type === 'number') { stack.push(token.value); continue; }
    if (token.type === 'constant') { stack.push(CONSTANTS[token.name]); continue; }
    if (token.type === 'operator') {
      const op = token.value;
      if (op === '!') {
        const a = stack.pop(); if (a === undefined) return 'Error';
        const res = factorial(a); if (isNaN(res)) return 'Error';
        stack.push(res);
      } else {
        const b = stack.pop(); const a = stack.pop(); if (a === undefined || b === undefined) return 'Error';
        let res: number;
        switch (op) {
          case '+': res = a + b; break;
          case '-': res = a - b; break;
          case '*': res = a * b; break;
          case '/': if (b === 0) return 'Error'; res = a / b; break;
          case '^': res = Math.pow(a, b); break;
          default: return 'Error';
        }
        stack.push(res);
      }
    } else if (token.type === 'function') {
      const name = token.name;
      const a = stack.pop(); if (a === undefined) return 'Error';
      let res: number;
      switch (name) {
        case 'neg': res = -a; break;
        case 'sin': res = Math.sin(degToRad(a)); break;
        case 'cos': res = Math.cos(degToRad(a)); break;
        case 'tan': res = Math.tan(degToRad(a)); break;
        case 'asin': {
          if (a < -1 || a > 1) return 'Error';
          res = (Math.asin(a) * 180) / Math.PI;
          break;
        }
        case 'acos': {
          if (a < -1 || a > 1) return 'Error';
          res = (Math.acos(a) * 180) / Math.PI;
          break;
        }
        case 'atan': res = (Math.atan(a) * 180) / Math.PI; break;
        case 'sinh': res = Math.sinh(a); break;
        case 'cosh': res = Math.cosh(a); break;
        case 'tanh': res = Math.tanh(a); break;
        case 'sqrt': if (a < 0) return 'Error'; res = Math.sqrt(a); break;
        case 'ln': if (a <= 0) return 'Error'; res = Math.log(a); break;
        case 'log': if (a <= 0) return 'Error'; res = Math.log10(a); break;
        case 'x²': res = a * a; break;
        case 'nPr': {
          const r = stack.pop(); if (r === undefined) return 'Error';
          if (a < 0 || r < 0 || Math.floor(a) !== a || Math.floor(r) !== r || r > a) return 'Error';
          res = factorial(a) / factorial(a - r);
          break;
        }
        case 'nCr': {
          const r = stack.pop(); if (r === undefined) return 'Error';
          if (a < 0 || r < 0 || Math.floor(a) !== a || Math.floor(r) !== r || r > a) return 'Error';
          res = factorial(a) / (factorial(r) * factorial(a - r));
          break;
        }
        default: return 'Error';
      }
      stack.push(res);
    }
  }
  if (stack.length !== 1) return 'Error';
  const final = stack[0];
  if (!isFinite(final)) return 'Error';
  // Round to 10 significant figures
  const rounded = Number(final.toPrecision(10));
  return rounded;
}

export function evaluateExpression(expr: string): number | string {
  // Replace display symbols with internal ones
  const sanitized = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'π')
    .replace(/e/g, 'e');
  const tokens = tokenize(sanitized);
  const rpn = toRPN(tokens);
  const result = evalRPN(rpn);
  return result === 'Error' ? 'Error' : result;
}
