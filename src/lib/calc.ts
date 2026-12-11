/** Tiny safe expression evaluator for the built-in Math calculator (no eval). Supports + - × ÷ ^ ( ) sqrt( ) π. */
export function evaluate(expr: string): number | null {
  const s = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, `(${Math.PI})`)
    .replace(/\s+/g, "");
  let i = 0;

  const fail = (): never => {
    throw new Error("bad expression");
  };
  const expect = (c: string) => {
    if (s[i] !== c) fail();
    i++;
  };

  function parseExpr(): number {
    let v = parseTerm();
    while (s[i] === "+" || s[i] === "-") {
      const op = s[i++];
      const r = parseTerm();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  function parseTerm(): number {
    let v = parseUnary();
    while (s[i] === "*" || s[i] === "/") {
      const op = s[i++];
      const r = parseUnary();
      v = op === "*" ? v * r : v / r;
    }
    return v;
  }
  // Unary minus binds looser than ^, so -2^2 = -4 (same as Desmos).
  function parseUnary(): number {
    if (s[i] === "-") {
      i++;
      return -parseUnary();
    }
    if (s[i] === "+") {
      i++;
      return parseUnary();
    }
    return parsePow();
  }
  function parsePow(): number {
    const base = parseAtom();
    if (s[i] === "^") {
      i++;
      return Math.pow(base, parseUnary());
    }
    return base;
  }
  function parseAtom(): number {
    if (s.startsWith("sqrt(", i)) {
      i += 5;
      const v = parseExpr();
      expect(")");
      return Math.sqrt(v);
    }
    if (s[i] === "(") {
      i++;
      const v = parseExpr();
      expect(")");
      return v;
    }
    const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (!m) return fail();
    i += m[0].length;
    return Number(m[0]);
  }

  try {
    if (!s) return null;
    const v = parseExpr();
    if (i !== s.length) return null;
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}
