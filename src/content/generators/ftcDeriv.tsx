import { tx } from '../../i18n/lang';
import type { Generator, Problem } from './types';
import type { Rng } from '../../core/random';
import { tfcFormula } from '../exercises/block1';

const r = String.raw;

/** Límite de integración u(x): TeX de u^k, texto mathjs, u y u' */
type Lim = { id: string; pow: (k: number) => string; str: string; f: (x: number) => number; d: (x: number) => number; dTex: string; dStr: string; tex: string };

const xPow = (m: number): Lim => ({
  id: `x${m}`, tex: m === 1 ? 'x' : `x^{${m}}`, str: `x^${m}`,
  pow: (k) => (m * k === 1 ? 'x' : `x^{${m * k}}`),
  f: (x) => x ** m, d: (x) => m * x ** (m - 1), dTex: m === 1 ? '1' : m === 2 ? '2x' : `${m}x^{${m - 1}}`, dStr: m === 1 ? '1' : `${m}*x^${m - 1}`,
});
const LIMS: Record<string, Lim> = {
  x: xPow(1),
  x2: xPow(2),
  x3: xPow(3),
  '2x': { id: '2x', tex: '2x', str: '(2*x)', pow: (k) => (k === 1 ? '2x' : `${2 ** k}x^{${k}}`), f: (x) => 2 * x, d: () => 2, dTex: '2', dStr: '2' },
  '-x': { id: '-x', tex: '-x', str: '(-x)', pow: (k) => (k === 1 ? '-x' : k % 2 ? `-x^{${k}}` : `x^{${k}}`), f: (x) => -x, d: () => -1, dTex: '-1', dStr: '(-1)' },
  sin: { id: 'sin', tex: r`\sin x`, str: 'sin(x)', pow: (k) => (k === 1 ? r`\sin x` : r`\sin^{${k}} x`), f: Math.sin, d: Math.cos, dTex: r`\cos x`, dStr: 'cos(x)' },
  exp: { id: 'exp', tex: 'e^{x}', str: 'exp(x)', pow: (k) => (k === 1 ? 'e^{x}' : `e^{${k}x}`), f: Math.exp, d: Math.exp, dTex: 'e^{x}', dStr: 'exp(x)' },
};

/** Integrandos h(t) definidos en todo R. tex(p): p(k) = TeX de (argumento)^k. paren: el argumento simple va sin paréntesis */
type Integrand = { tex: (p: (k: number) => string) => string; f: (t: number) => number; str: (u: string) => string };
const INTEGRANDS: Integrand[] = [
  { tex: (p) => `e^{-${p(2)}}`, f: (t) => Math.exp(-t * t), str: (u) => `exp(-(${u})^2)` },
  { tex: (p) => r`\sqrt{1 + ${p(4)}}`, f: (t) => Math.sqrt(1 + t ** 4), str: (u) => `sqrt(1 + (${u})^4)` },
  { tex: (p) => r`\sin\left(${p(2)}\right)`, f: (t) => Math.sin(t * t), str: (u) => `sin((${u})^2)` },
  { tex: (p) => r`\ln\left(1 + ${p(2)}\right)`, f: (t) => Math.log(1 + t * t), str: (u) => `log(1 + (${u})^2)` },
  { tex: (p) => r`\frac{1}{1 + ${p(4)}}`, f: (t) => 1 / (1 + t ** 4), str: (u) => `1/(1 + (${u})^4)` },
  { tex: (p) => r`\cos\left(${p(3)}\right)`, f: (t) => Math.cos(t ** 3), str: (u) => `cos((${u})^3)` },
  { tex: (p) => r`\arctan\left(${p(2)}\right)`, f: (t) => Math.atan(t * t), str: (u) => `atan((${u})^2)` },
];

const tP = (k: number) => (k === 1 ? 't' : `t^{${k}}`);
/** h(u)·u' en TeX: el factor u' delante */
const term = (h: Integrand, u: Lim) => (u.dTex === '1' ? h.tex(u.pow) : u.dTex === '-1' ? `-${h.tex(u.pow)}` : /^\d/.test(u.dTex) ? `${u.dTex}\\,${h.tex(u.pow)}` : `${u.dTex}\\cdot ${h.tex(u.pow)}`);

function build(rng: Rng, h: Integrand, lo: Lim | number, hi: Lim): Problem {
  const loTex = typeof lo === 'number' ? String(lo) : lo.tex;
  const hT = h.tex(tP);
  const FTex = r`F(x) = \int_{${loTex}}^{${hi.tex}} ${hT}\,dt`;
  const want = (x: number) => h.f(hi.f(x)) * hi.d(x) - (typeof lo === 'number' ? 0 : h.f(lo.f(x)) * lo.d(x));
  const ansTex = typeof lo === 'number' ? term(h, hi) : `${term(h, hi)} ${term(h, lo).startsWith('-') ? '+ ' + term(h, lo).slice(1) : '- ' + term(h, lo)}`;
  const steps = [tfcFormula];
  if (typeof lo === 'number') {
    if (hi.id === 'x') {
      steps.push(tx(r`El integrando $h(t) = ${hT}$ es continuo en todo $\mathbb{R}$ y el límite superior es directamente $x$: basta **sustituir $t$ por $x$**.`, r`L’integrand $h(t) = ${hT}$ és continu a tot $\mathbb{R}$ i el límit superior és directament $x$: n’hi ha prou de **substituir $t$ per $x$**.`));
    } else {
      steps.push(tx(r`El integrando $h(t) = ${hT}$ es continuo en $\mathbb{R}$. El límite superior es $u(x) = ${hi.tex}$, con $u'(x) = ${hi.dTex}$: hay que aplicar la **regla de la cadena**, $F'(x) = h\big(u(x)\big)\cdot u'(x)$.`, r`L’integrand $h(t) = ${hT}$ és continu a $\mathbb{R}$. El límit superior és $u(x) = ${hi.tex}$, amb $u'(x) = ${hi.dTex}$: cal aplicar la **regla de la cadena**, $F'(x) = h\big(u(x)\big)\cdot u'(x)$.`));
      steps.push(tx(r`$h\big(${hi.tex}\big) = ${h.tex(hi.pow)}$.`, r`$h\big(${hi.tex}\big) = ${h.tex(hi.pow)}$.`));
    }
  } else {
    steps.push(tx(r`Los dos límites dependen de $x$. Partimos por un punto fijo (por ejemplo $0$): $$F(x) = \int_0^{${hi.tex}} ${hT}\,dt - \int_0^{${lo.tex}} ${hT}\,dt,$$ y derivamos cada trozo con la regla de la cadena: $$F'(x) = h\big(u(x)\big)\,u'(x) - h\big(v(x)\big)\,v'(x), \quad u = ${hi.tex},\ v = ${lo.tex}.$$`,
      r`Els dos límits depenen de $x$. Partim per un punt fix (per exemple $0$): $$F(x) = \int_0^{${hi.tex}} ${hT}\,dt - \int_0^{${lo.tex}} ${hT}\,dt,$$ i derivem cada tros amb la regla de la cadena: $$F'(x) = h\big(u(x)\big)\,u'(x) - h\big(v(x)\big)\,v'(x), \quad u = ${hi.tex},\ v = ${lo.tex}.$$`));
    steps.push(tx(r`$u'(x) = ${hi.dTex}$, $\ h(u) = ${h.tex(hi.pow)}$; $\quad v'(x) = ${lo.dTex}$, $\ h(v) = ${h.tex(lo.pow)}$.`, r`$u'(x) = ${hi.dTex}$, $\ h(u) = ${h.tex(hi.pow)}$; $\quad v'(x) = ${lo.dTex}$, $\ h(v) = ${h.tex(lo.pow)}$.`));
  }
  steps.push(tx(r`$$\boxed{F'(x) = ${ansTex}}$$`, r`$$\boxed{F'(x) = ${ansTex}}$$`));
  void rng;
  return {
    statement: tx(r`Calcula la derivada de $$${FTex}.$$`, r`Calcula la derivada de $$${FTex}.$$`),
    fields: [{ kind: 'expr', label: tx('Derivada (sin calcular la integral):', 'Derivada (sense calcular la integral):'), prefixTex: "F'(x) =", want, domain: [{ a: -1.2, b: 1.2 }], wantTex: ansTex }],
    steps,
    meta: { kind: 'ftc', h: h.str('t'), lo: typeof lo === 'number' ? String(lo) : lo.str, hi: hi.str },
  };
}

function gen(rng: Rng, level: 1 | 2 | 3): Problem {
  const h = rng.pick(INTEGRANDS);
  if (level === 1) return build(rng, h, rng.pick([0, 1, -1, 2, 3]), LIMS.x);
  if (level === 2) return build(rng, h, rng.pick([0, 0, 1, -1, 2]), LIMS[rng.pick(['x2', 'x3', '2x', 'sin', 'exp'])]);
  const pairs: [string, string][] = [['x2', 'x'], ['x', '-x'], ['x3', 'x2'], ['2x', 'x'], ['exp', 'x'], ['x2', 'sin'], ['x', 'x2'], ['sin', '-x']];
  const [u, v] = rng.pick(pairs);
  return build(rng, h, LIMS[v], LIMS[u]);
}

export const ftcDerivGen: Generator = {
  id: 'ftcDeriv', block: 1, ex: [1, 3, 4],
  title: tx('Derivar una función integral', 'Derivar una funció integral'),
  desc: tx(r`$\frac{d}{dx}\int_a^{u(x)} h(t)\,dt = h(u(x))\,u'(x)$: con límite $x$, con regla de la cadena y con los dos límites variables.`, r`$\frac{d}{dx}\int_a^{u(x)} h(t)\,dt = h(u(x))\,u'(x)$: amb límit $x$, amb regla de la cadena i amb els dos límits variables.`),
  gen,
};
