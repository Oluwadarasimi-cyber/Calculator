// src/mathEngine.ts
// Pure TypeScript math engine – no external imports.
// Supports basic arithmetic, scientific functions (sin, cos, tan, log, sqrt, etc.),
// parentheses, exponentiation (^), degree‑based trigonometry, and error handling.
// Result is rounded to 6 decimal places for display.

type Token =
  | { type: 'number'; value: number }
  | { type: 'operator'; value: string }
  | { type: 'function'; name: string }
  | { type: 'leftParen' }
  | { type: 'rightParen' };

const operators: Record<
  string,
  { precedence: number; assoc: 'left' | 'right'; fn: (a: number, b: number) => number }
> = {
  '+': { precedence: 2, assoc: 'left', fn: (a, b) => a + b },
  '-': { precedence: 2, assoc: 'left', fn: (a, b) => a - b },
  '*': { precedence: 3, assoc: 'left', fn: (a, b) => a * b },
  '/': { precedence: 3, assoc: 'left', fn: (a, b) => a / b },
  '^': { precedence: 4, assoc: 'right', fn: (a, b) => Math.pow(a, b) },
};

const functions: Record<string, (x: number) => number> = {
  sin: (x) => Math.sin((x * Math.PI) / 180),   // degrees
  cos: (x) => Math.cos((x * Math.PI) / 180),
  tan: (x) => Math.tan((x * Math.PI) / 180),
  asin: (x) => (Math.asin(x) * 180) / Math.PI,
  acos: (x) => (Math.acos(x) * 180) / Math.PI,
  atan: (x) => (Math.atan(x) * 180) / Math.PI,
  log: (x) => Math.log10(x),
  ln: (x) => Math.log(x),
  sqrt: (x) => Math.sqrt(x),
  abs: (x) => Math.abs(x),
};

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  const clean = expr.replace(/\s+/g, '');
  let i = 0;

  while (i < clean.length) {
    const char = clean[i];

    // Number (including decimal)
    if (/[0-9.]/.test(char)) {
      let numStr = char;
      i++;
      while (i < clean.length && /[0-9.]/.test(clean[i])) {
        numStr += clean[i];
        i++;
      }
      if (numStr.split('.').length > 2) throw new Error('Invalid number');
      tokens.push({ type: 'number', value: parseFloat(numStr) });
      continue;
    }

    // Parentheses
    if (char === '(') {
      tokens.push({ type: 'leftParen' });
      i++;
      continue;
    }
    if (char === ')') {
      tokens.push({ type: 'rightParen' });
      i++;
      continue;
    }

    // Operators
    if (operators[char]) {
      tokens.push({ type: 'operator', value: char });
      i++;
      continue;
    }

    // Functions / constants (letters)
    if (/[a-zA-Z]/.test(char)) {
      let name = char;
      i++;
      while (i < clean.length && /[a-zA-Z]/.test(clean[i])) {
        name += clean[i];
        i++;
      }
      if (functions[name]) {
        tokens.push({ type: 'function', name });
      } else if (name === 'π' || name === 'pi') {
        tokens.push({ type: 'number', value: Math.PI });
      } else if (name === 'e') {
        tokens.push({ type: 'number', value: Math.E });
      } else {
        throw new Error(`Unknown identifier: ${name}`);
      }
      continue;
    }

    throw new Error(`Unexpected character: ${char}`);
  }

  return tokens;
}

// Shunting‑Yard algorithm → Reverse Polish Notation (RPN)
function toRPN(tokens: Token[]): Token[] {
  const output: Token[] = [];
  const opStack: Token[] = [];

  for (const token of tokens) {
    if (token.type === 'number') {
      output.push(token);
    } else if (token.type === 'function') {
      opStack.push(token);
    } else if (token.type === 'operator') {
      while (
        opStack.length &&
        (opStack[opStack.length - 1].type === 'operator' ||
          opStack[opStack.length - 1].type === 'function')
      ) {
        const top = opStack[opStack.length - 1];
        if (
          (top.type === 'operator' &&
            ((operators[top.value].precedence > operators[token.value].precedence) ||
              (operators[top.value].precedence === operators[token.value].precedence &&
                operators[token.value].assoc === 'left'))) ||
          top.type === 'function'
        ) {
          output.push(opStack.pop()!);
          continue;
        }
        break;
      }
      opStack.push(token);
    } else if (token.type === 'leftParen') {
      opStack.push(token);
    } else if (token.type === 'rightParen') {
      while (opStack.length && opStack[opStack.length - 1].type !== 'leftParen') {
        output.push(opStack.pop()!);
      }
      if (!opStack.length) throw new Error('Mismatched parentheses');
      // pop '('
      opStack.pop();
      // if function on top, pop it
      if (opStack.length && opStack[opStack.length - 1].type === 'function') {
        output.push(opStack.pop()!);
      }
    }
  }

  while (opStack.length) {
    const top = opStack.pop()!;
    if (top.type === 'leftParen' || top.type === 'rightParen')
      throw new Error('Mismatched parentheses');
    output.push(top);
  }

  return output;
}

// Evaluate RPN
function evalRPN(rpn: Token[]): number {
  const stack: number[] = [];

  for (const token of rpn) {
    if (token.type === 'number') {
      stack.push(token.value);
    } else if (token.type === 'operator') {
      if (stack.length < 2) throw new Error('Invalid expression');
      const b = stack.pop()!;
      const a = stack.pop()!;
      const result = operators[token.value].fn(a, b);
      if (!isFinite(result)) throw new Error('Math error');
      stack.push(result);
    } else if (token.type === 'function') {
      if (stack.length < 1) throw new Error('Invalid function usage');
      const a = stack.pop()!;
      const result = functions[token.name](a);
      if (!isFinite(result)) throw new Error('Math error');
      stack.push(result);
    }
  }

  if (stack.length !== 1) throw new Error('Invalid expression');
  return stack[0];
}

// Public API ---------------------------------------------------------

export function evaluateExpression(expr: string): string {
  try {
    const tokens = tokenize(expr);
    const rpn = toRPN(tokens);
    const raw = evalRPN(rpn);
    // Round to 6 decimal places, strip trailing zeros
    const rounded = Math.round(raw * 1e6) / 1e6;
    return rounded.toString();
  } catch (e: any) {
    return `Error: ${e.message}`;
  }
}
