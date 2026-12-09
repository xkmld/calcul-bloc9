import { tx } from '../../i18n/lang';
import type { Generator, Problem } from './types';
import type { Rng } from '../../core/random';
import { SignTable } from '../../core/SignTable';
import { S } from '../shared';
import { linTex } from '../calc';

const r = String.raw;

/** Factor positivo w(t) */
type W = { tex: (v: string) => string; f: (t: number) => number; str: string; why: [string, string] };
const WS: W[] = [
  { tex: () => '', f: () => 1, str: '1', why: ['', ''] },
  { tex: (v) => `e^{${v}}`, f: Math.exp, str: 'exp(t)', why: [r`$e^{x} > 0$ siempre`, r`$e^{x} > 0$ sempre`] },
  { tex: (v) => `e^{-${v}^2}`, f: (t) => Math.exp(-t * t), str: 'exp(-t^2)', why: [r`$e^{-x^2} > 0$ siempre`, r`$e^{-x^2} > 0$ sempre`] },
  { tex: (v) => `(${v}^2 + 1)`, f: (t) => t * t + 1, str: '(t^2+1)', why: [r`$x^2 + 1 > 0$ siempre`, r`$x^2 + 1 > 0$ sempre`] },
];

/** Raíces con multiplicidad; signo global s (±1) */
function build(roots: { r: number; m: number }[], s: 1 | -1, w: W): Problem {
  const rs = [...roots].sort((a, b) => a.r - b.r);
  const fac = (v: string) => rs.map((q) => (q.m === 1 ? linTex(q.r, v) : `${linTex(q.r, v)}^{${q.m}}`)).join('');
  const integrand = (v: string) => `${s < 0 ? '-' : ''}${fac(v)}${w.tex(v) ? (w.tex(v).startsWith('(') ? w.tex(v) : '\\,' + w.tex(v)) : ''}`;
  const p = (x: number) => s * rs.reduce((acc, q) => acc * (x - q.r) ** q.m, 1);
  const dF = (x: number) => p(x) * w.f(x);
  const crit = rs.map((q) => q.r);
  const pts = [-Infinity, ...crit, Infinity];
  const sgn = (i: number) => { const a = pts[i], b = pts[i + 1]; const m = !isFinite(a) ? b - 1 : !isFinite(b) ? a + 1 : (a + b) / 2; return Math.sign(p(m)); };
  const maxs: number[] = [], mins: number[] = [], none: number[] = [];
  crit.forEach((c, i) => {
    const L = sgn(i), R = sgn(i + 1);
    if (L > 0 && R < 0) maxs.push(c); else if (L < 0 && R > 0) mins.push(c); else none.push(c);
  });
  const list = (xs: number[]) => (xs.length ? xs.map((x) => `x = ${x}`).join(',\\ ') : r`\varnothing`);
  const statement = tx(
    r`Sea $$F(x) = \int_0^{x} ${integrand('t')}\,dt.$$ Halla sus puntos críticos y clasifícalos (máximo relativo, mínimo relativo o ninguno de los dos).`,
    r`Sigui $$F(x) = \int_0^{x} ${integrand('t')}\,dt.$$ Troba’n els punts crítics i classifica’ls (màxim relatiu, mínim relatiu o cap dels dos).`,
  );
  const rows = rs.map((q) => ({ tex: q.m === 1 ? linTex(q.r) : `${linTex(q.r)}^{${q.m}}`, f: (x: number) => (x - q.r) ** q.m }));
  if (s < 0) rows.unshift({ tex: '-1', f: () => -1 });
  const steps = [
    tx(r`Por el **teorema fundamental del cálculo** (el integrando es continuo): $$F'(x) = ${integrand('x')}.$$`, r`Pel **teorema fonamental del càlcul** (l’integrand és continu): $$F'(x) = ${integrand('x')}.$$`),
    tx(r`**Puntos críticos:** $F'(x) = 0$${w.why[0] ? ` (${w.why[0]}, no se anula)` : ''} $\iff ${fac('x')} = 0 \iff ${crit.map((c) => `x = ${c}`).join(',\\ ')}$.`,
      r`**Punts crítics:** $F'(x) = 0$${w.why[1] ? ` (${w.why[1]}, no s’anul·la)` : ''} $\iff ${fac('x')} = 0 \iff ${crit.map((c) => `x = ${c}`).join(',\\ ')}$.`),
    S(tx(r`**Signo de $F'$** (el de $F'$ coincide con el del polinomio${w.why[0] ? ', porque el otro factor es positivo' : ''}):`, r`**Signe de $F'$** (el de $F'$ coincideix amb el del polinomi${w.why[1] ? ', perquè l’altre factor és positiu' : ''}):`),
      <SignTable crits={crit.map((c) => ({ v: c, tex: String(c) }))} rows={rows} result={{ tex: "F'(x)", f: dF }} />),
    tx(r`Donde $F'$ pasa de $+$ a $-$ hay **máximo**; de $-$ a $+$, **mínimo**; si no cambia de signo (raíz doble), **ni máximo ni mínimo**. $$\text{Máximos: } ${list(maxs)} \qquad \text{Mínimos: } ${list(mins)}${none.length ? r` \qquad \text{Ninguno: } ${list(none)}` : ''}$$`,
      r`On $F'$ passa de $+$ a $-$ hi ha **màxim**; de $-$ a $+$, **mínim**; si no canvia de signe (arrel doble), **ni màxim ni mínim**. $$\text{Màxims: } ${list(maxs)} \qquad \text{Mínims: } ${list(mins)}${none.length ? r` \qquad \text{Cap: } ${list(none)}` : ''}$$`),
  ];
  return {
    statement,
    fields: [
      { kind: 'list', label: tx('Puntos críticos:', 'Punts crítics:'), want: crit, wantTex: list(crit) },
      { kind: 'list', label: tx('Máximos relativos ($∅$ si no hay):', 'Màxims relatius ($∅$ si no n’hi ha):'), want: maxs, wantTex: list(maxs) },
      { kind: 'list', label: tx('Mínimos relativos ($∅$ si no hay):', 'Mínims relatius ($∅$ si no n’hi ha):'), want: mins, wantTex: list(mins) },
    ],
    steps,
    meta: { kind: 'ftc', h: `${s}*${rs.map((q) => `(t-(${q.r}))^${q.m}`).join('*')}*${w.str}`, lo: '0', hi: 'x' },
  };
}

function distinct(rng: Rng, n: number): number[] {
  const out: number[] = [];
  while (out.length < n) { const v = rng.int(-4, 4); if (!out.includes(v)) out.push(v); }
  return out;
}

function gen(rng: Rng, level: 1 | 2 | 3): Problem {
  const s = rng.sign();
  if (level === 1) return build(distinct(rng, 2).map((r) => ({ r, m: 1 })), s, rng.pick(WS.slice(0, 2)));
  if (level === 2) return build(distinct(rng, 3).map((r) => ({ r, m: 1 })), s, rng.pick(WS));
  const n = rng.int(2, 3);
  const rs = distinct(rng, n);
  return build(rs.map((r, i) => ({ r, m: i === 0 ? 2 : 1 })), s, rng.pick(WS.slice(1)));
}

export const ftcCritGen: Generator = {
  id: 'ftcCrit', block: 1, ex: [1, 3, 4],
  title: tx('Extremos de una función integral', 'Extrems d’una funció integral'),
  desc: tx(r`Como en los ej. 3 y 4: $F'(x)$ por el TFC, puntos críticos y tabla de signos para decidir máximo / mínimo / ninguno.`, r`Com als ex. 3 i 4: $F'(x)$ pel TFC, punts crítics i taula de signes per decidir màxim / mínim / cap.`),
  gen,
};
