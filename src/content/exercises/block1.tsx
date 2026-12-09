import { tx } from '../../i18n/lang';
import type { Exercise } from '../types';
import { I, S } from '../shared';
import { Plot } from '../../core/Plot';
import { SignTable } from '../../core/SignTable';
import { AccumWidget } from '../widgets';
import { simpson, sinc } from '../calc';

const r = String.raw;
const PI = Math.PI;

export const tfcFormula = tx(
  r`**Teorema fundamental del cálculo (TFC).** Si $f$ es continua en un intervalo que contiene $a$, la función $$F(x) = \int_a^x f(t)\,dt$$ es derivable y $F'(x) = f(x)$. Con la regla de la cadena, si el límite superior es una función $u(x)$ derivable: $$\frac{d}{dx}\int_a^{u(x)} f(t)\,dt = f\big(u(x)\big)\cdot u'(x).$$`,
  r`**Teorema fonamental del càlcul (TFC).** Si $f$ és contínua en un interval que conté $a$, la funció $$F(x) = \int_a^x f(t)\,dt$$ és derivable i $F'(x) = f(x)$. Amb la regla de la cadena, si el límit superior és una funció $u(x)$ derivable: $$\frac{d}{dx}\int_a^{u(x)} f(t)\,dt = f\big(u(x)\big)\cdot u'(x).$$`,
);

// ---------- 1 ----------
const h1 = (t: number) => Math.sqrt(Math.log(t * t + 1));
export const ex1: Exercise = {
  n: 1, block: 1,
  title: tx(r`Punto crítico de $\int_{-1}^x \sqrt{\ln(t^2+1)}\,dt$`, r`Punt crític de $\int_{-1}^x \sqrt{\ln(t^2+1)}\,dt$`),
  intro: tx(
    r`Demostrad que la función $$f(x) = \int_{-1}^{x} \sqrt{\ln(t^2 + 1)}\,dt$$ tiene un punto crítico en $x = 0$.`,
    r`Demostreu que la funció $$f(x) = \int_{-1}^{x} \sqrt{\ln(t^2 + 1)}\,dt$$ té un punt crític en $x = 0$.`,
  ),
  gens: ['ftcDeriv', 'ftcCrit'],
  widget: <AccumWidget name="f" h={h1} hTex={r`\sqrt{\ln(t^2+1)}`} hLabel="y = √ln(t²+1)" a={-1} xr={[-2.5, 2.5]} x0={0} hxr={[-2.8, 2.8]} hyr={[-0.4, 1.4]} Fyr={[-1.6, 3]} crit={[0]} />,
  parts: [{
    id: '', statement: tx('', ''),
    fields: [
      { kind: 'expr', label: tx('Derivada de $f$:', 'Derivada de $f$:'), prefixTex: "f'(x) =", want: h1, domain: [{ a: -3, b: 3 }], wantTex: r`\sqrt{\ln(x^2+1)}` },
      { kind: 'number', label: tx("Valor de $f'(0)$:", "Valor de $f'(0)$:"), prefixTex: "f'(0) =", want: 0, wantTex: '0' },
    ],
    steps: [
      tx(r`Un **punto crítico** es un punto donde $f'(x) = 0$ (o donde $f'$ no existe). Hay que calcular $f'(x)$ sin calcular la integral (¡que no tiene primitiva elemental!).`,
        r`Un **punt crític** és un punt on $f'(x) = 0$ (o on $f'$ no existeix). Cal calcular $f'(x)$ sense calcular la integral (que no té primitiva elemental!).`),
      tfcFormula,
      tx(r`El integrando $g(t) = \sqrt{\ln(t^2+1)}$ es **continuo en todo** $\mathbb{R}$: $t^2 + 1 \ge 1 \Rightarrow \ln(t^2+1) \ge 0$, así que la raíz está siempre definida. Por el TFC: $$f'(x) = \sqrt{\ln(x^2+1)} \quad \text{para todo } x \in \mathbb{R}.$$`,
        r`L’integrand $g(t) = \sqrt{\ln(t^2+1)}$ és **continu a tot** $\mathbb{R}$: $t^2 + 1 \ge 1 \Rightarrow \ln(t^2+1) \ge 0$, així que l’arrel sempre està definida. Pel TFC: $$f'(x) = \sqrt{\ln(x^2+1)} \quad \text{per a tot } x \in \mathbb{R}.$$`),
      tx(r`$$f'(0) = \sqrt{\ln(0 + 1)} = \sqrt{\ln 1} = \sqrt{0} = 0.$$ Por tanto $\boxed{x = 0 \text{ es un punto crítico de } f}$. $\blacksquare$`,
        r`$$f'(0) = \sqrt{\ln(0 + 1)} = \sqrt{\ln 1} = \sqrt{0} = 0.$$ Per tant $\boxed{x = 0 \text{ és un punt crític de } f}$. $\blacksquare$`),
      tx(r`**Observación** (no se pide): $f'(x) = \sqrt{\ln(x^2+1)} \ge 0$ siempre y solo se anula en $x = 0$, así que $f$ es creciente y $x = 0$ **no es ni máximo ni mínimo**: es un punto crítico donde la gráfica se queda «plana» un instante (míralo en la gráfica de arriba).`,
        r`**Observació** (no es demana): $f'(x) = \sqrt{\ln(x^2+1)} \ge 0$ sempre i només s’anul·la a $x = 0$, així que $f$ és creixent i $x = 0$ **no és ni màxim ni mínim**: és un punt crític on la gràfica es queda «plana» un instant (mira-ho a la gràfica de dalt).`),
    ],
  }],
};

// ---------- 2 ----------
/** Ejemplo: G(x) = x + 0.35 sin(2πx) → f = G' continua con ∫_0^1 f = 1 */
const G2 = (x: number) => x + 0.35 * Math.sin(2 * PI * x);
export const ex2: Exercise = {
  n: 2, block: 1,
  title: tx(r`¿Existe $c$ con $\int_0^c f = \frac13$?`, r`Existeix $c$ amb $\int_0^c f = \frac13$?`),
  intro: tx(
    r`Sea $f : [0, 1] \to \mathbb{R}$ una función continua con $\int_0^1 f(t)\,dt = 1$. ¿Es cierto que siempre existe $c \in (0, 1)$ tal que $\int_0^c f(t)\,dt = \frac{1}{3}$? Razonad la respuesta.`,
    r`Sigui $f : [0, 1] \to \mathbb{R}$ una funció contínua i $\int_0^1 f(t)\,dt = 1$. És cert que sempre existeix $c \in (0, 1)$ tal que $\int_0^c f(t)\,dt = \frac{1}{3}$? Raoneu la resposta.`,
  ),
  gens: ['ftcDeriv'],
  parts: [{
    id: '', statement: tx('', ''),
    fields: [{ kind: 'choice', label: tx('¿Existe siempre ese $c$?', 'Existeix sempre aquest $c$?'), options: [tx('Sí, siempre', 'Sí, sempre'), tx('No, depende de $f$', 'No, depèn de $f$')], want: 0 }],
    steps: [
      tx(r`La idea: estudiar la función acumulada $$G(x) = \int_0^x f(t)\,dt, \qquad x \in [0, 1].$$ Lo que nos preguntan es si $G$ toma el valor $\frac13$ en algún $c \in (0,1)$.`,
        r`La idea: estudiar la funció acumulada $$G(x) = \int_0^x f(t)\,dt, \qquad x \in [0, 1].$$ El que ens pregunten és si $G$ pren el valor $\frac13$ en algun $c \in (0,1)$.`),
      tx(r`Como $f$ es continua, por el TFC $G$ es derivable (y por tanto **continua**) en $[0,1]$. Sus valores en los extremos: $$G(0) = \int_0^0 f = 0, \qquad G(1) = \int_0^1 f = 1.$$`,
        r`Com que $f$ és contínua, pel TFC $G$ és derivable (i per tant **contínua**) a $[0,1]$. Els seus valors als extrems: $$G(0) = \int_0^0 f = 0, \qquad G(1) = \int_0^1 f = 1.$$`),
      tx(r`**Teorema de Bolzano** aplicado a $H(x) = G(x) - \frac13$, continua en $[0,1]$: $$H(0) = -\tfrac13 < 0, \qquad H(1) = \tfrac23 > 0.$$ Cambia de signo, luego existe $c \in (0, 1)$ con $H(c) = 0$, es decir, $\int_0^c f(t)\,dt = \frac13$. (Es lo mismo que el **teorema de los valores intermedios**: $G$ continua pasa por todos los valores entre $0$ y $1$.)`,
        r`**Teorema de Bolzano** aplicat a $H(x) = G(x) - \frac13$, contínua a $[0,1]$: $$H(0) = -\tfrac13 < 0, \qquad H(1) = \tfrac23 > 0.$$ Canvia de signe, per tant existeix $c \in (0, 1)$ amb $H(c) = 0$, és a dir, $\int_0^c f(t)\,dt = \frac13$. (És el mateix que el **teorema dels valors intermedis**: $G$ contínua passa per tots els valors entre $0$ i $1$.)`),
      S(tx(r`$$\boxed{\text{Sí, siempre existe } c \in (0,1).}$$ El $c$ no tiene por qué ser único: en el ejemplo de abajo, $G(x) = x + 0{,}35\sin(2\pi x)$ (que corresponde a $f(t) = 1 + 0{,}7\pi\cos(2\pi t)$, continua y con $\int_0^1 f = 1$) cruza tres veces la altura $\frac13$.`,
        r`$$\boxed{\text{Sí, sempre existeix } c \in (0,1).}$$ El $c$ no ha de ser únic: a l’exemple de sota, $G(x) = x + 0{,}35\sin(2\pi x)$ (que correspon a $f(t) = 1 + 0{,}7\pi\cos(2\pi t)$, contínua i amb $\int_0^1 f = 1$) creua tres vegades l’altura $\frac13$.`),
        <Plot xr={[-0.15, 1.15]} yr={[-0.5, 1.4]} fns={[{ f: G2, label: 'y = G(x)', domain: [0, 1] }, { f: () => 1 / 3, label: 'y = 1/3', dash: true, color: 'var(--c4)' }]}
          points={[{ x: 0, y: 0, label: 'G(0)=0' }, { x: 1, y: 1, label: 'G(1)=1' }]} />),
    ],
  }],
};

// ---------- 3 ----------
const F3 = (x: number) => simpson(sinc, 0, x, 200);
export const ex3: Exercise = {
  n: 3, block: 1,
  title: tx(r`Puntos críticos de $\int_0^x \frac{\sin t}{t}\,dt$`, r`Punts crítics de $\int_0^x \frac{\sin t}{t}\,dt$`),
  intro: tx(
    r`Considerad la función $$F(x) = \int_0^x \frac{\sin t}{t}\,dt, \qquad x \in \left(\frac{\pi}{2}, \frac{3\pi}{2}\right).$$`,
    r`Considereu la funció $$F(x) = \int_0^x \frac{\sin t}{t}\,dt, \qquad x \in \left(\frac{\pi}{2}, \frac{3\pi}{2}\right).$$`,
  ),
  gens: ['ftcCrit', 'ftcDeriv'],
  widget: <AccumWidget h={sinc} hTex={r`\frac{\sin t}{t}`} hLabel="y = sin t / t" xr={[0, 3 * PI / 2 + 0.6]} x0={PI / 2} hxr={[-0.5, 5.5]} hyr={[-0.5, 1.2]} Fyr={[-0.3, 2.2]} crit={[PI]} />,
  parts: [
    {
      id: 'a',
      statement: tx(r`Determinad los puntos críticos de $F$ en el intervalo indicado.`, r`Determineu els punts crítics de la funció $F$ en l’interval indicat.`),
      fields: [
        { kind: 'expr', label: tx('Derivada:', 'Derivada:'), prefixTex: "F'(x) =", want: sinc, domain: [{ a: PI / 2, b: 3 * PI / 2 }], wantTex: r`\frac{\sin x}{x}` },
        { kind: 'list', label: tx(r`Puntos críticos en $\left(\frac{\pi}{2}, \frac{3\pi}{2}\right)$ (escribe π como «pi»):`, r`Punts crítics a $\left(\frac{\pi}{2}, \frac{3\pi}{2}\right)$ (escriu π com «pi»):`), want: [PI], wantTex: r`x = \pi` },
      ],
      steps: [
        tfcFormula,
        tx(r`El integrando $\frac{\sin t}{t}$ no está definido en $t = 0$, pero $\lim_{t\to 0}\frac{\sin t}{t} = 1$: lo entendemos **prolongado por continuidad** con valor $1$ en $t = 0$. Así es continuo en todo $\mathbb{R}$ y el TFC da $$F'(x) = \frac{\sin x}{x}.$$`,
          r`L’integrand $\frac{\sin t}{t}$ no està definit a $t = 0$, però $\lim_{t\to 0}\frac{\sin t}{t} = 1$: l’entenem **prolongat per continuïtat** amb valor $1$ a $t = 0$. Així és continu a tot $\mathbb{R}$ i el TFC dona $$F'(x) = \frac{\sin x}{x}.$$`),
        tx(r`Puntos críticos: $F'(x) = 0 \iff \sin x = 0$ (en el intervalo $x \neq 0$) $\iff x = k\pi$. El único múltiplo de $\pi$ en $\left(\frac{\pi}{2}, \frac{3\pi}{2}\right) \approx (1{,}57;\ 4{,}71)$ es $$\boxed{x = \pi}.$$`,
          r`Punts crítics: $F'(x) = 0 \iff \sin x = 0$ (a l’interval $x \neq 0$) $\iff x = k\pi$. L’únic múltiple de $\pi$ a $\left(\frac{\pi}{2}, \frac{3\pi}{2}\right) \approx (1{,}57;\ 4{,}71)$ és $$\boxed{x = \pi}.$$`),
      ],
    },
    {
      id: 'b',
      statement: tx(r`Razonad si los puntos críticos encontrados son puntos de máximo, de mínimo o no.`, r`Raoneu si els punts crítics trobats són punts de màxim, de mínim o no.`),
      fields: [{ kind: 'choice', label: tx(r`En $x = \pi$, $F$ tiene…`, r`A $x = \pi$, $F$ té…`), options: [tx('un máximo relativo', 'un màxim relatiu'), tx('un mínimo relativo', 'un mínim relatiu'), tx('ni máximo ni mínimo', 'ni màxim ni mínim')], want: 0 }],
      steps: [
        S(tx(r`Estudiamos el signo de $F'(x) = \frac{\sin x}{x}$ a cada lado de $\pi$. En el intervalo $x > 0$, así que el signo es el de $\sin x$:`,
          r`Estudiem el signe de $F'(x) = \frac{\sin x}{x}$ a cada costat de $\pi$. A l’interval $x > 0$, així que el signe és el de $\sin x$:`),
          <SignTable crits={[{ v: PI, tex: r`\pi` }]} rows={[{ tex: r`\sin x`, f: (x) => Math.sin(x) }, { tex: 'x', f: (x) => x }]} result={{ tex: "F'(x)", f: (x) => Math.sin(x) / x }} />),
        tx(r`$F' > 0$ en $\left(\frac{\pi}{2}, \pi\right)$ ($F$ crece) y $F' < 0$ en $\left(\pi, \frac{3\pi}{2}\right)$ ($F$ decrece). La derivada pasa de $+$ a $-$: $$\boxed{x = \pi \text{ es un máximo relativo de } F.}$$`,
          r`$F' > 0$ a $\left(\frac{\pi}{2}, \pi\right)$ ($F$ creix) i $F' < 0$ a $\left(\pi, \frac{3\pi}{2}\right)$ ($F$ decreix). La derivada passa de $+$ a $-$: $$\boxed{x = \pi \text{ és un màxim relatiu de } F.}$$`),
        tx(r`**Otra forma** (criterio de la segunda derivada): $F''(x) = \dfrac{x\cos x - \sin x}{x^2}$, y $F''(\pi) = \dfrac{\pi\cdot(-1) - 0}{\pi^2} = -\dfrac{1}{\pi} < 0 \Rightarrow$ máximo. ✓ Interpretación: hasta $\pi$ el integrando es positivo y se va sumando área; a partir de $\pi$ es negativo y se resta (mueve el deslizador de arriba).`,
          r`**Una altra manera** (criteri de la segona derivada): $F''(x) = \dfrac{x\cos x - \sin x}{x^2}$, i $F''(\pi) = \dfrac{\pi\cdot(-1) - 0}{\pi^2} = -\dfrac{1}{\pi} < 0 \Rightarrow$ màxim. ✓ Interpretació: fins a $\pi$ l’integrand és positiu i es va sumant àrea; a partir de $\pi$ és negatiu i es resta (mou el lliscador de dalt).`),
      ],
    },
  ],
};

// ---------- 4 ----------
const g4 = (t: number) => Math.exp(-t * t);
const dF4 = (x: number) => 2 * x * Math.exp(-(x ** 4));
const s2 = Math.SQRT1_2;
const F4 = (x: number) => simpson(g4, 0, x * x, 200);
export const ex4: Exercise = {
  n: 4, block: 1,
  title: tx(r`Estudio de $F(x) = \int_0^{x^2} e^{-t^2}\,dt$`, r`Estudi de $F(x) = \int_0^{x^2} e^{-t^2}\,dt$`),
  intro: tx(r`Definimos la función $$F(x) = \int_0^{x^2} e^{-t^2}\,dt, \qquad x \in \mathbb{R}.$$`, r`Definim la funció $$F(x) = \int_0^{x^2} e^{-t^2}\,dt, \qquad x \in \mathbb{R}.$$`),
  gens: ['ftcDeriv', 'ftcCrit'],
  widget: <AccumWidget h={g4} hTex="e^{-t^2}" hLabel="y = e^(−t²)" u={(x) => x * x} uTex="x^2" uLabel="x²" xr={[-2, 2]} x0={0.8} hxr={[-0.5, 4.2]} hyr={[-0.3, 1.3]} Fyr={[-0.3, 1.1]} crit={[0, -s2, s2]} />,
  parts: [
    {
      id: 'a',
      statement: tx(r`Calculad razonadamente su derivada, $F'(x)$. A continuación, determinad los intervalos de crecimiento y decrecimiento, así como los puntos de máximo y mínimo de la función $F$.`,
        r`Calculeu raonadament la seva derivada, $F'(x)$. A continuació, determineu els intervals de creixement i decreixement, així com els punts de màxim i mínim de la funció $F$.`),
      fields: [
        { kind: 'expr', label: tx('Derivada:', 'Derivada:'), prefixTex: "F'(x) =", want: dF4, domain: [{ a: -1.6, b: 1.6 }], wantTex: r`2x\,e^{-x^4}` },
        { kind: 'interval', label: tx('Intervalo(s) de **crecimiento**:', 'Interval(s) de **creixement**:'), want: I('(0,inf)'), loose: true },
        { kind: 'interval', label: tx('Intervalo(s) de **decrecimiento**:', 'Interval(s) de **decreixement**:'), want: I('(-inf,0)'), loose: true },
        { kind: 'list', label: tx('Abscisas de los **mínimos** ($∅$ si no hay):', 'Abscisses dels **mínims** ($∅$ si no n’hi ha):'), want: [0], wantTex: 'x = 0' },
        { kind: 'list', label: tx('Abscisas de los **máximos** ($∅$ si no hay):', 'Abscisses dels **màxims** ($∅$ si no n’hi ha):'), want: [], wantTex: r`\varnothing` },
      ],
      steps: [
        tfcFormula,
        tx(r`Aquí $f(t) = e^{-t^2}$ (continua en $\mathbb{R}$) y el límite superior es $u(x) = x^2$, con $u'(x) = 2x$. Si $G(y) = \int_0^{y} e^{-t^2}dt$, entonces $F(x) = G(x^2)$ y por la regla de la cadena: $$F'(x) = G'(x^2)\cdot 2x = e^{-(x^2)^2}\cdot 2x = \boxed{2x\,e^{-x^4}}.$$`,
          r`Aquí $f(t) = e^{-t^2}$ (contínua a $\mathbb{R}$) i el límit superior és $u(x) = x^2$, amb $u'(x) = 2x$. Si $G(y) = \int_0^{y} e^{-t^2}dt$, aleshores $F(x) = G(x^2)$ i per la regla de la cadena: $$F'(x) = G'(x^2)\cdot 2x = e^{-(x^2)^2}\cdot 2x = \boxed{2x\,e^{-x^4}}.$$`),
        S(tx(r`Signo de $F'$: $e^{-x^4} > 0$ siempre, así que el signo es el de $2x$. Único punto crítico: $x = 0$.`,
          r`Signe de $F'$: $e^{-x^4} > 0$ sempre, així que el signe és el de $2x$. Únic punt crític: $x = 0$.`),
          <SignTable crits={[{ v: 0, tex: '0' }]} rows={[{ tex: '2x', f: (x) => 2 * x }, { tex: 'e^{-x^4}', f: (x) => Math.exp(-(x ** 4)) }]} result={{ tex: "F'(x)", f: dF4 }} />),
        tx(r`$$F \text{ decrece en } (-\infty, 0), \qquad F \text{ crece en } (0, +\infty).$$ En $x = 0$ pasa de decrecer a crecer: **mínimo**, con $F(0) = \int_0^0 e^{-t^2}dt = 0$. Además es **mínimo absoluto**: $F(x) \ge 0$ para todo $x$ porque $x^2 \ge 0$ y el integrando es positivo.`,
          r`$$F \text{ decreix a } (-\infty, 0), \qquad F \text{ creix a } (0, +\infty).$$ A $x = 0$ passa de decréixer a créixer: **mínim**, amb $F(0) = \int_0^0 e^{-t^2}dt = 0$. A més és **mínim absolut**: $F(x) \ge 0$ per a tot $x$ perquè $x^2 \ge 0$ i l’integrand és positiu.`),
        tx(r`**No hay máximos**: $F$ no tiene más puntos críticos. Es creciente en $(0, \infty)$ y se acerca a $\int_0^\infty e^{-t^2}dt = \frac{\sqrt{\pi}}{2} \approx 0{,}886$ sin alcanzarlo nunca (asíntota horizontal; $F$ es par).`,
          r`**No hi ha màxims**: $F$ no té més punts crítics. És creixent a $(0, \infty)$ i s’acosta a $\int_0^\infty e^{-t^2}dt = \frac{\sqrt{\pi}}{2} \approx 0{,}886$ sense arribar-hi mai (asímptota horitzontal; $F$ és parella).`),
      ],
    },
    {
      id: 'b',
      statement: tx(r`Determinad los intervalos de convexidad y concavidad de $F$ y los puntos de inflexión.`, r`Determineu els intervals de convexitat i concavitat de $F$ i els punts d’inflexió.`),
      fields: [
        { kind: 'interval', label: tx(r`**Convexa** $\cup$ ($F'' > 0$):`, r`**Convexa** $\cup$ ($F'' > 0$):`), want: I('(-sqrt(2)/2, sqrt(2)/2)'), loose: true },
        { kind: 'interval', label: tx(r`**Cóncava** $\cap$ ($F'' < 0$):`, r`**Còncava** $\cap$ ($F'' < 0$):`), want: I('(-inf,-sqrt(2)/2) U (sqrt(2)/2, inf)'), loose: true },
        { kind: 'list', label: tx('Abscisas de los puntos de inflexión:', 'Abscisses dels punts d’inflexió:'), want: [-s2, s2], wantTex: r`x = \pm\frac{\sqrt{2}}{2}` },
      ],
      steps: [
        tx(r`Derivamos $F'(x) = 2x\,e^{-x^4}$ (regla del producto): $$F''(x) = 2e^{-x^4} + 2x\cdot\left(-4x^3\right)e^{-x^4} = 2e^{-x^4}\left(1 - 4x^4\right).$$`,
          r`Derivem $F'(x) = 2x\,e^{-x^4}$ (regla del producte): $$F''(x) = 2e^{-x^4} + 2x\cdot\left(-4x^3\right)e^{-x^4} = 2e^{-x^4}\left(1 - 4x^4\right).$$`),
        tx(r`$2e^{-x^4} > 0$, así que el signo de $F''$ es el de $1 - 4x^4$: $$1 - 4x^4 = 0 \iff x^4 = \tfrac14 \iff x^2 = \tfrac12 \iff x = \pm\tfrac{1}{\sqrt2} = \pm\tfrac{\sqrt2}{2} \approx \pm 0{,}707.$$`,
          r`$2e^{-x^4} > 0$, així que el signe de $F''$ és el de $1 - 4x^4$: $$1 - 4x^4 = 0 \iff x^4 = \tfrac14 \iff x^2 = \tfrac12 \iff x = \pm\tfrac{1}{\sqrt2} = \pm\tfrac{\sqrt2}{2} \approx \pm 0{,}707.$$`),
        S(tx('Tabla de signos:', 'Taula de signes:'),
          <SignTable crits={[{ v: -s2, tex: r`-\frac{\sqrt2}{2}` }, { v: s2, tex: r`\frac{\sqrt2}{2}` }]} rows={[{ tex: '1-4x^4', f: (x) => 1 - 4 * x ** 4 }]} result={{ tex: "F''(x)", f: (x) => 2 * Math.exp(-(x ** 4)) * (1 - 4 * x ** 4) }} />),
        S(tx(r`$$\text{Convexa } (\cup) \text{ en } \left(-\tfrac{\sqrt2}{2}, \tfrac{\sqrt2}{2}\right), \qquad \text{cóncava } (\cap) \text{ en } \left(-\infty, -\tfrac{\sqrt2}{2}\right) \cup \left(\tfrac{\sqrt2}{2}, +\infty\right).$$ $F''$ cambia de signo en $x = \pm\frac{\sqrt2}{2}$ (y $F$ es continua allí): son **puntos de inflexión**, de ordenada $F\left(\pm\tfrac{\sqrt2}{2}\right) = \int_0^{1/2} e^{-t^2}dt \approx 0{,}4613$ (no tiene expresión elemental).`,
          r`$$\text{Convexa } (\cup) \text{ a } \left(-\tfrac{\sqrt2}{2}, \tfrac{\sqrt2}{2}\right), \qquad \text{còncava } (\cap) \text{ a } \left(-\infty, -\tfrac{\sqrt2}{2}\right) \cup \left(\tfrac{\sqrt2}{2}, +\infty\right).$$ $F''$ canvia de signe a $x = \pm\frac{\sqrt2}{2}$ (i $F$ hi és contínua): són **punts d’inflexió**, d’ordenada $F\left(\pm\tfrac{\sqrt2}{2}\right) = \int_0^{1/2} e^{-t^2}dt \approx 0{,}4613$ (no té expressió elemental).`),
          <Plot xr={[-3, 3]} yr={[-0.3, 1.1]} fns={[{ f: F4, label: 'y = F(x)' }, { f: () => Math.sqrt(PI) / 2, label: 'y = √π/2', dash: true, color: 'var(--muted)' }]}
            points={[{ x: 0, y: 0, label: '(0, 0)', color: 'var(--c3)' }, { x: -s2, y: F4(s2), color: 'var(--c5)' }, { x: s2, y: F4(s2), label: 'x = 1/√2', color: 'var(--c5)' }]} />),
        tx(r`(Convenio: **convexa** $\cup$ cuando $F'' > 0$, **cóncava** $\cap$ cuando $F'' < 0$.)`, r`(Conveni: **convexa** $\cup$ quan $F'' > 0$, **còncava** $\cap$ quan $F'' < 0$.)`),
      ],
    },
  ],
};

export const BLOCK1 = [ex1, ex2, ex3, ex4];

