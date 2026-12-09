import { tx, type Tx } from '../../i18n/lang';
import type { Generator, Problem } from './types';
import type { Rng } from '../../core/random';
import { F, ftex, type Frac } from '../../core/frac';
import { SolidWidget } from '../widgets';
import { S } from '../shared';
import { discFormula, shellFormula } from '../exercises/block3';

const r = String.raw;
const PI = Math.PI, E = Math.E;

type Case = {
  axis: 'x' | 'y'; fTex: string; gTex?: string; f: (x: number) => number; g?: (x: number) => number; a: number; b: number; aTex: string; bTex: string;
  label: string; gLabel?: string; value: number; valueTex: string; setup: string; calc: Tx[]; expr: string; scale: number; xr: [number, number]; yr: [number, number];
};

/** «k·π» con k fracción */
const piTimes = (k: Frac) => (k.d === 1 ? `${k.n === 1 ? '' : k.n}\\pi` : `\\frac{${k.n === 1 ? '' : k.n}\\pi}{${k.d}}`);
const same = (s: string): Tx => tx(s, s);

// ----- eje X -----
function powerX(rng: Rng): Case {
  const n = rng.pick([1, 2]), b = rng.pick([1, 2]), m = rng.pick([1, 2, 3]);
  // f = m x^n en [0, b]: V = π m² b^{2n+1}/(2n+1)
  const k = F(m * m * b ** (2 * n + 1), 2 * n + 1);
  const fTex = `${m === 1 ? '' : m}x${n === 1 ? '' : `^{${n}}`}`;
  const f2 = `${m * m === 1 ? '' : m * m}x^{${2 * n}}`;
  const fmax = m * b ** n;
  return {
    axis: 'x', fTex, f: (x) => m * x ** n, a: 0, b, aTex: '0', bTex: String(b), label: `y = ${fTex.replace(/[{}]/g, '').replace('^2', '²')}`,
    value: PI * (k.n / k.d), valueTex: piTimes(k), setup: r`\pi\int_0^{${b}} \left(${fTex}\right)^2dx = \pi\int_0^{${b}} ${f2}\,dx`,
    calc: [tx(r`$$\pi\left[\frac{${m * m === 1 ? '' : m * m}x^{${2 * n + 1}}}{${2 * n + 1}}\right]_0^{${b}} = \boxed{${piTimes(k)}}$$${n === 1 ? r` (es un **cono** de radio $${fmax}$ y altura $${b}$: $\frac13\pi r^2h$ ✓)` : ''}`,
      r`$$\pi\left[\frac{${m * m === 1 ? '' : m * m}x^{${2 * n + 1}}}{${2 * n + 1}}\right]_0^{${b}} = \boxed{${piTimes(k)}}$$${n === 1 ? r` (és un **con** de radi $${fmax}$ i altura $${b}$: $\frac13\pi r^2h$ ✓)` : ''}`)],
    expr: `(${m}*x^${n})^2`, scale: PI, xr: [-0.6, b + 0.8], yr: [-fmax * 1.3, fmax * 1.3],
  };
}

function sqrtX(rng: Rng): Case {
  const c = rng.pick([1, 2, 4]), b = rng.pick([1, 2, 4]);
  const k = F(c * b * b, 2);
  const fTex = c === 1 ? r`\sqrt{x}` : r`\sqrt{${c}x}`;
  return {
    axis: 'x', fTex, f: (x) => Math.sqrt(c * Math.max(x, 0)), a: 0, b, aTex: '0', bTex: String(b), label: c === 1 ? 'y = √x' : `y = √(${c}x)`,
    value: (PI * k.n) / k.d, valueTex: piTimes(k), setup: r`\pi\int_0^{${b}} \left(${fTex}\right)^2dx = \pi\int_0^{${b}} ${c === 1 ? '' : c}x\,dx`,
    calc: [same(r`$$\pi\left[\frac{${c === 1 ? '' : c}x^2}{2}\right]_0^{${b}} = \boxed{${piTimes(k)}}$$`)],
    expr: `(sqrt(${c}*x))^2`, scale: PI, xr: [-0.6, b + 0.8], yr: [-Math.sqrt(c * b) * 1.4, Math.sqrt(c * b) * 1.4],
  };
}

function expX(rng: Rng): Case {
  const k = rng.pick([1, 2]);
  const fTex = `e^{${k === 1 ? '' : k}x}`;
  const vTex = r`\frac{\pi\left(e^{${2 * k}} - 1\right)}{${2 * k}}`;
  return {
    axis: 'x', fTex, f: (x) => Math.exp(k * x), a: 0, b: 1, aTex: '0', bTex: '1', label: k === 1 ? 'y = eˣ' : 'y = e²ˣ',
    value: (PI * (Math.exp(2 * k) - 1)) / (2 * k), valueTex: vTex, setup: r`\pi\int_0^1 \left(${fTex}\right)^2dx = \pi\int_0^1 e^{${2 * k}x}\,dx`,
    calc: [tx(r`$$\pi\left[\frac{e^{${2 * k}x}}{${2 * k}}\right]_0^1 = \boxed{${vTex}}$$ (ojo: $(e^{${k === 1 ? '' : k}x})^2 = e^{${2 * k}x}$, no $e^{${k === 1 ? '' : k}x^2}$).`,
      r`$$\pi\left[\frac{e^{${2 * k}x}}{${2 * k}}\right]_0^1 = \boxed{${vTex}}$$ (compte: $(e^{${k === 1 ? '' : k}x})^2 = e^{${2 * k}x}$, no $e^{${k === 1 ? '' : k}x^2}$).`)],
    expr: `exp(${2 * k}*x)`, scale: PI, xr: [-0.6, 1.6], yr: [-Math.exp(k) * 1.3, Math.exp(k) * 1.3],
  };
}

function invX(rng: Rng): Case {
  const b = rng.pick([2, 3, 4, 5]);
  const k = F(b - 1, b);
  return {
    axis: 'x', fTex: r`\frac{1}{x}`, f: (x) => 1 / x, a: 1, b, aTex: '1', bTex: String(b), label: 'y = 1/x',
    value: (PI * (b - 1)) / b, valueTex: piTimes(k), setup: r`\pi\int_1^{${b}} \frac{1}{x^2}\,dx`,
    calc: [same(r`$$\pi\left[-\frac{1}{x}\right]_1^{${b}} = \pi\left(1 - \frac{1}{${b}}\right) = \boxed{${piTimes(k)}}$$`)],
    expr: '1/x^2', scale: PI, xr: [-0.5, b + 0.8], yr: [-1.4, 1.4],
  };
}

function trigX(rng: Rng): Case {
  const isSin = rng.bool();
  return isSin
    ? {
      axis: 'x', fTex: r`\sin x`, f: Math.sin, a: 0, b: PI, aTex: '0', bTex: r`\pi`, label: 'y = sin x',
      value: (PI * PI) / 2, valueTex: r`\frac{\pi^2}{2}`, setup: r`\pi\int_0^{\pi} \sin^2 x\,dx = \pi\int_0^{\pi} \frac{1 - \cos 2x}{2}\,dx`,
      calc: [same(r`$$\pi\left[\frac{x}{2} - \frac{\sin 2x}{4}\right]_0^{\pi} = \pi\cdot\frac{\pi}{2} = \boxed{\frac{\pi^2}{2}}$$`)],
      expr: 'sin(x)^2', scale: PI, xr: [-0.5, 3.7], yr: [-1.4, 1.4],
    }
    : {
      axis: 'x', fTex: r`\cos x`, f: Math.cos, a: 0, b: PI / 2, aTex: '0', bTex: r`\frac{\pi}{2}`, label: 'y = cos x',
      value: (PI * PI) / 4, valueTex: r`\frac{\pi^2}{4}`, setup: r`\pi\int_0^{\pi/2} \cos^2 x\,dx = \pi\int_0^{\pi/2} \frac{1 + \cos 2x}{2}\,dx`,
      calc: [same(r`$$\pi\left[\frac{x}{2} + \frac{\sin 2x}{4}\right]_0^{\pi/2} = \pi\cdot\frac{\pi}{4} = \boxed{\frac{\pi^2}{4}}$$ (es el ej. 10a).`)],
      expr: 'cos(x)^2', scale: PI, xr: [-0.5, 2.2], yr: [-1.4, 1.4],
    };
}

// ----- eje X, arandelas -----
function washer(rng: Rng): Case {
  const opt = rng.int(0, 2);
  const W = [
    { fTex: 'x', gTex: 'x^2', f: (x: number) => x, g: (x: number) => x * x, b: 1, f2: 'x^2', g2: 'x^4', prim: r`\frac{x^3}{3} - \frac{x^5}{5}`, k: F(2, 15), expr: 'x^2 - x^4', lf: 'y = x', lg: 'y = x²' },
    { fTex: r`\sqrt{x}`, gTex: 'x', f: Math.sqrt, g: (x: number) => x, b: 1, f2: 'x', g2: 'x^2', prim: r`\frac{x^2}{2} - \frac{x^3}{3}`, k: F(1, 6), expr: 'x - x^2', lf: 'y = √x', lg: 'y = x' },
    { fTex: '2x', gTex: 'x^2', f: (x: number) => 2 * x, g: (x: number) => x * x, b: 2, f2: '4x^2', g2: 'x^4', prim: r`\frac{4x^3}{3} - \frac{x^5}{5}`, k: F(64, 15), expr: '4*x^2 - x^4', lf: 'y = 2x', lg: 'y = x²' },
  ][opt];
  return {
    axis: 'x', fTex: W.fTex, gTex: W.gTex, f: W.f, g: W.g, a: 0, b: W.b, aTex: '0', bTex: String(W.b), label: W.lf, gLabel: W.lg,
    value: (PI * W.k.n) / W.k.d, valueTex: piTimes(W.k), setup: r`\pi\int_0^{${W.b}} \left[\left(${W.fTex}\right)^2 - \left(${W.gTex}\right)^2\right]dx = \pi\int_0^{${W.b}} \left(${W.f2} - ${W.g2}\right)dx`,
    calc: [
      tx(r`Las curvas se cortan en $x = 0$ y $x = ${W.b}$, y entre ellas $${W.fTex} \ge ${W.gTex}$: radio exterior $${W.fTex}$, interior $${W.gTex}$ (**arandelas**).`, r`Les corbes es tallen a $x = 0$ i $x = ${W.b}$, i entre elles $${W.fTex} \ge ${W.gTex}$: radi exterior $${W.fTex}$, interior $${W.gTex}$ (**volanderes**).`),
      same(r`$$\pi\left[${W.prim}\right]_0^{${W.b}} = \boxed{${piTimes(W.k)}}$$`),
    ],
    expr: W.expr, scale: PI, xr: [-0.5, W.b + 0.7], yr: [-W.f(W.b) * 1.4, W.f(W.b) * 1.4],
  };
}

// ----- eje Y (capas) -----
function powerY(rng: Rng): Case {
  const n = rng.pick([1, 2, 3]), b = rng.pick([1, 2]);
  const k = F(2 * b ** (n + 2), n + 2);
  const fTex = n === 1 ? 'x' : `x^{${n}}`;
  return {
    axis: 'y', fTex, f: (x) => x ** n, a: 0, b, aTex: '0', bTex: String(b), label: `y = x${n === 1 ? '' : n === 2 ? '²' : '³'}`,
    value: (PI * k.n) / k.d, valueTex: piTimes(k), setup: r`2\pi\int_0^{${b}} x\cdot ${fTex}\,dx = 2\pi\int_0^{${b}} x^{${n + 1}}\,dx`,
    calc: [same(r`$$2\pi\left[\frac{x^{${n + 2}}}{${n + 2}}\right]_0^{${b}} = \frac{2\pi\cdot ${b ** (n + 2)}}{${n + 2}} = \boxed{${piTimes(k)}}$$`)],
    expr: `x*x^${n}`, scale: 2 * PI, xr: [-b - 0.6, b + 0.6], yr: [-0.25 * b ** n, b ** n * 1.25],
  };
}

function capY(rng: Rng): Case {
  const s = rng.pick([1, 2, 3]), c = s * s;
  const k = F(c * c, 2);
  return {
    axis: 'y', fTex: `${c} - x^2`, f: (x) => c - x * x, a: 0, b: s, aTex: '0', bTex: String(s), label: `y = ${c} − x²`,
    value: (PI * k.n) / k.d, valueTex: piTimes(k), setup: r`2\pi\int_0^{${s}} x\left(${c} - x^2\right)dx = 2\pi\int_0^{${s}} \left(${c === 1 ? '' : c}x - x^3\right)dx`,
    calc: [
      tx(r`La región es la del primer cuadrante bajo la parábola: $${c} - x^2 = 0$ en $x = ${s}$.`, r`La regió és la del primer quadrant sota la paràbola: $${c} - x^2 = 0$ a $x = ${s}$.`),
      same(r`$$2\pi\left[\frac{${c === 1 ? '' : c}x^2}{2} - \frac{x^4}{4}\right]_0^{${s}} = 2\pi\left(${ftex(F(c * c, 2))} - ${ftex(F(c * c, 4))}\right) = \boxed{${piTimes(k)}}$$`),
    ],
    expr: `x*(${c} - x^2)`, scale: 2 * PI, xr: [-s - 0.8, s + 0.8], yr: [-0.25 * c, c * 1.3],
  };
}

function invY(rng: Rng): Case {
  const b = rng.pick([2, 3, 4]);
  return {
    axis: 'y', fTex: r`\frac{1}{x}`, f: (x) => 1 / x, a: 1, b, aTex: '1', bTex: String(b), label: 'y = 1/x',
    value: 2 * PI * (b - 1), valueTex: `${2 * (b - 1)}\\pi`, setup: r`2\pi\int_1^{${b}} x\cdot\frac{1}{x}\,dx = 2\pi\int_1^{${b}} dx`,
    calc: [tx(r`¡La $x$ del radio se simplifica! $$2\pi\,(${b} - 1) = \boxed{${2 * (b - 1)}\pi}$$`, r`La $x$ del radi se simplifica! $$2\pi\,(${b} - 1) = \boxed{${2 * (b - 1)}\pi}$$`)],
    expr: '1', scale: 2 * PI, xr: [-b - 0.6, b + 0.6], yr: [-0.3, 1.3],
  };
}

function hardY(rng: Rng): Case {
  const opt = rng.int(0, 3);
  if (opt === 0) return {
    axis: 'y', fTex: r`\sin x`, f: Math.sin, a: 0, b: PI, aTex: '0', bTex: r`\pi`, label: 'y = sin x',
    value: 2 * PI * PI, valueTex: r`2\pi^2`, setup: r`2\pi\int_0^{\pi} x\sin x\,dx`,
    calc: [tx(r`**Por partes** ($u = x$, $dv = \sin x\,dx$): $\int x\sin x\,dx = -x\cos x + \sin x$. $$2\pi\Big[-x\cos x + \sin x\Big]_0^{\pi} = 2\pi\cdot\pi = \boxed{2\pi^2}$$`, r`**Per parts** ($u = x$, $dv = \sin x\,dx$): $\int x\sin x\,dx = -x\cos x + \sin x$. $$2\pi\Big[-x\cos x + \sin x\Big]_0^{\pi} = 2\pi\cdot\pi = \boxed{2\pi^2}$$`)],
    expr: 'x*sin(x)', scale: 2 * PI, xr: [-3.8, 3.8], yr: [-0.4, 1.4],
  };
  if (opt === 1) return {
    axis: 'y', fTex: r`\cos x`, f: Math.cos, a: 0, b: PI / 2, aTex: '0', bTex: r`\frac{\pi}{2}`, label: 'y = cos x',
    value: PI * PI - 2 * PI, valueTex: r`\pi^2 - 2\pi`, setup: r`2\pi\int_0^{\pi/2} x\cos x\,dx`,
    calc: [tx(r`**Por partes**: $\int x\cos x\,dx = x\sin x + \cos x$ (es el ej. 10b). $$2\pi\Big[x\sin x + \cos x\Big]_0^{\pi/2} = 2\pi\left(\frac\pi2 - 1\right) = \boxed{\pi^2 - 2\pi}$$`, r`**Per parts**: $\int x\cos x\,dx = x\sin x + \cos x$ (és l’ex. 10b). $$2\pi\Big[x\sin x + \cos x\Big]_0^{\pi/2} = 2\pi\left(\frac\pi2 - 1\right) = \boxed{\pi^2 - 2\pi}$$`)],
    expr: 'x*cos(x)', scale: 2 * PI, xr: [-2.4, 2.4], yr: [-0.4, 1.4],
  };
  if (opt === 2) {
    const b = rng.pick([1, 2]);
    const vTex = r`\pi\left(1 - e^{-${b * b === 1 ? '1' : b * b}}\right)`;
    return {
      axis: 'y', fTex: r`e^{-x^2}`, f: (x) => Math.exp(-x * x), a: 0, b, aTex: '0', bTex: String(b), label: 'y = e^(−x²)',
      value: PI * (1 - Math.exp(-b * b)), valueTex: vTex, setup: r`2\pi\int_0^{${b}} x\,e^{-x^2}\,dx`,
      calc: [tx(r`¡Con capas la integral se vuelve fácil! Cambio $u = -x^2$, $du = -2x\,dx$: $\int x e^{-x^2}dx = -\frac12 e^{-x^2}$. $$2\pi\left[-\frac{e^{-x^2}}{2}\right]_0^{${b}} = \boxed{${vTex}}$$`, r`Amb capes la integral es torna fàcil! Canvi $u = -x^2$, $du = -2x\,dx$: $\int x e^{-x^2}dx = -\frac12 e^{-x^2}$. $$2\pi\left[-\frac{e^{-x^2}}{2}\right]_0^{${b}} = \boxed{${vTex}}$$`)],
      expr: 'x*exp(-x^2)', scale: 2 * PI, xr: [-b - 0.6, b + 0.6], yr: [-0.35, 1.3],
    };
  }
  return {
    axis: 'y', fTex: r`e^{x}`, f: Math.exp, a: 0, b: 1, aTex: '0', bTex: '1', label: 'y = eˣ',
    value: 2 * PI, valueTex: r`2\pi`, setup: r`2\pi\int_0^{1} x\,e^{x}\,dx`,
    calc: [tx(r`**Por partes**: $\int x e^x\,dx = (x - 1)e^x$. $$2\pi\Big[(x - 1)e^x\Big]_0^1 = 2\pi\big(0 - (-1)\big) = \boxed{2\pi}$$`, r`**Per parts**: $\int x e^x\,dx = (x - 1)e^x$. $$2\pi\Big[(x - 1)e^x\Big]_0^1 = 2\pi\big(0 - (-1)\big) = \boxed{2\pi}$$`)],
    expr: 'x*exp(x)', scale: 2 * PI, xr: [-1.6, 1.6], yr: [-0.6, E * 1.2],
  };
}

function toProblem(c: Case): Problem {
  const axisEs = c.axis === 'x' ? 'eje $X$' : 'eje $Y$', axisCa = c.axis === 'x' ? 'eix $X$' : 'eix $Y$';
  const region = c.gTex
    ? tx(r`la región entre $y = ${c.fTex}$ e $y = ${c.gTex}$`, r`la regió entre $y = ${c.fTex}$ i $y = ${c.gTex}$`)
    : tx(r`la región bajo $y = ${c.fTex}$ (sobre el eje $X$) entre $x = ${c.aTex}$ y $x = ${c.bTex}$`, r`la regió sota $y = ${c.fTex}$ (sobre l’eix $X$) entre $x = ${c.aTex}$ i $x = ${c.bTex}$`);
  return {
    statement: tx(`Calcula el volumen del cuerpo de revolución que se obtiene al girar ${region.es} alrededor del ${axisEs}.`, `Calcula el volum del cos de revolució que s’obté en girar ${region.ca} al voltant de l’${axisCa}.`),
    fields: [{ kind: 'number', label: tx('Volumen (exacto, p. ej. «2pi/15», «pi^2/2»):', 'Volum (exacte, p. ex. «2pi/15», «pi^2/2»):'), prefixTex: 'V =', want: c.value, wantTex: c.valueTex }],
    steps: [
      S(c.axis === 'x' ? discFormula : shellFormula,
        <SolidWidget axis={c.axis} f={c.f} g={c.g} a={c.a} b={c.b} xr={c.xr} yr={c.yr} fLabel={c.label} gLabel={c.gLabel} />),
      same(r`$$V = ${c.setup}$$`),
      ...c.calc,
    ],
    meta: { kind: 'integral', expr: c.expr, a: c.a, b: c.b, scale: c.scale },
  };
}

const L1 = [powerX, sqrtX, powerY];
const L2 = [expX, invX, trigX, capY, invY];
const L3 = [washer, hardY];

export const volumeGen: Generator = {
  id: 'volume', block: 3, ex: [8, 9, 10, 13],
  title: tx('Volumen de revolución', 'Volum de revolució'),
  desc: tx('Discos ($\\pi\\int f^2$), arandelas y capas cilíndricas ($2\\pi\\int x f$), con el esbozo del sólido.', 'Discos ($\\pi\\int f^2$), volanderes i capes cilíndriques ($2\\pi\\int x f$), amb l’esbós del sòlid.'),
  gen: (rng, level) => toProblem(rng.pick(level === 1 ? L1 : level === 2 ? L2 : L3)(rng)),
};
