import { F, add, mul, sub, val, ftex, type Frac } from '../core/frac';
import { polyTex } from '../core/format';

/** Integral numérica (Simpson compuesto). n par. */
export function simpson(f: (x: number) => number, a: number, b: number, n = 400): number {
  if (a === b) return 0;
  const N = n % 2 ? n + 1 : n;
  const h = (b - a) / N;
  let s = f(a) + f(b);
  for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}

/** sin t / t prolongada por continuidad en 0 */
export const sinc = (t: number) => (Math.abs(t) < 1e-12 ? 1 : Math.sin(t) / t);

/** Muestras [x, y] de una función en [a, b] */
export function sample(f: (x: number) => number, a: number, b: number, n = 160): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, f(x)] as [number, number]; });
}

/** Polígono de la región entre bot(x) y top(x) para x en [a, b] */
export function regionPts(top: (x: number) => number, bot: (x: number) => number, a: number, b: number, n = 160): [number, number][] {
  return [...sample(top, a, b, n), ...sample(bot, a, b, n).reverse()];
}

// ---------- polinomios con coeficientes racionales (índice = grado) ----------
export type Poly = Frac[];
const clean = (p: Poly): Poly => { const q = [...p]; while (q.length > 1 && q[q.length - 1].n === 0) q.pop(); return q; };
export const P = (...cs: (number | Frac)[]): Poly => clean(cs.map((c) => (typeof c === 'number' ? F(c) : c)));
export const pAdd = (p: Poly, q: Poly): Poly => clean(Array.from({ length: Math.max(p.length, q.length) }, (_, i) => add(p[i] ?? F(0), q[i] ?? F(0))));
export const pScale = (p: Poly, k: Frac | number): Poly => clean(p.map((c) => mul(c, typeof k === 'number' ? F(k) : k)));
export const pSub = (p: Poly, q: Poly): Poly => pAdd(p, pScale(q, -1));
export function pMul(p: Poly, q: Poly): Poly {
  const out: Frac[] = Array.from({ length: p.length + q.length - 1 }, () => F(0));
  p.forEach((a, i) => q.forEach((b, j) => { out[i + j] = add(out[i + j], mul(a, b)); }));
  return clean(out);
}
/** (x − r1)(x − r2)… */
export const fromRoots = (rs: number[]): Poly => rs.reduce((acc, r) => pMul(acc, P(-r, 1)), P(1));
/** Primitiva con constante 0 */
export const pInt = (p: Poly): Poly => clean([F(0), ...p.map((c, i) => mul(c, F(1, i + 1)))]);
export const pDer = (p: Poly): Poly => clean(p.slice(1).map((c, i) => mul(c, F(i + 1))).concat(p.length === 1 ? [F(0)] : []));
export function pEvalF(p: Poly, x: Frac): Frac {
  let s = F(0);
  for (let i = p.length - 1; i >= 0; i--) s = add(mul(s, x), p[i]);
  return s;
}
export const pFn = (p: Poly) => (x: number) => p.reduceRight((s, c) => s * x + val(c), 0);
/** ∫_a^b p (exacto) */
export const pDefInt = (p: Poly, a: number | Frac, b: number | Frac): Frac => {
  const A = pInt(p);
  return sub(pEvalF(A, typeof b === 'number' ? F(b) : b), pEvalF(A, typeof a === 'number' ? F(a) : a));
};
export const pTex = (p: Poly, v = 'x') => polyTex([...p].reverse(), v);
/** Texto para mathjs */
export const pStr = (p: Poly, v = 'x') => p.map((c, i) => (c.n === 0 ? '' : `(${c.n}/${c.d})${i ? `*${v}^${i}` : ''}`)).filter(Boolean).join(' + ') || '0';
export const fParen = (f: Frac) => (f.n < 0 ? `\\left(${ftex(f)}\\right)` : ftex(f));
/** Número entero/fracción con signo delante para «a + b»: «+ 3», «- \frac12» */
export const signedTex = (f: Frac) => (f.n < 0 ? `- ${ftex(F(-f.n, f.d))}` : `+ ${ftex(f)}`);
/** (x − r) en LaTeX */
export const linTex = (r: number, v = 'x') => (r === 0 ? v : r > 0 ? `(${v} - ${r})` : `(${v} + ${-r})`);
