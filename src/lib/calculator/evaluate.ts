/**
 * A minimal, safe expression evaluator for calculator formulas.
 * Intentionally does NOT use eval()/Function() - it tokenizes and
 * parses a restricted grammar so formulas from JSON config files
 * cannot execute arbitrary code.
 *
 * Supported: + - * / ( ) unary -/!, comparisons == != < <= > >=,
 * boolean && || , ternary ?:, numeric and 'string' literals,
 * and variable identifiers resolved from the provided scope.
 */

export type EvalValue = number | string | boolean;
export type EvalScope = Record<string, EvalValue>;

type TokenType =
  | "number"
  | "string"
  | "ident"
  | "op"
  | "lparen"
  | "rparen"
  | "question"
  | "colon"
  | "eof";

interface Token {
  type: TokenType;
  value: string;
}

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const isDigit = (c: string) => c >= "0" && c <= "9";
  const isIdentStart = (c: string) => /[A-Za-z_]/.test(c);
  const isIdentPart = (c: string) => /[A-Za-z0-9_]/.test(c);

  while (i < expr.length) {
    const c = expr[i];
    if (c === " " || c === "\t" || c === "\n") {
      i++;
      continue;
    }
    if (c === "(") {
      tokens.push({ type: "lparen", value: c });
      i++;
      continue;
    }
    if (c === ")") {
      tokens.push({ type: "rparen", value: c });
      i++;
      continue;
    }
    if (c === "?") {
      tokens.push({ type: "question", value: c });
      i++;
      continue;
    }
    if (c === ":") {
      tokens.push({ type: "colon", value: c });
      i++;
      continue;
    }
    if (c === "'" || c === '"') {
      const quote = c;
      let j = i + 1;
      let str = "";
      while (j < expr.length && expr[j] !== quote) {
        str += expr[j];
        j++;
      }
      tokens.push({ type: "string", value: str });
      i = j + 1;
      continue;
    }
    if (isDigit(c) || (c === "." && isDigit(expr[i + 1] ?? ""))) {
      let j = i;
      let num = "";
      while (j < expr.length && /[0-9.]/.test(expr[j])) {
        num += expr[j];
        j++;
      }
      tokens.push({ type: "number", value: num });
      i = j;
      continue;
    }
    if (isIdentStart(c)) {
      let j = i;
      let ident = "";
      while (j < expr.length && isIdentPart(expr[j])) {
        ident += expr[j];
        j++;
      }
      tokens.push({ type: "ident", value: ident });
      i = j;
      continue;
    }
    const twoChar = expr.slice(i, i + 2);
    if (["==", "!=", "<=", ">=", "&&", "||"].includes(twoChar)) {
      tokens.push({ type: "op", value: twoChar });
      i += 2;
      continue;
    }
    if (["+", "-", "*", "/", "<", ">", "!"].includes(c)) {
      tokens.push({ type: "op", value: c });
      i++;
      continue;
    }
    throw new Error(`תו לא צפוי בנוסחה: "${c}"`);
  }
  tokens.push({ type: "eof", value: "" });
  return tokens;
}

class Parser {
  private tokens: Token[];
  private pos = 0;
  private scope: EvalScope;

  constructor(tokens: Token[], scope: EvalScope) {
    this.tokens = tokens;
    this.scope = scope;
  }

  private peek(): Token {
    return this.tokens[this.pos];
  }

  private next(): Token {
    return this.tokens[this.pos++];
  }

  private expect(type: TokenType): Token {
    const t = this.next();
    if (t.type !== type) {
      throw new Error(`שגיאת תחביר בנוסחה: ציפיתי ל-${type}, קיבלתי ${t.type}`);
    }
    return t;
  }

  parse(): EvalValue {
    const value = this.parseTernary();
    this.expect("eof");
    return value;
  }

  private parseTernary(): EvalValue {
    const cond = this.parseLogicalOr();
    if (this.peek().type === "question") {
      this.next();
      const whenTrue = this.parseTernary();
      this.expect("colon");
      const whenFalse = this.parseTernary();
      return cond ? whenTrue : whenFalse;
    }
    return cond;
  }

  private parseLogicalOr(): EvalValue {
    let left = this.parseLogicalAnd();
    while (this.peek().type === "op" && this.peek().value === "||") {
      this.next();
      const right = this.parseLogicalAnd();
      left = Boolean(left) || Boolean(right);
    }
    return left;
  }

  private parseLogicalAnd(): EvalValue {
    let left = this.parseComparison();
    while (this.peek().type === "op" && this.peek().value === "&&") {
      this.next();
      const right = this.parseComparison();
      left = Boolean(left) && Boolean(right);
    }
    return left;
  }

  private parseComparison(): EvalValue {
    let left = this.parseAdditive();
    while (
      this.peek().type === "op" &&
      ["==", "!=", "<", "<=", ">", ">="].includes(this.peek().value)
    ) {
      const op = this.next().value;
      const right = this.parseAdditive();
      switch (op) {
        case "==":
          left = left === right;
          break;
        case "!=":
          left = left !== right;
          break;
        case "<":
          left = Number(left) < Number(right);
          break;
        case "<=":
          left = Number(left) <= Number(right);
          break;
        case ">":
          left = Number(left) > Number(right);
          break;
        case ">=":
          left = Number(left) >= Number(right);
          break;
      }
    }
    return left;
  }

  private parseAdditive(): EvalValue {
    let left = this.parseMultiplicative();
    while (
      this.peek().type === "op" &&
      (this.peek().value === "+" || this.peek().value === "-")
    ) {
      const op = this.next().value;
      const right = this.parseMultiplicative();
      left = op === "+" ? Number(left) + Number(right) : Number(left) - Number(right);
    }
    return left;
  }

  private parseMultiplicative(): EvalValue {
    let left = this.parseUnary();
    while (
      this.peek().type === "op" &&
      (this.peek().value === "*" || this.peek().value === "/")
    ) {
      const op = this.next().value;
      const right = this.parseUnary();
      left = op === "*" ? Number(left) * Number(right) : Number(left) / Number(right);
    }
    return left;
  }

  private parseUnary(): EvalValue {
    if (this.peek().type === "op" && this.peek().value === "-") {
      this.next();
      return -Number(this.parseUnary());
    }
    if (this.peek().type === "op" && this.peek().value === "!") {
      this.next();
      return !this.parseUnary();
    }
    return this.parsePrimary();
  }

  private parsePrimary(): EvalValue {
    const t = this.next();
    if (t.type === "number") return parseFloat(t.value);
    if (t.type === "string") return t.value;
    if (t.type === "ident") {
      if (t.value === "true") return true;
      if (t.value === "false") return false;
      if (!(t.value in this.scope)) {
        throw new Error(`משתנה לא מוכר בנוסחה: ${t.value}`);
      }
      return this.scope[t.value];
    }
    if (t.type === "lparen") {
      const value = this.parseTernary();
      this.expect("rparen");
      return value;
    }
    throw new Error("שגיאת תחביר בנוסחה");
  }
}

export function evaluateFormula(formula: string, scope: EvalScope): EvalValue {
  const tokens = tokenize(formula);
  const parser = new Parser(tokens, scope);
  return parser.parse();
}
