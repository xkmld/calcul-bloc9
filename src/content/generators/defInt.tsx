import { tx, type Tx } from '../../i18n/lang';
import type { Generator, Problem } from './types';
import type { Rng } from '../../core/random';
import { F, add, div, ftex, mul, sub, val, type Frac } from '../../core/frac';
import { pTex, signedTex } from '../calc';

const r = String.raw;
const PI = Math.PI;

type Case = {
  intTex: string; aTex: string; bTex: string; a: number; b: number; expr: string;
  value: number; valueTex: string; prim: (x: number) => number; primTex: string; dom: [number, number]; steps: Tx[];
};

const frac = (n: number, d: number) => ftex(F(n, d));
/** k·algo: 1 → '', -1 → '-' */
const kx = (k: number, v = 'x') => (k === 1 ? v : `${k}${v}`);

// ---------------- nivel 1: sustitución ----------------
function xExpSq(rng: Rng): Case {
  const k = rng.pick([1, 2, 3]);
  const ek = k === 1 ? 'e' : `e^{${k}}`;
  return {
    intTex: `x\\,e^{${kx(k, 'x^2')}}`, aTex: '0', bTex: '1', a: 0, b: 1, expr: `x*exp(${k}*x^2)`,
    value: (Math.exp(k) - 1) / (2 * k), valueTex: r`\frac{${ek} - 1}{${2 * k}}`,
    prim: (x) => Math.exp(k * x * x) / (2 * k), primTex: r`\frac{e^{${kx(k, 'x^2')}}}{${2 * k}}`, dom: [-1, 1],
    steps: [
      tx(r`**Cambio de variable** $u = ${kx(k, 'x^2')}$, $du = ${2 * k}x\,dx$, es decir $x\,dx = \frac{du}{${2 * k}}$. Límites: $x = 0 \to u = 0$, $x = 1 \to u = ${k}$.`, r`**Canvi de variable** $u = ${kx(k, 'x^2')}$, $du = ${2 * k}x\,dx$, és a dir $x\,dx = \frac{du}{${2 * k}}$. Límits: $x = 0 \to u = 0$, $x = 1 \to u = ${k}$.`),
      tx(r`$$\int_0^1 x\,e^{${kx(k, 'x^2')}}dx = \frac{1}{${2 * k}}\int_0^{${k}} e^{u}\,du = \frac{1}{${2 * k}}\Big[e^u\Big]_0^{${k}} = \boxed{\frac{${ek} - 1}{${2 * k}}}$$`, r`$$\int_0^1 x\,e^{${kx(k, 'x^2')}}dx = \frac{1}{${2 * k}}\int_0^{${k}} e^{u}\,du = \frac{1}{${2 * k}}\Big[e^u\Big]_0^{${k}} = \boxed{\frac{${ek} - 1}{${2 * k}}}$$`),
    ],
  };
}

function xPolyPow(rng: Rng): Case {
  const n = rng.pick([2, 3, 4]);
  const v = F(2 ** (n + 1) - 1, 2 * (n + 1));
  return {
    intTex: `x\\left(x^2 + 1\\right)^{${n}}`, aTex: '0', bTex: '1', a: 0, b: 1, expr: `x*(x^2+1)^${n}`,
    value: val(v), valueTex: ftex(v), prim: (x) => (x * x + 1) ** (n + 1) / (2 * (n + 1)), primTex: r`\frac{(x^2+1)^{${n + 1}}}{${2 * (n + 1)}}`, dom: [-1, 1],
    steps: [
      tx(r`**Cambio** $u = x^2 + 1$, $du = 2x\,dx$. Límites: $x = 0 \to u = 1$, $x = 1 \to u = 2$.`, r`**Canvi** $u = x^2 + 1$, $du = 2x\,dx$. Límits: $x = 0 \to u = 1$, $x = 1 \to u = 2$.`),
      tx(r`$$\frac12\int_1^2 u^{${n}}\,du = \frac12\left[\frac{u^{${n + 1}}}{${n + 1}}\right]_1^2 = \frac{${2 ** (n + 1)} - 1}{${2 * (n + 1)}} = \boxed{${ftex(v)}}$$`, r`$$\frac12\int_1^2 u^{${n}}\,du = \frac12\left[\frac{u^{${n + 1}}}{${n + 1}}\right]_1^2 = \frac{${2 ** (n + 1)} - 1}{${2 * (n + 1)}} = \boxed{${ftex(v)}}$$`),
    ],
  };
}

function trigPowSimple(rng: Rng): Case {
  const m = rng.int(2, 6);
  const sinUp = rng.bool();
  const [P1, P2] = sinUp ? ['\\sin', '\\cos'] : ['\\cos', '\\sin'];
  return {
    intTex: `${P1}^{${m}} x\\,${P2} x`, aTex: '0', bTex: r`\frac{\pi}{2}`, a: 0, b: PI / 2, expr: sinUp ? `sin(x)^${m}*cos(x)` : `cos(x)^${m}*sin(x)`,
    value: 1 / (m + 1), valueTex: frac(1, m + 1),
    prim: sinUp ? (x) => Math.sin(x) ** (m + 1) / (m + 1) : (x) => -(Math.cos(x) ** (m + 1)) / (m + 1),
    primTex: `${sinUp ? '' : '-'}\\frac{${P1}^{${m + 1}} x}{${m + 1}}`, dom: [0, 1.5],
    steps: [
      tx(r`**Cambio** $u = ${P1} x$, $du = ${sinUp ? '' : '-'}${P2} x\,dx$. Límites: $x = 0 \to u = ${sinUp ? 0 : 1}$, $x = \frac\pi2 \to u = ${sinUp ? 1 : 0}$.`, r`**Canvi** $u = ${P1} x$, $du = ${sinUp ? '' : '-'}${P2} x\,dx$. Límits: $x = 0 \to u = ${sinUp ? 0 : 1}$, $x = \frac\pi2 \to u = ${sinUp ? 1 : 0}$.`),
      tx(r`$$${sinUp ? r`\int_0^1 u^{${m}}\,du` : r`-\int_1^0 u^{${m}}\,du = \int_0^1 u^{${m}}\,du`} = \left[\frac{u^{${m + 1}}}{${m + 1}}\right]_0^1 = \boxed{${frac(1, m + 1)}}$$`, r`$$${sinUp ? r`\int_0^1 u^{${m}}\,du` : r`-\int_1^0 u^{${m}}\,du = \int_0^1 u^{${m}}\,du`} = \left[\frac{u^{${m + 1}}}{${m + 1}}\right]_0^1 = \boxed{${frac(1, m + 1)}}$$`),
    ],
  };
}

function lnPow(rng: Rng): Case {
  const n = rng.int(1, 4);
  const lt = n === 1 ? r`\ln x` : r`(\ln x)^{${n}}`;
  return {
    intTex: r`\frac{${lt}}{x}`, aTex: '1', bTex: 'e', a: 1, b: Math.E, expr: `log(x)^${n}/x`,
    value: 1 / (n + 1), valueTex: frac(1, n + 1), prim: (x) => Math.log(x) ** (n + 1) / (n + 1), primTex: r`\frac{(\ln x)^{${n + 1}}}{${n + 1}}`, dom: [1, 3],
    steps: [
      tx(r`**Cambio** $u = \ln x$, $du = \frac{dx}{x}$. Límites: $x = 1 \to u = 0$, $x = e \to u = 1$ (como en el ej. 8).`, r`**Canvi** $u = \ln x$, $du = \frac{dx}{x}$. Límits: $x = 1 \to u = 0$, $x = e \to u = 1$ (com a l’ex. 8).`),
      tx(r`$$\int_0^1 u^{${n}}\,du = \left[\frac{u^{${n + 1}}}{${n + 1}}\right]_0^1 = \boxed{${frac(1, n + 1)}}$$`, r`$$\int_0^1 u^{${n}}\,du = \left[\frac{u^{${n + 1}}}{${n + 1}}\right]_0^1 = \boxed{${frac(1, n + 1)}}$$`),
    ],
  };
}

// ---------------- nivel 2: por partes ----------------
const partsRule = tx(r`**Por partes:** $\displaystyle\int u\,dv = u\,v - \int v\,du$, tomando como $u$ el factor que se simplifica al derivar.`, r`**Per parts:** $\displaystyle\int u\,dv = u\,v - \int v\,du$, prenent com a $u$ el factor que se simplifica en derivar.`);

function xExpK(rng: Rng): Case {
  const k = rng.pick([1, 2, 3]);
  const ekx = `e^{${kx(k)}}`;
  const vTex = k === 1 ? '1' : r`\frac{${k - 1 === 1 ? '' : k - 1}e^{${k}} + 1}{${k * k}}`;
  return {
    intTex: `x\\,${ekx}`, aTex: '0', bTex: '1', a: 0, b: 1, expr: `x*exp(${k}*x)`,
    value: ((k - 1) * Math.exp(k) + 1) / (k * k), valueTex: vTex,
    prim: (x) => Math.exp(k * x) * (x / k - 1 / (k * k)), primTex: k === 1 ? '(x - 1)e^{x}' : r`\left(\frac{x}{${k}} - \frac{1}{${k * k}}\right)${ekx}`, dom: [-1, 1.5],
    steps: [
      partsRule,
      tx(r`$u = x$, $du = dx$; $\ dv = ${ekx}dx$, $v = ${k === 1 ? 'e^{x}' : `\\frac{${ekx}}{${k}}`}$: $$\int x\,${ekx}dx = ${k === 1 ? 'x e^{x}' : `\\frac{x\\,${ekx}}{${k}}`} - \int ${k === 1 ? 'e^{x}' : `\\frac{${ekx}}{${k}}`}dx = ${k === 1 ? '(x - 1)e^{x}' : `\\left(\\frac{x}{${k}} - \\frac{1}{${k * k}}\\right)${ekx}`} + C.$$`,
        r`$u = x$, $du = dx$; $\ dv = ${ekx}dx$, $v = ${k === 1 ? 'e^{x}' : `\\frac{${ekx}}{${k}}`}$: $$\int x\,${ekx}dx = ${k === 1 ? 'x e^{x}' : `\\frac{x\\,${ekx}}{${k}}`} - \int ${k === 1 ? 'e^{x}' : `\\frac{${ekx}}{${k}}`}dx = ${k === 1 ? '(x - 1)e^{x}' : `\\left(\\frac{x}{${k}} - \\frac{1}{${k * k}}\\right)${ekx}`} + C.$$`),
      tx(r`**Barrow** en $[0, 1]$: $$${k === 1 ? r`\Big[(x - 1)e^x\Big]_0^1 = 0 - (-1) = \boxed{1}` : r`\left(\frac{1}{${k}} - \frac{1}{${k * k}}\right)e^{${k}} - \left(-\frac{1}{${k * k}}\right) = \boxed{${vTex}}`}$$`,
        r`**Barrow** a $[0, 1]$: $$${k === 1 ? r`\Big[(x - 1)e^x\Big]_0^1 = 0 - (-1) = \boxed{1}` : r`\left(\frac{1}{${k}} - \frac{1}{${k * k}}\right)e^{${k}} - \left(-\frac{1}{${k * k}}\right) = \boxed{${vTex}}`}$$`),
    ],
  };
}

function xTrig(rng: Rng): Case {
  const k = rng.pick([1, 2, 3]);
  const isCos = rng.bool();
  const arg = kx(k);
  if (isCos) {
    const b = PI / (2 * k);
    const vTex = k === 1 ? r`\frac{\pi}{2} - 1` : r`\frac{\pi}{${2 * k * k}} - \frac{1}{${k * k}}`;
    const v = k === 1 ? r`\sin x` : r`\frac{\sin ${arg}}{${k}}`;
    const primTex = k === 1 ? r`x\sin x + \cos x` : r`\frac{x\sin ${arg}}{${k}} + \frac{\cos ${arg}}{${k * k}}`;
    return {
      intTex: r`x\cos(${arg})`, aTex: '0', bTex: k === 1 ? r`\frac{\pi}{2}` : r`\frac{\pi}{${2 * k}}`, a: 0, b, expr: `x*cos(${k}*x)`,
      value: PI / (2 * k * k) - 1 / (k * k), valueTex: vTex, prim: (x) => (x * Math.sin(k * x)) / k + Math.cos(k * x) / (k * k), primTex, dom: [-1, 2],
      steps: [
        partsRule,
        tx(r`$u = x$, $du = dx$; $\ dv = \cos(${arg})dx$, $v = ${v}$: $$\int x\cos(${arg})\,dx = ${primTex} + C.$$`, r`$u = x$, $du = dx$; $\ dv = \cos(${arg})dx$, $v = ${v}$: $$\int x\cos(${arg})\,dx = ${primTex} + C.$$`),
        tx(r`En el límite superior $${arg} = \frac{\pi}{2}$ ($\sin = 1$, $\cos = 0$); en $0$, $\sin 0 = 0$, $\cos 0 = 1$: $$\left(\frac{\pi}{${2 * k}}\cdot\frac{1}{${k}} + 0\right) - \left(0 + \frac{1}{${k * k}}\right) = \boxed{${vTex}}$$`,
          r`Al límit superior $${arg} = \frac{\pi}{2}$ ($\sin = 1$, $\cos = 0$); a $0$, $\sin 0 = 0$, $\cos 0 = 1$: $$\left(\frac{\pi}{${2 * k}}\cdot\frac{1}{${k}} + 0\right) - \left(0 + \frac{1}{${k * k}}\right) = \boxed{${vTex}}$$`),
      ],
    };
  }
  const b = PI / k;
  const vTex = k === 1 ? r`\pi` : r`\frac{\pi}{${k * k}}`;
  const primTex = k === 1 ? r`-x\cos x + \sin x` : r`-\frac{x\cos ${arg}}{${k}} + \frac{\sin ${arg}}{${k * k}}`;
  return {
    intTex: r`x\sin(${arg})`, aTex: '0', bTex: k === 1 ? r`\pi` : r`\frac{\pi}{${k}}`, a: 0, b, expr: `x*sin(${k}*x)`,
    value: PI / (k * k), valueTex: vTex, prim: (x) => (-x * Math.cos(k * x)) / k + Math.sin(k * x) / (k * k), primTex, dom: [-1, 3],
    steps: [
      partsRule,
      tx(r`$u = x$, $du = dx$; $\ dv = \sin(${arg})dx$, $v = -${k === 1 ? r`\cos x` : r`\frac{\cos ${arg}}{${k}}`}$: $$\int x\sin(${arg})\,dx = ${primTex} + C.$$`, r`$u = x$, $du = dx$; $\ dv = \sin(${arg})dx$, $v = -${k === 1 ? r`\cos x` : r`\frac{\cos ${arg}}{${k}}`}$: $$\int x\sin(${arg})\,dx = ${primTex} + C.$$`),
      tx(r`En el límite superior $${arg} = \pi$ ($\cos\pi = -1$, $\sin\pi = 0$): $$\left(-\frac{\pi}{${k}}\cdot\frac{-1}{${k}} + 0\right) - (0 + 0) = \boxed{${vTex}}$$`, r`Al límit superior $${arg} = \pi$ ($\cos\pi = -1$, $\sin\pi = 0$): $$\left(-\frac{\pi}{${k}}\cdot\frac{-1}{${k}} + 0\right) - (0 + 0) = \boxed{${vTex}}$$`),
    ],
  };
}

function xnLn(rng: Rng): Case {
  const n = rng.pick([1, 2, 3]);
  const m = n + 1;
  const xn = n === 1 ? 'x' : `x^{${n}}`;
  const vTex = r`\frac{${n === 1 ? '' : n}e^{${m}} + 1}{${m * m}}`;
  return {
    intTex: `${xn}\\ln x`, aTex: '1', bTex: 'e', a: 1, b: Math.E, expr: `x^${n}*log(x)`,
    value: (n * Math.exp(m) + 1) / (m * m), valueTex: vTex,
    prim: (x) => (x ** m * Math.log(x)) / m - x ** m / (m * m), primTex: r`\frac{x^{${m}}\ln x}{${m}} - \frac{x^{${m}}}{${m * m}}`, dom: [1, 3],
    steps: [
      partsRule,
      tx(r`Aquí conviene $u = \ln x$ (al derivar desaparece el logaritmo): $du = \frac{dx}{x}$; $\ dv = ${xn}dx$, $v = \frac{x^{${m}}}{${m}}$: $$\int ${xn}\ln x\,dx = \frac{x^{${m}}\ln x}{${m}} - \int \frac{x^{${m}}}{${m}}\cdot\frac{1}{x}dx = \frac{x^{${m}}\ln x}{${m}} - \frac{x^{${m}}}{${m * m}} + C.$$`,
        r`Aquí convé $u = \ln x$ (en derivar desapareix el logaritme): $du = \frac{dx}{x}$; $\ dv = ${xn}dx$, $v = \frac{x^{${m}}}{${m}}$: $$\int ${xn}\ln x\,dx = \frac{x^{${m}}\ln x}{${m}} - \int \frac{x^{${m}}}{${m}}\cdot\frac{1}{x}dx = \frac{x^{${m}}\ln x}{${m}} - \frac{x^{${m}}}{${m * m}} + C.$$`),
      tx(r`**Barrow** ($\ln e = 1$, $\ln 1 = 0$): $$\left(\frac{e^{${m}}}{${m}} - \frac{e^{${m}}}{${m * m}}\right) - \left(0 - \frac{1}{${m * m}}\right) = \boxed{${vTex}}$$`, r`**Barrow** ($\ln e = 1$, $\ln 1 = 0$): $$\left(\frac{e^{${m}}}{${m}} - \frac{e^{${m}}}{${m * m}}\right) - \left(0 - \frac{1}{${m * m}}\right) = \boxed{${vTex}}$$`),
    ],
  };
}

// ---------------- nivel 3 ----------------
function polyExp(rng: Rng): Case {
  const k = rng.pick([1, 1, 2]);
  const a = rng.pick([1, -1]), b = rng.int(-2, 2), c = rng.int(-2, 2);
  const K = F(k);
  const A = div(F(a), K), B = div(sub(F(b), mul(F(2), A)), K), C = div(sub(F(c), B), K);
  const coefE = add(add(A, B), C);
  const ek = k === 1 ? 'e' : `e^{${k}}`;
  const vTex = coefE.n === 0 ? ftex(F(-C.n, C.d)) : `${coefE.n === 1 && coefE.d === 1 ? '' : coefE.n === -1 && coefE.d === 1 ? '-' : ftex(coefE)}${ek} ${C.n === 0 ? '' : signedTex(F(-C.n, C.d))}`.trim();
  const pT = pTex([F(c), F(b), F(a)]);
  const ekx = `e^{${kx(k)}}`;
  const primTex = r`\left(${pTex([C, B, A])}\right)${ekx}`;
  return {
    intTex: r`\left(${pT}\right)${ekx}`, aTex: '0', bTex: '1', a: 0, b: 1, expr: `(${a}*x^2 + ${b}*x + ${c})*exp(${k}*x)`,
    value: val(coefE) * Math.exp(k) - val(C), valueTex: vTex,
    prim: (x) => (val(A) * x * x + val(B) * x + val(C)) * Math.exp(k * x), primTex, dom: [-1, 1.5],
    steps: [
      tx(r`Polinomio de grado 2 por exponencial: habría que hacer **partes dos veces**. Más rápido: la primitiva es de la forma $(Ax^2 + Bx + C)${ekx}$. Derivándola: $$\left(${k === 1 ? 'A' : `${k}A`}x^2 + (2A + ${k === 1 ? '' : k}B)x + (B + ${k === 1 ? '' : k}C)\right)${ekx},$$ que tiene que coincidir con $\left(${pT}\right)${ekx}$.`,
        r`Polinomi de grau 2 per exponencial: caldria fer **parts dues vegades**. Més ràpid: la primitiva és de la forma $(Ax^2 + Bx + C)${ekx}$. Derivant-la: $$\left(${k === 1 ? 'A' : `${k}A`}x^2 + (2A + ${k === 1 ? '' : k}B)x + (B + ${k === 1 ? '' : k}C)\right)${ekx},$$ que ha de coincidir amb $\left(${pT}\right)${ekx}$.`),
      tx(r`Igualando coeficientes: $A = ${ftex(A)}$, $B = ${ftex(B)}$, $C = ${ftex(C)}$. $$\int \left(${pT}\right)${ekx}dx = ${primTex} + C'.$$`, r`Igualant coeficients: $A = ${ftex(A)}$, $B = ${ftex(B)}$, $C = ${ftex(C)}$. $$\int \left(${pT}\right)${ekx}dx = ${primTex} + C'.$$`),
      tx(r`**Barrow:** en $x = 1$ el paréntesis vale $A + B + C = ${ftex(coefE)}$; en $x = 0$ vale $C = ${ftex(C)}$: $$${ftex(coefE)}\cdot ${ek} - \left(${ftex(C)}\right) = \boxed{${vTex}}$$`, r`**Barrow:** a $x = 1$ el parèntesi val $A + B + C = ${ftex(coefE)}$; a $x = 0$ val $C = ${ftex(C)}$: $$${ftex(coefE)}\cdot ${ek} - \left(${ftex(C)}\right) = \boxed{${vTex}}$$`),
    ],
  };
}

function oddTrig(rng: Rng): Case {
  const m = rng.int(1, 6);
  const sinBase = rng.bool();          // sin^m cos^3 (u = sin) o cos^m sin^3 (u = cos)
  const [U, O] = sinBase ? ['\\sin', '\\cos'] : ['\\cos', '\\sin'];
  const v = F(2, (m + 1) * (m + 3));
  const um = m === 1 ? `${U} x` : `${U}^{${m}} x`;
  return {
    intTex: `${um}\\,${O}^{3} x`, aTex: '0', bTex: r`\frac{\pi}{2}`, a: 0, b: PI / 2, expr: sinBase ? `sin(x)^${m}*cos(x)^3` : `cos(x)^${m}*sin(x)^3`,
    value: val(v), valueTex: ftex(v),
    prim: sinBase ? (x) => Math.sin(x) ** (m + 1) / (m + 1) - Math.sin(x) ** (m + 3) / (m + 3) : (x) => -(Math.cos(x) ** (m + 1)) / (m + 1) + Math.cos(x) ** (m + 3) / (m + 3),
    primTex: sinBase ? r`\frac{\sin^{${m + 1}} x}{${m + 1}} - \frac{\sin^{${m + 3}} x}{${m + 3}}` : r`-\frac{\cos^{${m + 1}} x}{${m + 1}} + \frac{\cos^{${m + 3}} x}{${m + 3}}`, dom: [0, 1.5],
    steps: [
      tx(r`**Potencia impar de $${O}$** (como en el ej. 6): guardamos un $${O} x$ y usamos $${O}^2 x = 1 - ${U}^2 x$: $$${um}\,${O}^3 x = ${um}\left(1 - ${U}^2 x\right)${O} x.$$`, r`**Potència senar de $${O}$** (com a l’ex. 6): guardem un $${O} x$ i fem servir $${O}^2 x = 1 - ${U}^2 x$: $$${um}\,${O}^3 x = ${um}\left(1 - ${U}^2 x\right)${O} x.$$`),
      tx(r`**Cambio** $u = ${U} x$, $du = ${sinBase ? '' : '-'}${O} x\,dx$; límites ${sinBase ? r`$0 \to 0$, $\frac\pi2 \to 1$` : r`$0 \to 1$, $\frac\pi2 \to 0$ (el signo $-$ de $du$ da la vuelta a los límites)`}: $$\int_0^1 \left(u^{${m}} - u^{${m + 2}}\right)du = \frac{1}{${m + 1}} - \frac{1}{${m + 3}} = \boxed{${ftex(v)}}$$`,
        r`**Canvi** $u = ${U} x$, $du = ${sinBase ? '' : '-'}${O} x\,dx$; límits ${sinBase ? r`$0 \to 0$, $\frac\pi2 \to 1$` : r`$0 \to 1$, $\frac\pi2 \to 0$ (el signe $-$ de $du$ gira els límits)`}: $$\int_0^1 \left(u^{${m}} - u^{${m + 2}}\right)du = \frac{1}{${m + 1}} - \frac{1}{${m + 3}} = \boxed{${ftex(v)}}$$`),
    ],
  };
}

function sqTrig(rng: Rng): Case {
  const k = rng.pick([1, 2, 3]);
  const isCos = rng.bool();
  const T = isCos ? '\\cos' : '\\sin';
  const arg = kx(k);
  const sgn = isCos ? '+' : '-';
  const vTex = k === 1 ? r`\frac{\pi}{2}` : r`\frac{\pi}{${2 * k}}`;
  const primTex = r`\frac{x}{2} ${sgn} \frac{\sin ${kx(2 * k)}}{${4 * k}}`;
  return {
    intTex: `${T}^2(${arg})`, aTex: '0', bTex: k === 1 ? r`\pi` : r`\frac{\pi}{${k}}`, a: 0, b: PI / k, expr: `${isCos ? 'cos' : 'sin'}(${k}*x)^2`,
    value: PI / (2 * k), valueTex: vTex, prim: (x) => x / 2 + (isCos ? 1 : -1) * Math.sin(2 * k * x) / (4 * k), primTex, dom: [-1, 2],
    steps: [
      tx(r`**Potencia par:** ángulo doble, $${T}^2\theta = \dfrac{1 ${isCos ? '+' : '-'} \cos 2\theta}{2}$ (como en el ej. 10).`, r`**Potència parella:** angle doble, $${T}^2\theta = \dfrac{1 ${isCos ? '+' : '-'} \cos 2\theta}{2}$ (com a l’ex. 10).`),
      tx(r`$$\int ${T}^2(${arg})\,dx = \int \frac{1 ${sgn} \cos ${kx(2 * k)}}{2}dx = ${primTex} + C.$$ En $0$ y en $\frac{\pi}{${k}}$ el seno de $${kx(2 * k)}$ vale $0$: $$\boxed{${vTex}}$$`, r`$$\int ${T}^2(${arg})\,dx = \int \frac{1 ${sgn} \cos ${kx(2 * k)}}{2}dx = ${primTex} + C.$$ A $0$ i a $\frac{\pi}{${k}}$ el sinus de $${kx(2 * k)}$ val $0$: $$\boxed{${vTex}}$$`),
    ],
  };
}

function toProblem(c: Case): Problem {
  return {
    statement: tx(r`Calcula $$\int_{${c.aTex}}^{${c.bTex}} ${c.intTex}\,dx.$$`, r`Calcula $$\int_{${c.aTex}}^{${c.bTex}} ${c.intTex}\,dx.$$`),
    fields: [
      { kind: 'expr', label: tx('Una primitiva (cualquier constante vale):', 'Una primitiva (qualsevol constant val):'), prefixTex: 'F(x) =', want: c.prim, domain: [{ a: c.dom[0], b: c.dom[1] }], wantTex: c.primTex, upToConst: true },
      { kind: 'number', label: tx('Valor de la integral (exacto):', 'Valor de la integral (exacte):'), prefixTex: 'I =', want: c.value, wantTex: c.valueTex },
    ],
    steps: c.steps,
    meta: { kind: 'integral', expr: c.expr, a: c.a, b: c.b },
  };
}

const L1 = [xExpSq, xPolyPow, trigPowSimple, lnPow];
const L2 = [xExpK, xTrig, xnLn];
const L3 = [polyExp, oddTrig, sqTrig];

export const defIntGen: Generator = {
  id: 'defInt', block: 2, ex: [6, 12, 13],
  title: tx('Integral definida (cambio y partes)', 'Integral definida (canvi i parts)'),
  desc: tx('Barrow con cambio de variable (nivel 1), por partes (nivel 2) y potencias trigonométricas / polinomio por exponencial (nivel 3).', 'Barrow amb canvi de variable (nivell 1), per parts (nivell 2) i potències trigonomètriques / polinomi per exponencial (nivell 3).'),
  gen: (rng, level) => toProblem(rng.pick(level === 1 ? L1 : level === 2 ? L2 : L3)(rng)),
};
void frac;
