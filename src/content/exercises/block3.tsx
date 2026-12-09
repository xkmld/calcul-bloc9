import { tx, type Tx } from '../../i18n/lang';
import type { Exercise } from '../types';
import { SolidWidget, AreaPlot } from '../widgets';

const r = String.raw;
const PI = Math.PI, E = Math.E;

export const discFormula = tx(
  r`**Giro alrededor del eje X (discos).** Al girar la región bajo $y = f(x) \ge 0$, $x \in [a, b]$, cada corte vertical es un disco de radio $f(x)$: $$V = \pi\int_a^b f(x)^2\,dx.$$ Si la región está entre $g \le f$ (ambas $\ge 0$), los cortes son **arandelas**: $V = \pi\int_a^b \left(f(x)^2 - g(x)^2\right)dx$.`,
  r`**Gir al voltant de l’eix X (discos).** En girar la regió sota $y = f(x) \ge 0$, $x \in [a, b]$, cada tall vertical és un disc de radi $f(x)$: $$V = \pi\int_a^b f(x)^2\,dx.$$ Si la regió és entre $g \le f$ (totes dues $\ge 0$), els talls són **volanderes**: $V = \pi\int_a^b \left(f(x)^2 - g(x)^2\right)dx$.`,
);
export const shellFormula = tx(
  r`**Giro alrededor del eje Y (capas cilíndricas).** Al girar la región bajo $y = f(x) \ge 0$, $x \in [a, b]$ con $0 \le a$, cada franja vertical de anchura $dx$ engendra un cilindro hueco de radio $x$, altura $f(x)$ y grosor $dx$ (volumen $2\pi x\cdot f(x)\,dx$): $$V = 2\pi\int_a^b x\,f(x)\,dx.$$`,
  r`**Gir al voltant de l’eix Y (capes cilíndriques).** En girar la regió sota $y = f(x) \ge 0$, $x \in [a, b]$ amb $0 \le a$, cada franja vertical d’amplada $dx$ engendra un cilindre buit de radi $x$, altura $f(x)$ i gruix $dx$ (volum $2\pi x\cdot f(x)\,dx$): $$V = 2\pi\int_a^b x\,f(x)\,dx.$$`,
);

const volField = (want: number, wantTex: string, label?: Tx) => ({
  kind: 'number' as const, label: label ?? tx('Volumen (valor exacto, p. ej. «pi^2/4», «pi(e-1)/2»):', 'Volum (valor exacte, p. ex. «pi^2/4», «pi(e-1)/2»):'), prefixTex: 'V =', want, wantTex,
});

// ---------- 8 ----------
const f8 = (x: number) => Math.log(x) / (x * x);
export const ex8: Exercise = {
  n: 8, block: 3,
  title: tx(r`Volumen al girar $\frac{\ln x}{x^2}$ alrededor del eje Y`, r`Volum en girar $\frac{\ln x}{x^2}$ al voltant de l’eix Y`),
  intro: tx(r`Calculad el volumen del cuerpo de revolución obtenido al girar alrededor del eje $Y$ la región limitada por la gráfica de $f(x) = \dfrac{\ln x}{x^2}$ y las rectas $x = 1$, $x = e$.`,
    r`Calculeu el volum del cos de revolució obtingut en girar al voltant de l’eix $Y$ la regió limitada per la gràfica de $f(x) = \dfrac{\ln x}{x^2}$ i les rectes $x = 1$, $x = e$.`),
  gens: ['volume'],
  parts: [{
    id: '', statement: tx('', ''),
    widget: <SolidWidget axis="y" f={f8} a={1} b={E} xr={[-3.4, 3.4]} yr={[-0.25, 0.45]} fLabel="y = ln x / x²" />,
    fields: [volField(PI, r`\pi`)],
    steps: [
      tx(r`**La región:** $f(1) = \frac{\ln 1}{1} = 0$ y $f(x) > 0$ para $x > 1$. La gráfica, la recta $x = e$ y (implícitamente) el eje $X$ encierran la región $\{1 \le x \le e,\ 0 \le y \le f(x)\}$; la recta $x = 1$ solo toca la región en el punto $(1, 0)$.`,
        r`**La regió:** $f(1) = \frac{\ln 1}{1} = 0$ i $f(x) > 0$ per a $x > 1$. La gràfica, la recta $x = e$ i (implícitament) l’eix $X$ tanquen la regió $\{1 \le x \le e,\ 0 \le y \le f(x)\}$; la recta $x = 1$ només toca la regió al punt $(1, 0)$.`),
      shellFormula,
      tx(r`$$V = 2\pi\int_1^e x\cdot\frac{\ln x}{x^2}\,dx = 2\pi\int_1^e \frac{\ln x}{x}\,dx.$$ ¡La $x$ del radio simplifica el integrando!`, r`$$V = 2\pi\int_1^e x\cdot\frac{\ln x}{x^2}\,dx = 2\pi\int_1^e \frac{\ln x}{x}\,dx.$$ La $x$ del radi simplifica l’integrand!`),
      tx(r`**Cambio** $u = \ln x$, $du = \frac{dx}{x}$; límites $x = 1 \to u = 0$, $x = e \to u = 1$: $$\int_1^e \frac{\ln x}{x}\,dx = \int_0^1 u\,du = \left[\frac{u^2}{2}\right]_0^1 = \frac12.$$`,
        r`**Canvi** $u = \ln x$, $du = \frac{dx}{x}$; límits $x = 1 \to u = 0$, $x = e \to u = 1$: $$\int_1^e \frac{\ln x}{x}\,dx = \int_0^1 u\,du = \left[\frac{u^2}{2}\right]_0^1 = \frac12.$$`),
      tx(r`$$\boxed{V = 2\pi\cdot\frac12 = \pi \approx 3{,}14}$$`, r`$$\boxed{V = 2\pi\cdot\frac12 = \pi \approx 3{,}14}$$`),
    ],
  }],
};

// ---------- 9 ----------
export const ex9: Exercise = {
  n: 9, block: 3,
  title: tx(r`Volumen al girar $e^x$ en $\left[0, \frac12\right]$ alrededor del eje X`, r`Volum en girar $e^x$ a $\left[0, \frac12\right]$ al voltant de l’eix X`),
  intro: tx(r`Calculad el volumen del cuerpo de revolución obtenido al girar alrededor del eje $X$ la región limitada por la gráfica de $f(x) = e^x$ y el eje $X$ entre $x = 0$ y $x = \dfrac{1}{2}$.`,
    r`Calculeu el volum del cos de revolució obtingut en girar al voltant de l’eix $X$ la regió limitada per la gràfica de $f(x) = e^x$ i l’eix $X$ entre $x = 0$ i $x = \dfrac{1}{2}$.`),
  gens: ['volume'],
  parts: [{
    id: '', statement: tx('', ''),
    widget: <SolidWidget axis="x" f={Math.exp} a={0} b={0.5} xr={[-0.6, 1.1]} yr={[-2.2, 2.2]} fLabel="y = eˣ" />,
    fields: [volField((PI * (E - 1)) / 2, r`\frac{\pi(e - 1)}{2}`)],
    steps: [
      discFormula,
      tx(r`Radio del disco en $x$: $e^x$. $$V = \pi\int_0^{1/2} \left(e^x\right)^2 dx = \pi\int_0^{1/2} e^{2x}\,dx.$$ (Ojo: $(e^x)^2 = e^{2x}$, no $e^{x^2}$.)`, r`Radi del disc a $x$: $e^x$. $$V = \pi\int_0^{1/2} \left(e^x\right)^2 dx = \pi\int_0^{1/2} e^{2x}\,dx.$$ (Compte: $(e^x)^2 = e^{2x}$, no $e^{x^2}$.)`),
      tx(r`$$V = \pi\left[\frac{e^{2x}}{2}\right]_0^{1/2} = \pi\left(\frac{e^{1}}{2} - \frac{e^0}{2}\right) = \boxed{\frac{\pi(e - 1)}{2} \approx 2{,}699}$$`, r`$$V = \pi\left[\frac{e^{2x}}{2}\right]_0^{1/2} = \pi\left(\frac{e^{1}}{2} - \frac{e^0}{2}\right) = \boxed{\frac{\pi(e - 1)}{2} \approx 2{,}699}$$`),
    ],
  }],
};

// ---------- 10 ----------
export const ex10: Exercise = {
  n: 10, block: 3,
  title: tx(r`Volúmenes engendrados por $y = \cos x$ en $\left[0, \frac\pi2\right]$`, r`Volums engendrats per $y = \cos x$ a $\left[0, \frac\pi2\right]$`),
  intro: tx(r`Calculad el volumen engendrado por la onda $y = \cos x$ entre $0$ y $\dfrac{\pi}{2}$ al girar alrededor del eje de abscisas. Calculad, también, el volumen del cuerpo engendrado al girar alrededor del eje de ordenadas.`,
    r`Calculeu el volum engendrat per l’ona $y = \cos x$ entre $0$ i $\dfrac{\pi}{2}$ en girar al voltant de l’eix d’abscisses. Calculeu, també, el volum del cos engendrat en girar al voltant de l’eix d’ordenades.`),
  gens: ['volume'],
  parts: [
    {
      id: 'a', statement: tx('Alrededor del eje de abscisas (eje $X$).', 'Al voltant de l’eix d’abscisses (eix $X$).'),
      widget: <SolidWidget axis="x" f={Math.cos} a={0} b={PI / 2} xr={[-0.6, 2.4]} yr={[-1.4, 1.4]} fLabel="y = cos x" />,
      fields: [volField(PI * PI / 4, r`\frac{\pi^2}{4}`)],
      steps: [
        tx(r`Entendemos que gira la región entre el arco $y = \cos x$, $x \in \left[0, \frac\pi2\right]$, y los ejes (en ese intervalo $\cos x \ge 0$).`, r`Entenem que gira la regió entre l’arc $y = \cos x$, $x \in \left[0, \frac\pi2\right]$, i els eixos (en aquest interval $\cos x \ge 0$).`),
        discFormula,
        tx(r`$$V_X = \pi\int_0^{\pi/2} \cos^2 x\,dx.$$ Potencia **par**: usamos el ángulo doble $\cos^2 x = \dfrac{1 + \cos 2x}{2}$.`, r`$$V_X = \pi\int_0^{\pi/2} \cos^2 x\,dx.$$ Potència **parella**: fem servir l’angle doble $\cos^2 x = \dfrac{1 + \cos 2x}{2}$.`),
        tx(r`$$V_X = \pi\int_0^{\pi/2} \frac{1 + \cos 2x}{2}\,dx = \pi\left[\frac{x}{2} + \frac{\sin 2x}{4}\right]_0^{\pi/2} = \pi\left(\frac{\pi}{4} + 0\right) = \boxed{\frac{\pi^2}{4} \approx 2{,}467}$$`, r`$$V_X = \pi\int_0^{\pi/2} \frac{1 + \cos 2x}{2}\,dx = \pi\left[\frac{x}{2} + \frac{\sin 2x}{4}\right]_0^{\pi/2} = \pi\left(\frac{\pi}{4} + 0\right) = \boxed{\frac{\pi^2}{4} \approx 2{,}467}$$`),
      ],
    },
    {
      id: 'b', statement: tx('Alrededor del eje de ordenadas (eje $Y$).', 'Al voltant de l’eix d’ordenades (eix $Y$).'),
      widget: <SolidWidget axis="y" f={Math.cos} a={0} b={PI / 2} xr={[-2.4, 2.4]} yr={[-0.5, 1.4]} fLabel="y = cos x" />,
      fields: [volField(PI * PI - 2 * PI, r`\pi^2 - 2\pi`)],
      steps: [
        shellFormula,
        tx(r`$$V_Y = 2\pi\int_0^{\pi/2} x\cos x\,dx.$$ **Por partes:** $u = x$, $du = dx$; $dv = \cos x\,dx$, $v = \sin x$: $$\int x\cos x\,dx = x\sin x - \int \sin x\,dx = x\sin x + \cos x + C.$$`,
          r`$$V_Y = 2\pi\int_0^{\pi/2} x\cos x\,dx.$$ **Per parts:** $u = x$, $du = dx$; $dv = \cos x\,dx$, $v = \sin x$: $$\int x\cos x\,dx = x\sin x - \int \sin x\,dx = x\sin x + \cos x + C.$$`),
        tx(r`$$\int_0^{\pi/2} x\cos x\,dx = \Big[x\sin x + \cos x\Big]_0^{\pi/2} = \left(\frac{\pi}{2} + 0\right) - (0 + 1) = \frac{\pi}{2} - 1.$$ $$\boxed{V_Y = 2\pi\left(\frac\pi2 - 1\right) = \pi^2 - 2\pi \approx 3{,}586}$$`,
          r`$$\int_0^{\pi/2} x\cos x\,dx = \Big[x\sin x + \cos x\Big]_0^{\pi/2} = \left(\frac{\pi}{2} + 0\right) - (0 + 1) = \frac{\pi}{2} - 1.$$ $$\boxed{V_Y = 2\pi\left(\frac\pi2 - 1\right) = \pi^2 - 2\pi \approx 3{,}586}$$`),
        tx(r`**Comprobación con discos horizontales:** girando alrededor de $Y$, a la altura $y$ el radio es $x = \arccos y$, y $\pi\int_0^1 (\arccos y)^2\,dy = \pi(\pi - 2)$ — el mismo resultado ✓ (pero esta integral es más difícil: por eso las capas cilíndricas).`,
          r`**Comprovació amb discos horitzontals:** girant al voltant de $Y$, a l’altura $y$ el radi és $x = \arccos y$, i $\pi\int_0^1 (\arccos y)^2\,dy = \pi(\pi - 2)$ — el mateix resultat ✓ (però aquesta integral és més difícil: per això les capes cilíndriques).`),
      ],
    },
  ],
};

// ---------- 13 ----------
const top13 = Math.exp, bot13 = (x: number) => x * Math.exp(x);
export const ex13: Exercise = {
  n: 13, block: 3,
  title: tx(r`Región entre $x = 0$, $y = xe^x$, $y = e^x$: área y volumen`, r`Regió entre $x = 0$, $y = xe^x$, $y = e^x$: àrea i volum`),
  intro: tx(r`Considerad la región del plano determinada por $x = 0$, $y = xe^x$ e $y = e^x$. Dibujad un esbozo.`, r`Considereu la regió del pla determinada per $x = 0$, $y = xe^x$ i $y = e^x$. Dibuixeu-ne un esbós.`),
  gens: ['volume', 'defInt'],
  widget: <AreaPlot xr={[-1.5, 2]} yr={[-1, 4]} fns={[{ f: top13, label: 'y = eˣ' }, { f: bot13, label: 'y = x eˣ' }]} regions={[{ top: top13, bot: bot13, a: 0, b: 1 }]} points={[{ x: 0, y: 1, label: '(0,1)' }, { x: 1, y: E, label: '(1,e)' }, { x: 0, y: 0 }]} />,
  parts: [
    {
      id: 'a', statement: tx('Calculad el área de esta región.', 'Calculeu l’àrea d’aquesta regió.'),
      fields: [{ kind: 'number', label: tx('Área (valor exacto):', 'Àrea (valor exacte):'), prefixTex: 'A =', want: E - 2, wantTex: 'e - 2' }],
      steps: [
        tx(r`**Esbozo:** $xe^x = e^x \iff e^x(x - 1) = 0 \iff x = 1$ ($e^x \neq 0$), punto $(1, e)$. Con $x = 0$: $e^0 = 1$ y $0\cdot e^0 = 0$. La región está entre $x = 0$ y $x = 1$, con $e^x$ por **encima** ($e^x - xe^x = (1 - x)e^x \ge 0$ si $x \le 1$). (A la izquierda de $x = 0$ las curvas no vuelven a cortarse: no hay región acotada.)`,
          r`**Esbós:** $xe^x = e^x \iff e^x(x - 1) = 0 \iff x = 1$ ($e^x \neq 0$), punt $(1, e)$. Amb $x = 0$: $e^0 = 1$ i $0\cdot e^0 = 0$. La regió és entre $x = 0$ i $x = 1$, amb $e^x$ per **sobre** ($e^x - xe^x = (1 - x)e^x \ge 0$ si $x \le 1$). (A l’esquerra de $x = 0$ les corbes no es tornen a tallar: no hi ha regió fitada.)`),
        tx(r`$$A = \int_0^1 \left(e^x - xe^x\right)dx = \int_0^1 (1 - x)e^x\,dx.$$ **Por partes:** $u = 1 - x$, $du = -dx$; $dv = e^x dx$, $v = e^x$: $$\int (1 - x)e^x\,dx = (1 - x)e^x + \int e^x\,dx = (2 - x)e^x + C.$$`,
          r`$$A = \int_0^1 \left(e^x - xe^x\right)dx = \int_0^1 (1 - x)e^x\,dx.$$ **Per parts:** $u = 1 - x$, $du = -dx$; $dv = e^x dx$, $v = e^x$: $$\int (1 - x)e^x\,dx = (1 - x)e^x + \int e^x\,dx = (2 - x)e^x + C.$$`),
        tx(r`$$A = \Big[(2 - x)e^x\Big]_0^1 = e - 2 \;\Rightarrow\; \boxed{A = e - 2 \approx 0{,}718}$$`, r`$$A = \Big[(2 - x)e^x\Big]_0^1 = e - 2 \;\Rightarrow\; \boxed{A = e - 2 \approx 0{,}718}$$`),
      ],
    },
    {
      id: 'b', statement: tx('Calculad el volumen del cuerpo de revolución obtenido al girar esta región alrededor del eje de abscisas (el eje de las $x$).', 'Calculeu el volum del cos de revolució obtingut en girar aquesta regió al voltant de l’eix d’abscisses (l’eix de les $x$).'),
      widget: <SolidWidget axis="x" f={top13} g={bot13} a={0} b={1} xr={[-0.8, 1.8]} yr={[-3.2, 3.2]} fLabel="y = eˣ" gLabel="y = x eˣ" />,
      fields: [volField((PI * (E * E - 1)) / 4, r`\frac{\pi(e^2 - 1)}{4}`, tx('Volumen (valor exacto):', 'Volum (valor exacte):'))],
      steps: [
        discFormula,
        tx(r`En $[0, 1]$: $0 \le xe^x \le e^x$, así que cada corte es una **arandela** de radio exterior $e^x$ e interior $xe^x$: $$V = \pi\int_0^1 \left(e^{2x} - x^2e^{2x}\right)dx = \pi\int_0^1 (1 - x^2)\,e^{2x}\,dx.$$ ⚠️ No es $\pi\int (e^x - xe^x)^2dx$: se restan los cuadrados, no se eleva la resta.`,
          r`A $[0, 1]$: $0 \le xe^x \le e^x$, així que cada tall és una **volandera** de radi exterior $e^x$ i interior $xe^x$: $$V = \pi\int_0^1 \left(e^{2x} - x^2e^{2x}\right)dx = \pi\int_0^1 (1 - x^2)\,e^{2x}\,dx.$$ ⚠️ No és $\pi\int (e^x - xe^x)^2dx$: es resten els quadrats, no s’eleva la resta.`),
        tx(r`**Por partes dos veces** (o el método del polinomio por exponencial). Buscamos una primitiva de la forma $(Ax^2 + Bx + C)e^{2x}$: derivando, $\left(2Ax^2 + (2A + 2B)x + (B + 2C)\right)e^{2x}$, que debe ser $(1 - x^2)e^{2x}$: $$2A = -1,\quad 2A + 2B = 0,\quad B + 2C = 1 \;\Rightarrow\; A = -\tfrac12,\ B = \tfrac12,\ C = \tfrac14.$$`,
          r`**Per parts dues vegades** (o el mètode del polinomi per exponencial). Busquem una primitiva de la forma $(Ax^2 + Bx + C)e^{2x}$: derivant, $\left(2Ax^2 + (2A + 2B)x + (B + 2C)\right)e^{2x}$, que ha de ser $(1 - x^2)e^{2x}$: $$2A = -1,\quad 2A + 2B = 0,\quad B + 2C = 1 \;\Rightarrow\; A = -\tfrac12,\ B = \tfrac12,\ C = \tfrac14.$$`),
        tx(r`$$\int (1 - x^2)e^{2x}\,dx = \left(-\frac{x^2}{2} + \frac{x}{2} + \frac14\right)e^{2x} + C.$$ $$V = \pi\left[\left(-\frac{x^2}{2} + \frac{x}{2} + \frac14\right)e^{2x}\right]_0^1 = \pi\left(\frac{e^2}{4} - \frac14\right) = \boxed{\frac{\pi(e^2 - 1)}{4} \approx 5{,}018}$$`,
          r`$$\int (1 - x^2)e^{2x}\,dx = \left(-\frac{x^2}{2} + \frac{x}{2} + \frac14\right)e^{2x} + C.$$ $$V = \pi\left[\left(-\frac{x^2}{2} + \frac{x}{2} + \frac14\right)e^{2x}\right]_0^1 = \pi\left(\frac{e^2}{4} - \frac14\right) = \boxed{\frac{\pi(e^2 - 1)}{4} \approx 5{,}018}$$`),
      ],
    },
  ],
};

export const BLOCK3 = [ex8, ex9, ex10, ex13];
