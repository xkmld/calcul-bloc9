import type { ReactNode } from 'react';
import type { Tx } from '../i18n/lang';
import type { Field } from '../core/AnswerBox';
import type { Step } from '../core/StepReveal';

export type Part = {
  id: string;          // 'a', 'b', ...
  statement: Tx;       // enunciado del apartado
  fields?: Field[];    // respuesta autocorregible (si no hay, es una demostración)
  steps: Step[];       // solución paso a paso
  widget?: ReactNode;  // visual siempre visible
};

export type Exercise = {
  n: number;
  block: number;
  title: Tx;           // título corto para el menú
  intro: Tx;           // enunciado general
  parts: Part[];
  gens: string[];      // ids de generadores relacionados
  widget?: ReactNode;
};

/** theory: recordatorio de fórmulas (se muestra en la portada y arriba de cada ejercicio del bloque) */
export type Block = { id: number; title: Tx; desc: Tx; theory: Tx };

export const BLOCKS: Block[] = [
  { id: 1, title: { es: 'Teorema fundamental del cálculo', ca: 'Teorema fonamental del càlcul' }, desc: { es: 'Funciones definidas por una integral: $F(x) = \\int_a^{x} f(t)\\,dt \\Rightarrow F\'(x) = f(x)$ (y con la regla de la cadena si el límite es $u(x)$). Puntos críticos, crecimiento y curvatura.', ca: 'Funcions definides per una integral: $F(x) = \\int_a^{x} f(t)\\,dt \\Rightarrow F\'(x) = f(x)$ (i amb la regla de la cadena si el límit és $u(x)$). Punts crítics, creixement i curvatura.' },
    theory: {
    es: '**TFC:** si $f$ es continua, $\\displaystyle\\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x)$. **Con la cadena:** $\\displaystyle\\frac{d}{dx}\\int_{v(x)}^{u(x)} f(t)\\,dt = f(u(x))\\,u\'(x) - f(v(x))\\,v\'(x)$.\n\n**Extremos:** puntos críticos $F\'(x) = 0$; $F\'$ pasa de $+$ a $-$ → máximo, de $-$ a $+$ → mínimo, sin cambio → ninguno. **Curvatura:** $F\'\' > 0$ convexa $\\cup$, $F\'\' < 0$ cóncava $\\cap$; cambio de signo → inflexión.\n\n**Bolzano / valores intermedios:** $G$ continua en $[a,b]$ toma todos los valores entre $G(a)$ y $G(b)$.',
    ca: '**TFC:** si $f$ és contínua, $\\displaystyle\\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x)$. **Amb la cadena:** $\\displaystyle\\frac{d}{dx}\\int_{v(x)}^{u(x)} f(t)\\,dt = f(u(x))\\,u\'(x) - f(v(x))\\,v\'(x)$.\n\n**Extrems:** punts crítics $F\'(x) = 0$; $F\'$ passa de $+$ a $-$ → màxim, de $-$ a $+$ → mínim, sense canvi → cap. **Curvatura:** $F\'\' > 0$ convexa $\\cup$, $F\'\' < 0$ còncava $\\cap$; canvi de signe → inflexió.\n\n**Bolzano / valors intermedis:** $G$ contínua a $[a,b]$ pren tots els valors entre $G(a)$ i $G(b)$.',
  } },
  { id: 2, title: { es: 'Integral definida y áreas', ca: 'Integral definida i àrees' }, desc: { es: 'Regla de Barrow, sustitución y partes. Área entre curvas: $\\int_a^b |f(x) - g(x)|\\,dx$, partiendo por los puntos de corte.', ca: 'Regla de Barrow, substitució i parts. Àrea entre corbes: $\\int_a^b |f(x) - g(x)|\\,dx$, partint pels punts de tall.' },
    theory: {
    es: '**Barrow:** $\\int_a^b f(x)\\,dx = F(b) - F(a)$ con $F\' = f$.\n\n**Cambio de variable:** $\\int_a^b f(g(x))\\,g\'(x)\\,dx = \\int_{g(a)}^{g(b)} f(u)\\,du$ (¡cambian los límites!). **Partes:** $\\int_a^b u\\,dv = [uv]_a^b - \\int_a^b v\\,du$.\n\n**Potencias trigonométricas:** potencia impar → guardar un factor y usar $\\sin^2 + \\cos^2 = 1$; potencias pares → $\\cos^2 x = \\frac{1 + \\cos 2x}{2}$, $\\sin^2 x = \\frac{1 - \\cos 2x}{2}$.\n\n**Área entre curvas:** $A = \\int_a^b |f - g|\\,dx$: cortes → quién va arriba en cada tramo → sumar. Parábola y recta: $A = \\frac{|k|(\\beta - \\alpha)^3}{6}$ si $f - g = k(x - \\alpha)(x - \\beta)$.',
    ca: '**Barrow:** $\\int_a^b f(x)\\,dx = F(b) - F(a)$ amb $F\' = f$.\n\n**Canvi de variable:** $\\int_a^b f(g(x))\\,g\'(x)\\,dx = \\int_{g(a)}^{g(b)} f(u)\\,du$ (canvien els límits!). **Parts:** $\\int_a^b u\\,dv = [uv]_a^b - \\int_a^b v\\,du$.\n\n**Potències trigonomètriques:** potència senar → guardar un factor i fer servir $\\sin^2 + \\cos^2 = 1$; potències parells → $\\cos^2 x = \\frac{1 + \\cos 2x}{2}$, $\\sin^2 x = \\frac{1 - \\cos 2x}{2}$.\n\n**Àrea entre corbes:** $A = \\int_a^b |f - g|\\,dx$: talls → qui va a dalt a cada tram → sumar. Paràbola i recta: $A = \\frac{|k|(\\beta - \\alpha)^3}{6}$ si $f - g = k(x - \\alpha)(x - \\beta)$.',
  } },
  { id: 3, title: { es: 'Volúmenes de revolución', ca: 'Volums de revolució' }, desc: { es: 'Alrededor del eje X (discos): $V = \\pi\\int_a^b f(x)^2\\,dx$. Alrededor del eje Y (capas cilíndricas): $V = 2\\pi\\int_a^b x\\,f(x)\\,dx$.', ca: 'Al voltant de l’eix X (discos): $V = \\pi\\int_a^b f(x)^2\\,dx$. Al voltant de l’eix Y (capes cilíndriques): $V = 2\\pi\\int_a^b x\\,f(x)\\,dx$.' },
    theory: {
    es: '**Eje X, discos:** $V = \\pi\\int_a^b f(x)^2\\,dx$. **Arandelas** ($0 \\le g \\le f$): $V = \\pi\\int_a^b \\left(f^2 - g^2\\right)dx$ (se restan los cuadrados, no se eleva la resta).\n\n**Eje Y, capas cilíndricas** ($0 \\le a$): $V = 2\\pi\\int_a^b x\\,f(x)\\,dx$ (radio $x$, altura $f(x)$). Alternativa: discos horizontales $V = \\pi\\int x(y)^2\\,dy$.',
    ca: '**Eix X, discos:** $V = \\pi\\int_a^b f(x)^2\\,dx$. **Volanderes** ($0 \\le g \\le f$): $V = \\pi\\int_a^b \\left(f^2 - g^2\\right)dx$ (es resten els quadrats, no s’eleva la resta).\n\n**Eix Y, capes cilíndriques** ($0 \\le a$): $V = 2\\pi\\int_a^b x\\,f(x)\\,dx$ (radi $x$, altura $f(x)$). Alternativa: discos horitzontals $V = \\pi\\int x(y)^2\\,dy$.',
  } },
];
