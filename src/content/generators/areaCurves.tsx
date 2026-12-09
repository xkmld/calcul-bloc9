import { tx } from '../../i18n/lang';
import type { Generator, Problem } from './types';
import type { Rng } from '../../core/random';
import { F, add, ftex, val, type Frac } from '../../core/frac';
import { P, fromRoots, pAdd, pDefInt, pFn, pInt, pScale, pStr, pSub, pTex, linTex, type Poly } from '../calc';
import { AreaPlot, type Region } from '../widgets';
import { areaFormula } from '../exercises/block2';
import { S } from '../shared';

const r = String.raw;
const absF = (f: Frac) => F(Math.abs(f.n), f.d);

/** f y g polinómicas con f − g = d (raíces enteras distintas). */
function build(f: Poly, g: Poly, roots: number[]): Problem {
  const d = pSub(f, g);
  const rs = [...roots].sort((a, b) => a - b);
  const ff = pFn(f), gf = pFn(g), df = pFn(d);
  const D = pInt(d);
  const pieces = rs.slice(0, -1).map((a, i) => {
    const b = rs[i + 1];
    const I = pDefInt(d, a, b);
    return { a, b, I, top: df((a + b) / 2) > 0 ? 'f' : 'g' };
  });
  const total = pieces.reduce((s, p) => add(s, absF(p.I)), F(0));
  const fT = pTex(f), gT = pTex(g);
  const lead = d[d.length - 1];
  const factTex = `${lead.n === 1 && lead.d === 1 ? '' : lead.n === -1 && lead.d === 1 ? '-' : ftex(lead)}${rs.map((q) => linTex(q)).join('')}`;
  const pieceTex = (p: typeof pieces[number]) => (p.top === 'f' ? r`\int_{${p.a}}^{${p.b}} \left(f - g\right)dx` : r`\int_{${p.a}}^{${p.b}} \left(g - f\right)dx`);
  const steps = [
    areaFormula,
    tx(r`Llamamos $f(x) = ${fT}$, $g(x) = ${gT}$. **Cortes:** $$f(x) - g(x) = ${pTex(d)} = ${factTex} = 0 \iff ${rs.map((q) => `x = ${q}`).join(',\\ ')}.$$`,
      r`Anomenem $f(x) = ${fT}$, $g(x) = ${gT}$. **Talls:** $$f(x) - g(x) = ${pTex(d)} = ${factTex} = 0 \iff ${rs.map((q) => `x = ${q}`).join(',\\ ')}.$$`),
    tx(`${pieces.map((p) => { const m = (p.a + p.b) / 2; return r`En $[${p.a}, ${p.b}]$ va por encima $${p.top}$ (en $x = ${m}$: $f - g = ${ftex(F(Math.round(df(m) * 8), 8))}$).`; }).join(' ')} $$A = ${pieces.map(pieceTex).join(' + ')}.$$`,
      `${pieces.map((p) => { const m = (p.a + p.b) / 2; return r`A $[${p.a}, ${p.b}]$ va per sobre $${p.top}$ (a $x = ${m}$: $f - g = ${ftex(F(Math.round(df(m) * 8), 8))}$).`; }).join(' ')} $$A = ${pieces.map(pieceTex).join(' + ')}.$$`),
    tx(r`Primitiva de $f - g$: $\displaystyle\int (f - g)\,dx = ${pTex(D)}$. $$${pieces.map((p) => r`\left[${pTex(D)}\right]_{${p.a}}^{${p.b}} = ${ftex(p.I)}`).join(r` ,\qquad `)}$$`,
      r`Primitiva de $f - g$: $\displaystyle\int (f - g)\,dx = ${pTex(D)}$. $$${pieces.map((p) => r`\left[${pTex(D)}\right]_{${p.a}}^{${p.b}} = ${ftex(p.I)}`).join(r` ,\qquad `)}$$`),
    tx(r`$$\boxed{A = ${pieces.map((p) => ftex(absF(p.I))).join(' + ')}${pieces.length > 1 ? ` = ${ftex(total)}` : ''}}$$${pieces.length > 1 ? ' (en el tramo donde va por encima $g$ la integral de $f - g$ sale negativa: tomamos el valor absoluto).' : ''}`,
      r`$$\boxed{A = ${pieces.map((p) => ftex(absF(p.I))).join(' + ')}${pieces.length > 1 ? ` = ${ftex(total)}` : ''}}$$${pieces.length > 1 ? ' (al tram on va per sobre $g$ la integral de $f - g$ surt negativa: en prenem el valor absolut).' : ''}`),
  ];
  const lo = rs[0], hi = rs[rs.length - 1];
  const ys = Array.from({ length: 41 }, (_, i) => lo + ((hi - lo) * i) / 40).flatMap((x) => [ff(x), gf(x)]);
  const y0 = Math.min(...ys), y1 = Math.max(...ys), pad = (y1 - y0) * 0.2 + 0.5, xp = (hi - lo) * 0.25 + 0.5;
  const regions: Region[] = pieces.map((p) => (p.top === 'f' ? { top: ff, bot: gf, a: p.a, b: p.b } : { top: gf, bot: ff, a: p.a, b: p.b }));
  const plot = S(tx('La región (sombreada):', 'La regió (ombrejada):'),
    <AreaPlot xr={[lo - xp, hi + xp]} yr={[y0 - pad, y1 + pad]} fns={[{ f: ff, label: 'y = f(x)' }, { f: gf, label: 'y = g(x)' }]} regions={regions}
      points={rs.map((x) => ({ x, y: ff(x) }))} />);
  return {
    statement: tx(r`Calcula el área de la región encerrada por las curvas $$y = ${fT}, \qquad y = ${gT}.$$`, r`Calcula l’àrea de la regió tancada per les corbes $$y = ${fT}, \qquad y = ${gT}.$$`),
    fields: [{ kind: 'number', label: tx('Área (valor exacto):', 'Àrea (valor exacte):'), prefixTex: 'A =', want: val(total), wantTex: ftex(total) }],
    steps: [...steps.slice(0, 2), plot, ...steps.slice(2)],
    meta: { kind: 'integral', expr: `abs((${pStr(f)}) - (${pStr(g)}))`, a: lo, b: hi },
  };
}

const smallLine = (rng: Rng): Poly => P(rng.int(-3, 3), rng.int(-2, 2));

function gen(rng: Rng, level: 1 | 2 | 3): Problem {
  if (level === 1) {
    const a = rng.int(-3, 1), b = a + rng.int(2, 4);
    const k = rng.pick([1, 1, 2]);
    const d = pScale(fromRoots([a, b]), -k);           // parábola por encima entre las raíces
    const g = rng.bool(0.35) ? P(0) : smallLine(rng);    // eje X o una recta
    return build(pAdd(g, d), g, [a, b]);
  }
  if (level === 2) {
    const a = rng.int(-3, 1), b = a + rng.int(2, 4);
    const k = rng.pick([1, 2]);
    const g = P(rng.int(-3, 3), rng.int(-2, 2), rng.pick([1, -1, 2]));
    const d = pScale(fromRoots([a, b]), -k);
    const f = pAdd(g, d);
    if (f[2]?.n === 0) return gen(rng, 2);               // que las dos sean parábolas
    return rng.bool() ? build(f, g, [a, b]) : build(g, f, [a, b]);
  }
  const a = rng.int(-3, 0), b = a + rng.int(1, 3), c = b + rng.int(1, 3);
  const d = pScale(fromRoots([a, b, c]), rng.pick([1, -1]));
  const g = rng.bool() ? smallLine(rng) : P(0, rng.int(-3, 3));
  return build(pAdd(g, d), g, [a, b, c]);
}

export const areaCurvesGen: Generator = {
  id: 'areaCurves', block: 2, ex: [5, 7, 11],
  title: tx('Área entre dos curvas', 'Àrea entre dues corbes'),
  desc: tx('Como en los ej. 5 y 7: cortes, quién va por encima y $\\int |f - g|$. Nivel 3: cúbica y recta con dos recintos.', 'Com als ex. 5 i 7: talls, qui va per sobre i $\\int |f - g|$. Nivell 3: cúbica i recta amb dos recintes.'),
  gen,
};
