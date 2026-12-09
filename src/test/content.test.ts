import { describe, it, expect } from 'vitest';
import { createElement, isValidElement, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { Md } from '../core/Tex';
import { compile } from 'mathjs';
import { EXERCISES } from '../content/exercises';
import { GENERATORS } from '../content/generators';
import { checkField, type Field } from '../core/AnswerBox';
import { makeRng } from '../core/random';
import { setStr } from '../core/parse/intervals';
import { simpson } from '../content/calc';

/** Respuestas tal como las escribiría un alumno, por ejercicio/apartado/campo */
const STUDENT: Record<string, string[]> = {
  '1': ['sqrt(ln(x^2+1))', '0'],
  '2': ['0'],
  '3a': ['sin(x)/x', 'pi'],
  '3b': ['0'],
  '4a': ['2x e^(-x^4)', '(0,inf)', '(-inf,0)', '0', '∅'],
  '4b': ['(-sqrt(2)/2, sqrt(2)/2)', '(-inf,-1/sqrt(2)) U (1/sqrt(2),inf)', '-sqrt(2)/2, sqrt(2)/2'],
  '5a': ['8'], '5b': ['1/3'], '5c': ['32/3'], '5d': ['2 - pi/2'],
  '6': ['sin(x)^8/8 - sin(x)^10/10 + C', '3/640'],
  '7a': ['8'], '7b': ['1/3'], '7c': ['32/3'], '7d': ['9/2'],
  '8': ['pi'],
  '9': ['pi(e-1)/2'],
  '10a': ['pi^2/4'], '10b': ['pi^2 - 2pi'],
  '11': ['64/3'],
  '12': ['x sin(2x)/2 + cos(2x)/4', 'pi/8 - 1/4'],
  '13a': ['e - 2'], '13b': ['pi (e^2-1)/4'],
};

const ex = (n: number) => EXERCISES.find((e) => e.n === n)!;
const field = (n: number, id: string, i: number) => ex(n).parts.find((p) => p.id === id)!.fields![i];
const ok = (n: number, id: string, i: number, s: string) => checkField(field(n, id, i), s).ok;

describe('ejercicios oficiales', () => {
  it('están los 13 en orden', () => expect(EXERCISES.map((e) => e.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]));
  for (const e of EXERCISES) {
    for (const p of e.parts) {
      if (!p.fields) continue;
      const key = `${e.n}${p.id}`;
      it(`ej ${key}`, () => {
        const ans = STUDENT[key];
        expect(ans, 'falta respuesta de prueba ' + key).toBeDefined();
        expect(ans.length).toBe(p.fields!.length);
        p.fields!.forEach((f, i) => expect(checkField(f, ans[i]).ok, `${key} campo ${i}: "${ans[i]}"`).toBe(true));
      });
    }
  }
  it('acepta otras formas equivalentes', () => {
    expect(ok(1, '', 0, "f'(x) = sqrt(log(1+x^2))")).toBe(true);
    expect(ok(3, 'a', 1, 'x = pi')).toBe(true);
    expect(ok(4, 'a', 0, '2*x*exp(-x^4)')).toBe(true);
    expect(ok(4, 'a', 0, 'e^{-x^4} * 2x')).toBe(true);
    expect(ok(4, 'a', 1, '[0, inf)')).toBe(true);               // monotonía: corchetes indiferentes
    expect(ok(4, 'b', 0, '[-1/sqrt(2), 1/sqrt(2)]')).toBe(true);
    expect(ok(4, 'b', 2, '1/sqrt(2), -1/sqrt(2)')).toBe(true);
    expect(ok(5, 'd', 0, '(4-pi)/2')).toBe(true);
    expect(ok(6, '', 0, '-sin(x)^10/10 + sin(x)^8/8 + 7')).toBe(true); // otra constante
    expect(ok(6, '', 0, 'sin^8(x)/8 - sin^10(x)/10')).toBe(true);
    expect(ok(6, '', 1, '1/128 - 1/320')).toBe(true);
    expect(ok(10, 'b', 0, 'pi(pi-2)')).toBe(true);
    expect(ok(12, '', 1, '(pi-2)/8')).toBe(true);
    expect(ok(13, 'b', 0, 'pi*e^2/4 - pi/4')).toBe(true);
  });
  it('rechaza respuestas erróneas típicas', () => {
    expect(ok(4, 'a', 0, 'e^(-x^4)')).toBe(false);         // olvidar la regla de la cadena
    expect(ok(4, 'a', 0, '2x e^(-x^2)')).toBe(false);
    expect(ok(4, 'a', 4, '0')).toBe(false);
    expect(ok(4, 'b', 0, '(-inf,-sqrt(2)/2) U (sqrt(2)/2,inf)')).toBe(false); // convexa/cóncava al revés
    expect(ok(5, 'a', 0, '0')).toBe(false);                // ∫_{-2}^{2} sin partir
    expect(ok(5, 'a', 0, '4')).toBe(false);                // un solo recinto
    expect(ok(5, 'd', 0, '1 - pi/4')).toBe(false);
    expect(ok(6, '', 0, 'sin(x)^8/8')).toBe(false);
    expect(ok(9, '', 0, 'pi(e^(1/2)-1)')).toBe(false);     // olvidar el cuadrado
    expect(ok(10, 'b', 0, 'pi^2/4')).toBe(false);
    expect(ok(11, '', 0, '44/3')).toBe(false);              // con el eje Y en vez del eje X
    expect(ok(12, '', 0, 'x sin(2x)/2 - cos(2x)/4')).toBe(false);
    expect(ok(13, 'b', 0, 'pi(e^2-5)/4')).toBe(false);      // π∫(f−g)² en vez de π∫(f²−g²)
  });
});

// ---------- verificación independiente (integración numérica de las expresiones en texto) ----------
const fn = (expr: string, v = 'x') => { const c = compile(expr); return (x: number) => Number(c.evaluate({ [v]: x })); };
const integ = (expr: string, a: number, b: number) => simpson(fn(expr), a, b, 4000);
const close = (a: number, b: number, tol = 1e-8) => expect(Math.abs(a - b), `${a} vs ${b}`).toBeLessThan(tol * Math.max(1, Math.abs(b)));
const want = (n: number, id: string, i: number) => (field(n, id, i) as Extract<Field, { kind: 'number' }>).want;
const PI = Math.PI;

describe('verificación de las soluciones', () => {
  it('áreas (ej. 5, 6, 7, 11, 12, 13a)', () => {
    close(integ('abs(4x - x^3)', -2, 2), want(5, 'a', 0));
    close(integ('sqrt(x) - x^2', 0, 1), want(5, 'b', 0), 1e-5);   // √x no es suave en 0
    close(integ('abs(6x - x^2 - 2x)', 0, 4), want(5, 'c', 0));
    close(integ('abs(sin(x) - 2x/pi)', -PI / 2, PI / 2), want(5, 'd', 0), 1e-6);
    close(integ('cos(x)^3*sin(x)^7', 0, PI / 4), want(6, '', 1));
    close(integ('abs(5 - x^2 - (3 - x))', -1, 2), want(7, 'd', 0), 1e-6);
    close(integ('max(0, min(2x^2, 12 - 2x))', 0, 6), want(11, '', 0), 1e-5);
    close(integ('x*cos(2x)', 0, PI / 4), want(12, '', 1));
    close(integ('exp(x) - x*exp(x)', 0, 1), want(13, 'a', 0));
    // las curvas no se cortan en otros puntos (5d): sin x − 2x/π ≠ 0 fuera de {−π/2, 0, π/2}
    for (let x = -10; x <= 10; x += 0.001) if (Math.min(Math.abs(x), Math.abs(Math.abs(x) - PI / 2)) > 1e-3) expect(Math.abs(Math.sin(x) - (2 * x) / PI)).toBeGreaterThan(1e-7);
  });
  it('volúmenes (ej. 8, 9, 10, 13b) — también por discos/capas alternativos', () => {
    close(2 * PI * integ('x*log(x)/x^2', 1, Math.E), want(8, '', 0));
    close(PI * integ('exp(2x)', 0, 0.5), want(9, '', 0));
    close(PI * integ('cos(x)^2', 0, PI / 2), want(10, 'a', 0));
    close(2 * PI * integ('x*cos(x)', 0, PI / 2), want(10, 'b', 0));
    close(PI * integ('acos(x)^2', 0, 1), want(10, 'b', 0), 1e-6);            // discos horizontales
    close(PI * integ('exp(2x) - x^2*exp(2x)', 0, 1), want(13, 'b', 0));
  });
  it('TFC (ej. 1, 3, 4): F\'(x) por derivación numérica de la integral', () => {
    const cases: { h: string; lo: number; hi: (x: number) => number; n: number; id: string; pts: number[] }[] = [
      { h: 'sqrt(log(t^2+1))', lo: -1, hi: (x) => x, n: 1, id: '', pts: [-1.5, 0.3, 2] },
      { h: 't == 0 ? 1 : sin(t)/t', lo: 0, hi: (x) => x, n: 3, id: 'a', pts: [2, 3, 4.5] },
      { h: 'exp(-t^2)', lo: 0, hi: (x) => x * x, n: 4, id: 'a', pts: [-1.2, -0.4, 0.5, 1.1] },
    ];
    for (const c of cases) {
      const h = fn(c.h, 't');
      // partimos en t = 0 (el integrando del ej. 1 es ≈ |t| allí: Simpson pierde precisión en el pico)
      const Fx = (x: number) => { const u = c.hi(x); return c.lo < 0 && u > 0 ? simpson(h, c.lo, 0, 2000) + simpson(h, 0, u, 2000) : simpson(h, c.lo, u, 2000); };
      const fe = field(c.n, c.id, 0) as Extract<Field, { kind: 'expr' }>;
      for (const x of c.pts) close((Fx(x + 1e-4) - Fx(x - 1e-4)) / 2e-4, fe.want(x), 1e-6);
    }
    // ej. 4b: F'' cambia de signo exactamente en ±√2/2
    const d2 = (x: number) => { const d = (y: number) => 2 * y * Math.exp(-(y ** 4)); return (d(x + 1e-5) - d(x - 1e-5)) / 2e-5; };
    expect(d2(0.7) > 0 && d2(0.71) < 0).toBe(true);
    // ej. 3b: F(π) es máximo en el intervalo
    const F3 = (x: number) => simpson((t) => (t === 0 ? 1 : Math.sin(t) / t), 0, x, 2000);
    expect(F3(PI)).toBeGreaterThan(F3(PI - 0.3));
    expect(F3(PI)).toBeGreaterThan(F3(PI + 0.3));
  });
});

// ---------- generadores ----------
function studentString(f: Field): string | null {
  switch (f.kind) {
    case 'interval': { const s = setStr(f.want); return /\d\.\d/.test(s) ? null : s; }
    case 'number': return f.want.toPrecision(17);
    case 'list': return f.want.length ? f.want.map((w) => w.toPrecision(17)).join(', ') : '∅';
    case 'limit': return f.want === null ? 'no existe' : f.want === Infinity ? 'inf' : f.want === -Infinity ? '-inf' : f.want.toPrecision(17);
    case 'point': return f.want === null ? '∅' : `(${f.want[0]}, ${f.want[1]})`;
    case 'choice': return String(f.want);
    case 'expr': return null;
  }
}

describe('generadores', () => {
  for (const g of GENERATORS) {
    for (const level of [1, 2, 3] as const) {
      it(`${g.id} nivel ${level}`, () => {
        for (let seed = 1; seed <= 300; seed++) {
          const p = g.gen(makeRng(seed * 7919 + level), level);
          const tag = `${g.id} L${level} seed ${seed}`;
          expect(p.fields.length).toBeGreaterThan(0);
          expect(p.steps.length).toBeGreaterThan(0);
          for (const f of p.fields) {
            if (f.kind === 'number') expect(isFinite(f.want), tag).toBe(true);
            if (f.kind === 'expr') {
              expect(f.domain.length).toBeGreaterThan(0);
              expect(isFinite(f.want((f.domain[0].a + f.domain[0].b) / 2)), tag).toBe(true);
            }
            const s = studentString(f);
            if (s !== null) expect(checkField(f, s).ok, `${tag}: ${s}`).toBe(true);
          }
          const txt = JSON.stringify([p.statement, p.fields.map((f) => ('wantTex' in f ? f.wantTex : ''))]);
          expect(txt, tag).not.toMatch(/undefined|NaN|\+ -|- -|Infinity|\[object/);
        }
      });
    }
  }
});

describe('generadores: soluciones contra cálculo numérico independiente', () => {
  const pick = (id: string) => GENERATORS.find((x) => x.id === id)!;
  for (const id of ['areaCurves', 'defInt', 'volume']) {
    it(`${id}: valor = escala · ∫ (Simpson sobre la expresión en texto)`, () => {
      for (const level of [1, 2, 3] as const) {
        for (let seed = 1; seed <= 150; seed++) {
          const p = pick(id).gen(makeRng(seed * 104729 + level), level);
          const m = p.meta!;
          expect(m.kind).toBe('integral');
          if (m.kind !== 'integral') continue;
          const v = (m.scale ?? 1) * integ(m.expr, m.a, m.b);
          const fnum = p.fields.find((f) => f.kind === 'number') as Extract<Field, { kind: 'number' }>;
          close(fnum.want, v, 1e-6);
          // la primitiva del campo (defInt) es coherente: F(b) − F(a) = valor y F' = integrando
          const fe = p.fields.find((f) => f.kind === 'expr') as Extract<Field, { kind: 'expr' }> | undefined;
          if (fe) {
            close(fe.want(m.b) - fe.want(m.a), fnum.want, 1e-9);
            const h = fn(m.expr);
            const { a, b } = fe.domain[0];
            for (const x of [a + 0.3 * (b - a), a + 0.7 * (b - a)]) close((fe.want(x + 1e-5) - fe.want(x - 1e-5)) / 2e-5, h(x), 1e-5);
          }
        }
      }
    });
  }
  it('ftcDeriv: F\'(x) contra derivación numérica de la integral', () => {
    for (const level of [1, 2, 3] as const) {
      for (let seed = 1; seed <= 120; seed++) {
        const p = pick('ftcDeriv').gen(makeRng(seed * 31 + level), level);
        const m = p.meta!;
        if (m.kind !== 'ftc') throw new Error('meta');
        const h = fn(m.h, 't'), lo = fn(m.lo), hi = fn(m.hi);
        const Fx = (x: number) => simpson(h, lo(x), hi(x), 3000);
        const fe = p.fields[0] as Extract<Field, { kind: 'expr' }>;
        for (const x of [-0.8, 0.35, 0.9]) {
          const num = (Fx(x + 1e-4) - Fx(x - 1e-4)) / 2e-4;
          expect(Math.abs(num - fe.want(x)), `seed ${seed} L${level} x=${x}: ${m.h} [${m.lo}, ${m.hi}]`).toBeLessThan(1e-4 * Math.max(1, Math.abs(num)));
        }
      }
    }
  });
  it('ftcCrit: críticos anulan F\'; máximos/mínimos comprobados con valores de F', () => {
    for (const level of [1, 2, 3] as const) {
      for (let seed = 1; seed <= 150; seed++) {
        const p = pick('ftcCrit').gen(makeRng(seed * 17 + level), level);
        const m = p.meta!;
        if (m.kind !== 'ftc') throw new Error('meta');
        const h = fn(m.h, 't');
        const Fx = (x: number) => simpson(h, 0, x, 600);
        const [crit, maxs, mins] = (p.fields as Extract<Field, { kind: 'list' }>[]).map((f) => f.want);
        for (const c of crit) expect(Math.abs(h(c))).toBeLessThan(1e-12);
        for (const c of maxs) { expect(Fx(c)).toBeGreaterThan(Fx(c - 0.2)); expect(Fx(c)).toBeGreaterThan(Fx(c + 0.2)); expect(h(c - 0.2) > 0 && h(c + 0.2) < 0).toBe(true); }
        for (const c of mins) { expect(Fx(c)).toBeLessThan(Fx(c - 0.2)); expect(Fx(c)).toBeLessThan(Fx(c + 0.2)); expect(h(c - 0.2) < 0 && h(c + 0.2) > 0).toBe(true); }
        for (const c of crit.filter((c) => !maxs.includes(c) && !mins.includes(c))) {
          // F' no cambia de signo (raíz doble); con e^{-t²} las diferencias de F son ~1e-7: miramos h a ambos lados
          const mono = Math.sign(h(c + 0.2)) === Math.sign(h(c - 0.2));
          expect(mono, `seed ${seed}: ${m.h} en ${c}`).toBe(true);
        }
      }
    }
  });
});

/* ─────────── todo se puede pintar (sin errores en tiempo de ejecución) ─────────── */
const render = (n: ReactNode) => renderToString(createElement(Md, { t: n as any }));
describe('renderizado', () => {
  it('pasos y widgets de los ejercicios', () => {
    for (const e of EXERCISES) {
      if (e.widget) expect(render(e.widget).length).toBeGreaterThan(0);
      for (const p of e.parts) {
        for (const s of p.steps) expect(render(s as ReactNode).length).toBeGreaterThan(0);
        if (p.widget) expect(isValidElement(p.widget) && render(p.widget).length > 0).toBe(true);
      }
    }
  });
  it('pasos y widgets de los generadores', () => {
    for (const g of GENERATORS) for (const level of [1, 2, 3] as const) for (let seed = 1; seed <= 10; seed++) {
      const p = g.gen(makeRng(seed * 31 + level), level);
      for (const s of p.steps) render(s as ReactNode);
      if (p.widget) render(p.widget);
    }
  });
});

describe('aviso de redondeo', () => {
  it('un decimal cercano se rechaza con pista', () => {
    const r = checkField(field(6, '', 1), '0.0047');
    expect(r.ok).toBe(false);
    expect(r.msg?.es).toMatch(/redondeo/);
    expect(checkField(field(10, 'b', 0), '-(pi^2 - 2pi)').msg?.es).toMatch(/signo/);
  });
});
