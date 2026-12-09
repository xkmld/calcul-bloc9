import { tx, type Tx } from '../../i18n/lang';
import type { Exercise, Part } from '../types';
import { S } from '../shared';
import { Plot } from '../../core/Plot';
import { SignTable } from '../../core/SignTable';
import { AreaPlot } from '../widgets';
import { regionPts } from '../calc';

const r = String.raw;
const PI = Math.PI;

export const areaFormula = tx(
  r`**Área entre dos curvas** $y = f(x)$, $y = g(x)$ en $[a, b]$: $$A = \int_a^b |f(x) - g(x)|\,dx.$$ En la práctica: (1) hallamos los **puntos de corte** resolviendo $f(x) = g(x)$; (2) en cada tramo entre cortes vemos **qué curva va por encima**; (3) integramos «arriba − abajo» en cada tramo y sumamos.`,
  r`**Àrea entre dues corbes** $y = f(x)$, $y = g(x)$ a $[a, b]$: $$A = \int_a^b |f(x) - g(x)|\,dx.$$ A la pràctica: (1) trobem els **punts de tall** resolent $f(x) = g(x)$; (2) a cada tram entre talls mirem **quina corba va per sobre**; (3) integrem «dalt − baix» a cada tram i sumem.`,
);

const areaField = (want: number, wantTex: string, label?: Tx) => ({
  kind: 'number' as const, label: label ?? tx('Área (valor exacto, p. ej. «32/3», «2 - pi/2»):', 'Àrea (valor exacte, p. ex. «32/3», «2 - pi/2»):'), prefixTex: 'A =', want, wantTex,
});

// ---------- partes compartidas por los ejercicios 5 y 7 ----------
const fa = (x: number) => 4 * x, ga = (x: number) => x ** 3;
const partA: Part = {
  id: 'a', statement: tx('$y = 4x$, $y = x^3$', '$y = 4x$, $y = x^3$'),
  widget: <AreaPlot xr={[-3.2, 3.2]} yr={[-10, 10]} fns={[{ f: fa, label: 'y = 4x' }, { f: ga, label: 'y = x³' }]}
    regions={[{ top: ga, bot: fa, a: -2, b: 0 }, { top: fa, bot: ga, a: 0, b: 2 }]}
    points={[{ x: -2, y: -8, label: '(−2,−8)' }, { x: 0, y: 0 }, { x: 2, y: 8, label: '(2,8)' }]} />,
  fields: [areaField(8, '8')],
  steps: [
    areaFormula,
    tx(r`**Cortes:** $x^3 = 4x \iff x^3 - 4x = 0 \iff x(x^2 - 4) = 0 \iff x(x - 2)(x + 2) = 0$, es decir $$x = -2, \quad x = 0, \quad x = 2.$$ Hay **dos** recintos: $[-2, 0]$ y $[0, 2]$.`,
      r`**Talls:** $x^3 = 4x \iff x^3 - 4x = 0 \iff x(x^2 - 4) = 0 \iff x(x - 2)(x + 2) = 0$, és a dir $$x = -2, \quad x = 0, \quad x = 2.$$ Hi ha **dos** recintes: $[-2, 0]$ i $[0, 2]$.`),
    S(tx(r`**¿Quién va por encima?** Signo de $4x - x^3 = x(2 - x)(2 + x)$:`, r`**Qui va per sobre?** Signe de $4x - x^3 = x(2 - x)(2 + x)$:`),
      <SignTable crits={[{ v: -2, tex: '-2' }, { v: 0, tex: '0' }, { v: 2, tex: '2' }]} rows={[{ tex: 'x', f: (x) => x }, { tex: '2-x', f: (x) => 2 - x }, { tex: '2+x', f: (x) => 2 + x }]} result={{ tex: '4x - x^3', f: (x) => 4 * x - x ** 3 }} />),
    tx(r`En $[-2, 0]$ va por encima $x^3$ (p. ej. en $x = -1$: $-1 > -4$) y en $[0, 2]$ va por encima $4x$ (en $x = 1$: $4 > 1$). $$A = \int_{-2}^{0} (x^3 - 4x)\,dx + \int_0^2 (4x - x^3)\,dx.$$`,
      r`A $[-2, 0]$ va per sobre $x^3$ (p. ex. a $x = -1$: $-1 > -4$) i a $[0, 2]$ va per sobre $4x$ (a $x = 1$: $4 > 1$). $$A = \int_{-2}^{0} (x^3 - 4x)\,dx + \int_0^2 (4x - x^3)\,dx.$$`),
    tx(r`Primitiva: $\int (4x - x^3)\,dx = 2x^2 - \dfrac{x^4}{4}$. $$\int_0^2 (4x - x^3)\,dx = \left[2x^2 - \frac{x^4}{4}\right]_0^2 = 8 - 4 = 4.$$ Las dos funciones son **impares**, así que la región es simétrica respecto al origen y el otro recinto también mide $4$: $$\boxed{A = 4 + 4 = 8}$$ ⚠️ Si integras $\int_{-2}^{2}(4x - x^3)\,dx$ de golpe sale $0$: las áreas se cancelan. Por eso hay que partir en los cortes.`,
      r`Primitiva: $\int (4x - x^3)\,dx = 2x^2 - \dfrac{x^4}{4}$. $$\int_0^2 (4x - x^3)\,dx = \left[2x^2 - \frac{x^4}{4}\right]_0^2 = 8 - 4 = 4.$$ Les dues funcions són **senars**, així que la regió és simètrica respecte de l’origen i l’altre recinte també mesura $4$: $$\boxed{A = 4 + 4 = 8}$$ ⚠️ Si integres $\int_{-2}^{2}(4x - x^3)\,dx$ de cop surt $0$: les àrees es cancel·len. Per això cal partir pels talls.`),
  ],
};

const fb = (x: number) => Math.sqrt(x), gb = (x: number) => x * x;
const partB: Part = {
  id: 'b', statement: tx(r`$y = \sqrt{x}$, $y = x^2$`, r`$y = \sqrt{x}$, $y = x^2$`),
  widget: <AreaPlot xr={[-0.6, 1.8]} yr={[-0.4, 1.6]} fns={[{ f: fb, label: 'y = √x' }, { f: gb, label: 'y = x²' }]} regions={[{ top: fb, bot: gb, a: 0, b: 1 }]} points={[{ x: 0, y: 0 }, { x: 1, y: 1, label: '(1,1)' }]} />,
  fields: [areaField(1 / 3, r`\frac{1}{3}`)],
  steps: [
    areaFormula,
    tx(r`**Cortes** ($x \ge 0$ por la raíz): $\sqrt{x} = x^2 \Rightarrow x = x^4 \iff x(x^3 - 1) = 0 \iff x = 0$ o $x = 1$. (Al elevar al cuadrado podrían aparecer soluciones falsas; comprobamos: $\sqrt0 = 0^2$ ✓, $\sqrt1 = 1^2$ ✓.)`,
      r`**Talls** ($x \ge 0$ per l’arrel): $\sqrt{x} = x^2 \Rightarrow x = x^4 \iff x(x^3 - 1) = 0 \iff x = 0$ o $x = 1$. (En elevar al quadrat podrien sortir solucions falses; comprovem: $\sqrt0 = 0^2$ ✓, $\sqrt1 = 1^2$ ✓.)`),
    tx(r`En $(0, 1)$ va por encima $\sqrt{x}$: en $x = \frac14$, $\sqrt{1/4} = \frac12 > \frac1{16}$. $$A = \int_0^1 \left(\sqrt{x} - x^2\right)dx = \left[\frac{2}{3}x^{3/2} - \frac{x^3}{3}\right]_0^1 = \frac23 - \frac13 = \boxed{\frac{1}{3}}$$`,
      r`A $(0, 1)$ va per sobre $\sqrt{x}$: a $x = \frac14$, $\sqrt{1/4} = \frac12 > \frac1{16}$. $$A = \int_0^1 \left(\sqrt{x} - x^2\right)dx = \left[\frac{2}{3}x^{3/2} - \frac{x^3}{3}\right]_0^1 = \frac23 - \frac13 = \boxed{\frac{1}{3}}$$`),
    tx(r`Las dos curvas son simétricas respecto de $y = x$ ($y = \sqrt x$ es la inversa de $y = x^2$ en $x \ge 0$), por eso la región también lo es.`,
      r`Les dues corbes són simètriques respecte de $y = x$ ($y = \sqrt x$ és la inversa de $y = x^2$ a $x \ge 0$), per això la regió també ho és.`),
  ],
};

const fc = (x: number) => 6 * x - x * x, gc = (x: number) => 2 * x;
const partC: Part = {
  id: 'c', statement: tx('$y = 6x - x^2$, $y = 2x$', '$y = 6x - x^2$, $y = 2x$'),
  widget: <AreaPlot xr={[-1.5, 7]} yr={[-3, 11]} fns={[{ f: fc, label: 'y = 6x − x²' }, { f: gc, label: 'y = 2x' }]} regions={[{ top: fc, bot: gc, a: 0, b: 4 }]} points={[{ x: 0, y: 0 }, { x: 4, y: 8, label: '(4,8)' }]} />,
  fields: [areaField(32 / 3, r`\frac{32}{3}`)],
  steps: [
    areaFormula,
    tx(r`**Cortes:** $6x - x^2 = 2x \iff 4x - x^2 = 0 \iff x(4 - x) = 0 \iff x = 0,\ x = 4.$`, r`**Talls:** $6x - x^2 = 2x \iff 4x - x^2 = 0 \iff x(4 - x) = 0 \iff x = 0,\ x = 4.$`),
    tx(r`En $(0, 4)$ la parábola va por encima (en $x = 1$: $5 > 2$). $$A = \int_0^4 \left[(6x - x^2) - 2x\right]dx = \int_0^4 (4x - x^2)\,dx = \left[2x^2 - \frac{x^3}{3}\right]_0^4 = 32 - \frac{64}{3} = \boxed{\frac{32}{3}}$$`,
      r`A $(0, 4)$ la paràbola va per sobre (a $x = 1$: $5 > 2$). $$A = \int_0^4 \left[(6x - x^2) - 2x\right]dx = \int_0^4 (4x - x^2)\,dx = \left[2x^2 - \frac{x^3}{3}\right]_0^4 = 32 - \frac{64}{3} = \boxed{\frac{32}{3}}$$`),
    tx(r`**Truco** para parábola y recta: si $f - g = -(x - \alpha)(x - \beta)$, el área es $\dfrac{(\beta - \alpha)^3}{6}$. Aquí $\frac{4^3}{6} = \frac{64}{6} = \frac{32}{3}$ ✓.`,
      r`**Truc** per a paràbola i recta: si $f - g = -(x - \alpha)(x - \beta)$, l’àrea és $\dfrac{(\beta - \alpha)^3}{6}$. Aquí $\frac{4^3}{6} = \frac{64}{6} = \frac{32}{3}$ ✓.`),
  ],
};

const fd = Math.sin, gd = (x: number) => (2 * x) / PI;
const part5d: Part = {
  id: 'd', statement: tx(r`$y = \sin x$, $y = \dfrac{2x}{\pi}$`, r`$y = \sin x$, $y = \dfrac{2x}{\pi}$`),
  widget: <AreaPlot xr={[-3.4, 3.4]} yr={[-1.8, 1.8]} fns={[{ f: fd, label: 'y = sin x' }, { f: gd, label: 'y = 2x/π' }]}
    regions={[{ top: gd, bot: fd, a: -PI / 2, b: 0 }, { top: fd, bot: gd, a: 0, b: PI / 2 }]} points={[{ x: -PI / 2, y: -1, label: '(−π/2,−1)' }, { x: 0, y: 0 }, { x: PI / 2, y: 1, label: '(π/2,1)' }]} />,
  fields: [areaField(2 - PI / 2, r`2 - \frac{\pi}{2}`)],
  steps: [
    areaFormula,
    tx(r`**Cortes:** $\sin x = \frac{2x}{\pi}$ no se puede despejar, pero se ven a ojo: $x = 0$ ($0 = 0$), $x = \frac{\pi}{2}$ ($1 = 1$) y $x = -\frac{\pi}{2}$ ($-1 = -1$). **No hay más:** si $|x| > \frac{\pi}{2}$ la recta cumple $\left|\frac{2x}{\pi}\right| > 1 \ge |\sin x|$; y en $\left(0, \frac{\pi}{2}\right)$ el seno es cóncavo, así que queda estrictamente por encima de la cuerda que une $(0,0)$ y $\left(\frac\pi2, 1\right)$, que es justamente la recta.`,
      r`**Talls:** $\sin x = \frac{2x}{\pi}$ no es pot aïllar, però es veuen a ull: $x = 0$ ($0 = 0$), $x = \frac{\pi}{2}$ ($1 = 1$) i $x = -\frac{\pi}{2}$ ($-1 = -1$). **No n’hi ha més:** si $|x| > \frac{\pi}{2}$ la recta compleix $\left|\frac{2x}{\pi}\right| > 1 \ge |\sin x|$; i a $\left(0, \frac{\pi}{2}\right)$ el sinus és còncau, així que queda estrictament per sobre de la corda que uneix $(0,0)$ i $\left(\frac\pi2, 1\right)$, que és justament la recta.`),
    tx(r`Las dos funciones son **impares**: la región es simétrica respecto al origen y basta calcular el recinto de $\left[0, \frac\pi2\right]$ (donde va por encima el seno) y multiplicar por 2: $$A = 2\int_0^{\pi/2} \left(\sin x - \frac{2x}{\pi}\right)dx.$$`,
      r`Les dues funcions són **senars**: la regió és simètrica respecte de l’origen i n’hi ha prou de calcular el recinte de $\left[0, \frac\pi2\right]$ (on va per sobre el sinus) i multiplicar per 2: $$A = 2\int_0^{\pi/2} \left(\sin x - \frac{2x}{\pi}\right)dx.$$`),
    tx(r`$$\int_0^{\pi/2} \left(\sin x - \frac{2x}{\pi}\right)dx = \left[-\cos x - \frac{x^2}{\pi}\right]_0^{\pi/2} = \left(0 - \frac{\pi^2/4}{\pi}\right) - (-1 - 0) = 1 - \frac{\pi}{4}.$$ $$\boxed{A = 2\left(1 - \frac{\pi}{4}\right) = 2 - \frac{\pi}{2} \approx 0{,}429}$$`,
      r`$$\int_0^{\pi/2} \left(\sin x - \frac{2x}{\pi}\right)dx = \left[-\cos x - \frac{x^2}{\pi}\right]_0^{\pi/2} = \left(0 - \frac{\pi^2/4}{\pi}\right) - (-1 - 0) = 1 - \frac{\pi}{4}.$$ $$\boxed{A = 2\left(1 - \frac{\pi}{4}\right) = 2 - \frac{\pi}{2} \approx 0{,}429}$$`),
  ],
};

export const ex5: Exercise = {
  n: 5, block: 2,
  title: tx('Dibujar la región entre dos curvas y su área', 'Dibuixar la regió entre dues corbes i la seva àrea'),
  intro: tx(r`Dibujad la región limitada por los pares de curvas que se indican y calculad su área:`, r`Dibuixeu la regió limitada pels parells de corbes que s’indiquen i calculeu la seva àrea:`),
  gens: ['areaCurves'],
  parts: [partA, partB, partC, part5d],
};

// ---------- 6 ----------
const f6 = (x: number) => Math.cos(x) ** 3 * Math.sin(x) ** 7;
export const ex6: Exercise = {
  n: 6, block: 2,
  title: tx(r`Área bajo $\cos^3 x\,\sin^7 x$ en $\left[0, \frac\pi4\right]$`, r`Àrea sota $\cos^3 x\,\sin^7 x$ a $\left[0, \frac\pi4\right]$`),
  intro: tx(r`Calculad el área encerrada por la gráfica de la función $f(x) = (\cos^3 x)(\sin^7 x)$, el eje de abscisas y las rectas $x = 0$, $x = \dfrac{\pi}{4}$.`,
    r`Calculeu l’àrea tancada per la gràfica de la funció $f(x) = (\cos^3 x)(\sin^7 x)$, l’eix d’abscisses i les rectes $x = 0$, $x = \dfrac{\pi}{4}$.`),
  gens: ['defInt'],
  parts: [{
    id: '', statement: tx('', ''),
    widget: <AreaPlot xr={[-0.15, 1.7]} yr={[-0.02, 0.12]} fns={[{ f: f6, label: 'y = cos³x · sin⁷x' }]} regions={[{ top: f6, bot: () => 0, a: 0, b: PI / 4 }]} points={[{ x: PI / 4, y: f6(PI / 4), label: 'x = π/4' }]} />,
    fields: [
      { kind: 'expr', label: tx(r`Una primitiva $F(x)$ (se admite cualquier constante):`, r`Una primitiva $F(x)$ (s’admet qualsevol constant):`), prefixTex: 'F(x) =', want: (x) => Math.sin(x) ** 8 / 8 - Math.sin(x) ** 10 / 10, domain: [{ a: 0, b: 1.5 }], wantTex: r`\frac{\sin^8 x}{8} - \frac{\sin^{10} x}{10}`, upToConst: true },
      areaField(3 / 640, r`\frac{3}{640}`),
    ],
    steps: [
      tx(r`En $\left[0, \frac\pi4\right]$ tanto $\cos x$ como $\sin x$ son $\ge 0$, así que $f(x) \ge 0$ y el área es directamente $$A = \int_0^{\pi/4} \cos^3 x\,\sin^7 x\,dx.$$`,
        r`A $\left[0, \frac\pi4\right]$ tant $\cos x$ com $\sin x$ són $\ge 0$, així que $f(x) \ge 0$ i l’àrea és directament $$A = \int_0^{\pi/4} \cos^3 x\,\sin^7 x\,dx.$$`),
      tx(r`**Potencia impar del coseno:** guardamos un $\cos x$ para el $dx$ y el resto lo pasamos a senos con $\cos^2 x = 1 - \sin^2 x$: $$\cos^3 x\,\sin^7 x = (1 - \sin^2 x)\,\sin^7 x\cdot\cos x.$$`,
        r`**Potència senar del cosinus:** guardem un $\cos x$ per al $dx$ i la resta la passem a sinus amb $\cos^2 x = 1 - \sin^2 x$: $$\cos^3 x\,\sin^7 x = (1 - \sin^2 x)\,\sin^7 x\cdot\cos x.$$`),
      tx(r`**Cambio** $u = \sin x$, $du = \cos x\,dx$: $$\int (1 - u^2)u^7\,du = \int (u^7 - u^9)\,du = \frac{u^8}{8} - \frac{u^{10}}{10} + C \;\Rightarrow\; F(x) = \frac{\sin^8 x}{8} - \frac{\sin^{10} x}{10}.$$`,
        r`**Canvi** $u = \sin x$, $du = \cos x\,dx$: $$\int (1 - u^2)u^7\,du = \int (u^7 - u^9)\,du = \frac{u^8}{8} - \frac{u^{10}}{10} + C \;\Rightarrow\; F(x) = \frac{\sin^8 x}{8} - \frac{\sin^{10} x}{10}.$$`),
      tx(r`**Límites:** $x = 0 \to u = 0$; $x = \frac\pi4 \to u = \frac{\sqrt2}{2}$, con $u^2 = \frac12$, $u^8 = \left(\tfrac12\right)^4 = \frac1{16}$, $u^{10} = \left(\tfrac12\right)^5 = \frac1{32}$. $$A = \frac{1/16}{8} - \frac{1/32}{10} = \frac{1}{128} - \frac{1}{320} = \frac{5 - 2}{640} = \boxed{\frac{3}{640} \approx 0{,}00469}$$`,
        r`**Límits:** $x = 0 \to u = 0$; $x = \frac\pi4 \to u = \frac{\sqrt2}{2}$, amb $u^2 = \frac12$, $u^8 = \left(\tfrac12\right)^4 = \frac1{16}$, $u^{10} = \left(\tfrac12\right)^5 = \frac1{32}$. $$A = \frac{1/16}{8} - \frac{1/32}{10} = \frac{1}{128} - \frac{1}{320} = \frac{5 - 2}{640} = \boxed{\frac{3}{640} \approx 0{,}00469}$$`),
      tx(r`El área es muy pequeña: con $\sin^7 x$ la función es casi nula hasta cerca de $\frac\pi4$ (fíjate en la escala del eje $y$).`, r`L’àrea és molt petita: amb $\sin^7 x$ la funció és gairebé nul·la fins a prop de $\frac\pi4$ (fixa’t en l’escala de l’eix $y$).`),
    ],
  }],
};

// ---------- 7 ----------
const fd7 = (x: number) => 5 - x * x, gd7 = (x: number) => 3 - x;
const ref5 = tx(r`Este apartado es **idéntico** al del ejercicio 5 (el enunciado original lo repite).`, r`Aquest apartat és **idèntic** al de l’exercici 5 (l’enunciat original el repeteix).`);
export const ex7: Exercise = {
  n: 7, block: 2,
  title: tx('Área de la región encerrada por dos curvas', 'Àrea de la regió tancada per dues corbes'),
  intro: tx(r`Calculad el área de la región encerrada por los pares de curvas siguientes:`, r`Calculeu l’àrea de la regió tancada pels parells de corbes següents:`),
  gens: ['areaCurves'],
  parts: [
    { ...partA, steps: [ref5, ...partA.steps] },
    { ...partB, steps: [ref5, ...partB.steps] },
    { ...partC, steps: [ref5, ...partC.steps] },
    {
      id: 'd', statement: tx('$y = 5 - x^2$, $y = 3 - x$', '$y = 5 - x^2$, $y = 3 - x$'),
      widget: <AreaPlot xr={[-3, 3.5]} yr={[-2, 6.5]} fns={[{ f: fd7, label: 'y = 5 − x²' }, { f: gd7, label: 'y = 3 − x' }]} regions={[{ top: fd7, bot: gd7, a: -1, b: 2 }]} points={[{ x: -1, y: 4, label: '(−1,4)' }, { x: 2, y: 1, label: '(2,1)' }]} />,
      fields: [areaField(4.5, r`\frac{9}{2}`)],
      steps: [
        areaFormula,
        tx(r`**Cortes:** $5 - x^2 = 3 - x \iff x^2 - x - 2 = 0 \iff (x - 2)(x + 1) = 0 \iff x = -1,\ x = 2.$`, r`**Talls:** $5 - x^2 = 3 - x \iff x^2 - x - 2 = 0 \iff (x - 2)(x + 1) = 0 \iff x = -1,\ x = 2.$`),
        tx(r`En $(-1, 2)$ va por encima la parábola (en $x = 0$: $5 > 3$). $$A = \int_{-1}^{2} \left[(5 - x^2) - (3 - x)\right]dx = \int_{-1}^{2} (2 + x - x^2)\,dx = \left[2x + \frac{x^2}{2} - \frac{x^3}{3}\right]_{-1}^{2}$$`,
          r`A $(-1, 2)$ va per sobre la paràbola (a $x = 0$: $5 > 3$). $$A = \int_{-1}^{2} \left[(5 - x^2) - (3 - x)\right]dx = \int_{-1}^{2} (2 + x - x^2)\,dx = \left[2x + \frac{x^2}{2} - \frac{x^3}{3}\right]_{-1}^{2}$$`),
        tx(r`$$= \left(4 + 2 - \frac83\right) - \left(-2 + \frac12 + \frac13\right) = \frac{10}{3} - \left(-\frac{7}{6}\right) = \frac{20 + 7}{6} = \boxed{\frac{9}{2}}$$ Comprobación con el truco $\frac{(\beta - \alpha)^3}{6} = \frac{3^3}{6} = \frac{27}{6} = \frac92$ ✓.`,
          r`$$= \left(4 + 2 - \frac83\right) - \left(-2 + \frac12 + \frac13\right) = \frac{10}{3} - \left(-\frac{7}{6}\right) = \frac{20 + 7}{6} = \boxed{\frac{9}{2}}$$ Comprovació amb el truc $\frac{(\beta - \alpha)^3}{6} = \frac{3^3}{6} = \frac{27}{6} = \frac92$ ✓.`),
      ],
    },
  ],
};

// ---------- 11 ----------
const p11 = (x: number) => 2 * x * x, l11 = (x: number) => 12 - 2 * x;
export const ex11: Exercise = {
  n: 11, block: 2,
  title: tx(r`Área entre $y = 2x^2$, $y + 2x - 12 = 0$ y el eje X`, r`Àrea entre $y = 2x^2$, $y + 2x - 12 = 0$ i l’eix X`),
  intro: tx(r`Calculad el área del conjunto, incluido en el semiplano $\{(x, y) : x \ge 0\}$, limitado por la gráfica de la función $f(x) = 2x^2$, la recta $y + 2x - 12 = 0$ y el eje de abscisas (recordad que es la recta $y = 0$).`,
    r`Calculeu l’àrea del conjunt, inclòs en el semiplà $\{(x, y) : x \ge 0\}$, limitat per la gràfica de la funció $f(x) = 2x^2$, la recta $y + 2x - 12 = 0$ i l’eix de les abscisses (recordeu que és la recta $y = 0$).`),
  gens: ['areaCurves'],
  parts: [{
    id: '', statement: tx('', ''),
    widget: <AreaPlot xr={[-1.5, 7.5]} yr={[-2, 14]} fns={[{ f: p11, label: 'y = 2x²' }, { f: l11, label: 'y = 12 − 2x' }]} regions={[{ top: p11, bot: () => 0, a: 0, b: 2 }, { top: l11, bot: () => 0, a: 2, b: 6 }]}
      points={[{ x: 0, y: 0 }, { x: 2, y: 8, label: '(2,8)' }, { x: 6, y: 0, label: '(6,0)' }]} />,
    fields: [areaField(64 / 3, r`\frac{64}{3}`)],
    steps: [
      tx(r`La recta es $y = 12 - 2x$. **Vértices** de la región: $$\begin{aligned} 2x^2 = 12 - 2x &\iff x^2 + x - 6 = 0 \iff (x + 3)(x - 2) = 0 \Rightarrow x = 2 \ (\text{el } -3 \text{ no está en } x \ge 0) \to (2, 8) \\ 2x^2 = 0 &\iff x = 0 \to (0, 0) \\ 12 - 2x = 0 &\iff x = 6 \to (6, 0) \end{aligned}$$`,
        r`La recta és $y = 12 - 2x$. **Vèrtexs** de la regió: $$\begin{aligned} 2x^2 = 12 - 2x &\iff x^2 + x - 6 = 0 \iff (x + 3)(x - 2) = 0 \Rightarrow x = 2 \ (\text{el } -3 \text{ no és a } x \ge 0) \to (2, 8) \\ 2x^2 = 0 &\iff x = 0 \to (0, 0) \\ 12 - 2x = 0 &\iff x = 6 \to (6, 0) \end{aligned}$$`),
      tx(r`La región es la «curva triangular» de vértices $(0,0)$, $(2,8)$, $(6,0)$: por debajo está el eje X, y por arriba la **parábola hasta $x = 2$** y la **recta desde $x = 2$**. El techo cambia en $x = 2$, así que partimos la integral: $$A = \int_0^2 2x^2\,dx + \int_2^6 (12 - 2x)\,dx.$$`,
        r`La regió és el «triangle corbat» de vèrtexs $(0,0)$, $(2,8)$, $(6,0)$: per sota hi ha l’eix X, i per dalt la **paràbola fins a $x = 2$** i la **recta des de $x = 2$**. El sostre canvia a $x = 2$, així que partim la integral: $$A = \int_0^2 2x^2\,dx + \int_2^6 (12 - 2x)\,dx.$$`),
      tx(r`$$\int_0^2 2x^2\,dx = \left[\frac{2x^3}{3}\right]_0^2 = \frac{16}{3}, \qquad \int_2^6 (12 - 2x)\,dx = \left[12x - x^2\right]_2^6 = 36 - 20 = 16$$ (el segundo es un triángulo de base 4 y altura 8: $\frac{4\cdot 8}{2} = 16$ ✓). $$\boxed{A = \frac{16}{3} + 16 = \frac{64}{3} \approx 21{,}33}$$`,
        r`$$\int_0^2 2x^2\,dx = \left[\frac{2x^3}{3}\right]_0^2 = \frac{16}{3}, \qquad \int_2^6 (12 - 2x)\,dx = \left[12x - x^2\right]_2^6 = 36 - 20 = 16$$ (el segon és un triangle de base 4 i altura 8: $\frac{4\cdot 8}{2} = 16$ ✓). $$\boxed{A = \frac{16}{3} + 16 = \frac{64}{3} \approx 21{,}33}$$`),
      tx(r`**Comprobación integrando en $y$** (una sola integral): para $y \in [0, 8]$, $x$ va de la parábola $x = \sqrt{y/2}$ a la recta $x = \frac{12 - y}{2}$: $$\int_0^8 \left(\frac{12 - y}{2} - \sqrt{\frac{y}{2}}\right)dy = 32 - \frac{32}{3} = \frac{64}{3}\ ✓$$`,
        r`**Comprovació integrant en $y$** (una sola integral): per a $y \in [0, 8]$, $x$ va de la paràbola $x = \sqrt{y/2}$ a la recta $x = \frac{12 - y}{2}$: $$\int_0^8 \left(\frac{12 - y}{2} - \sqrt{\frac{y}{2}}\right)dy = 32 - \frac{32}{3} = \frac{64}{3}\ ✓$$`),
    ],
  }],
};

// ---------- 12 ----------
const f12 = (x: number) => x * Math.cos(2 * x);
export const ex12: Exercise = {
  n: 12, block: 2,
  title: tx(r`$\int_0^{\pi/4} x\cos(2x)\,dx$ (por partes)`, r`$\int_0^{\pi/4} x\cos(2x)\,dx$ (per parts)`),
  intro: tx(r`Calculad $$\int_0^{\pi/4} x\cos(2x)\,dx.$$`, r`Calculeu $$\int_0^{\pi/4} x\cos(2x)\,dx.$$`),
  gens: ['defInt'],
  parts: [{
    id: '', statement: tx('', ''),
    widget: <Plot xr={[-0.2, 1.4]} yr={[-0.25, 0.45]} fns={[{ f: f12, label: 'y = x cos(2x)' }]} polys={[{ pts: regionPts(f12, () => 0, 0, PI / 4), fill: true, color: 'var(--c2)', opacity: 0.3 }]} vlines={[{ x: PI / 4, label: 'π/4' }]} />,
    fields: [
      { kind: 'expr', label: tx(r`Una primitiva $F(x)$ (se admite cualquier constante):`, r`Una primitiva $F(x)$ (s’admet qualsevol constant):`), prefixTex: 'F(x) =', want: (x) => (x * Math.sin(2 * x)) / 2 + Math.cos(2 * x) / 4, domain: [{ a: -1, b: 2 }], wantTex: r`\frac{x\sin 2x}{2} + \frac{\cos 2x}{4}`, upToConst: true },
      { kind: 'number', label: tx('Valor de la integral:', 'Valor de la integral:'), prefixTex: '\\int_0^{\\pi/4} x\\cos 2x\\,dx =', want: PI / 8 - 1 / 4, wantTex: r`\frac{\pi}{8} - \frac{1}{4}` },
    ],
    steps: [
      tx(r`**Integración por partes:** $\displaystyle\int_a^b u\,dv = \big[u\,v\big]_a^b - \int_a^b v\,du$. Elegimos como $u$ lo que se simplifica al derivar (el polinomio): $$u = x \Rightarrow du = dx, \qquad dv = \cos(2x)\,dx \Rightarrow v = \frac{\sin(2x)}{2}.$$`,
        r`**Integració per parts:** $\displaystyle\int_a^b u\,dv = \big[u\,v\big]_a^b - \int_a^b v\,du$. Triem com a $u$ el que se simplifica en derivar (el polinomi): $$u = x \Rightarrow du = dx, \qquad dv = \cos(2x)\,dx \Rightarrow v = \frac{\sin(2x)}{2}.$$`),
      tx(r`$$\int x\cos(2x)\,dx = \frac{x\sin(2x)}{2} - \int \frac{\sin(2x)}{2}\,dx = \frac{x\sin(2x)}{2} + \frac{\cos(2x)}{4} + C.$$ (Comprobación derivando: $\frac{\sin 2x}{2} + x\cos 2x - \frac{\sin 2x}{2} = x\cos 2x$ ✓.)`,
        r`$$\int x\cos(2x)\,dx = \frac{x\sin(2x)}{2} - \int \frac{\sin(2x)}{2}\,dx = \frac{x\sin(2x)}{2} + \frac{\cos(2x)}{4} + C.$$ (Comprovació derivant: $\frac{\sin 2x}{2} + x\cos 2x - \frac{\sin 2x}{2} = x\cos 2x$ ✓.)`),
      tx(r`**Barrow:** $$\left[\frac{x\sin 2x}{2} + \frac{\cos 2x}{4}\right]_0^{\pi/4} = \left(\frac{\frac\pi4\cdot\sin\frac\pi2}{2} + \frac{\cos\frac\pi2}{4}\right) - \left(0 + \frac{\cos 0}{4}\right) = \frac{\pi}{8} - \frac14.$$ $$\boxed{\int_0^{\pi/4} x\cos(2x)\,dx = \frac{\pi}{8} - \frac{1}{4} = \frac{\pi - 2}{8} \approx 0{,}1427}$$`,
        r`**Barrow:** $$\left[\frac{x\sin 2x}{2} + \frac{\cos 2x}{4}\right]_0^{\pi/4} = \left(\frac{\frac\pi4\cdot\sin\frac\pi2}{2} + \frac{\cos\frac\pi2}{4}\right) - \left(0 + \frac{\cos 0}{4}\right) = \frac{\pi}{8} - \frac14.$$ $$\boxed{\int_0^{\pi/4} x\cos(2x)\,dx = \frac{\pi}{8} - \frac{1}{4} = \frac{\pi - 2}{8} \approx 0{,}1427}$$`),
      tx(r`Es positivo, como debe: en $\left[0, \frac\pi4\right]$ el integrando $x\cos 2x \ge 0$ y la integral es el área sombreada.`, r`És positiu, com ha de ser: a $\left[0, \frac\pi4\right]$ l’integrand $x\cos 2x \ge 0$ i la integral és l’àrea ombrejada.`),
    ],
  }],
};

export const BLOCK2 = [ex5, ex6, ex7, ex11, ex12];
