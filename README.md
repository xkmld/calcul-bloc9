# Bloc 9 · Integral definida (Bloque 9) — web interactiva

Web 100 % frontend (Vite + React + TypeScript) con:

- **Exercicis / Ejercicios**: los 13 ejercicios del Bloque 9 tal cual, agrupados en tres temas
  (teorema fundamental del cálculo · integral definida y áreas · volúmenes de revolución), resueltos paso a
  paso (botón «Pas següent»). Widgets: función integral $F(x)=\int_a^{u(x)} h$ con deslizador (área acumulada
  con signo + gráfica de $F$), regiones entre curvas sombreadas, tablas de signos y esbozo del sólido de
  revolución (discos, arandelas, capas). Cada apartado tiene una caja «Intenta-ho tu» que corrige la
  respuesta (las primitivas se aceptan salvo constante, con o sin «+ C»).
- **Generador**: 5 tipos de ejercicio con casos infinitos en 3 niveles (derivar una función integral,
  extremos de una función integral, área entre dos curvas, integral definida por cambio/partes, volumen de
  revolución). Cada caso tiene semilla (`#/gen/volume?seed=1234&level=2`) para poder repetirlo o compartirlo.
- **Pràctica / Práctica**: examen aleatorio con nota final.
- Idiomas **català / castellano** (botón CA/ES), tema claro/oscuro, **modo presentación** (tecla `P`).

## Uso

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # tests de los correctores y de todos los generadores
npm run build    # genera dist/ (estático, se puede subir a GitHub Pages / Netlify tal cual)
```

## Cómo escribir respuestas

| Tipo | Ejemplos válidos |
|---|---|
| Intervalos | `(-inf,-2] U [2/3, inf)` · `R` · `∅` · `]2,5[` · `{3}` |
| Expresiones | `3x+9` · `sqrt(3x^2+3)` · `|3x-2|` · `y = -9/2 x - 21/2` |
| Primitivas | `x sin(2x)/2 + cos(2x)/4 + C` (cualquier constante) |
| Números | `32/3` · `pi^2 - 2pi` · `pi(e-1)/2` · `2-sqrt(3)` · `31pi/36` · `ln 2` · `log(2+sqrt(3), 4)` · `log_5(7)` |
| Listas | `pi/6, 5pi/6, 3pi/2` · `x = 1, x = -2` · `∅` |
| Puntos | `(1, -2)` |
| Polinomios | `1 - x^2/2 + x^4/4!` · `1 - pi^2 x^2/4` · `1 + (x-1)/3 - (x-1)^2/9` |
| Aproximaciones | `0,0998` · `1.34984` · `0.1 - 0.1^3/6` (vale cualquier valor a menos de $10^{-k}$ del exacto) |

La corrección no compara texto: compara **conjuntos** (intervalos) y **valores numéricos**
(las expresiones se evalúan en muchos puntos), así que cualquier forma equivalente es correcta.

## Estructura (plantilla para los siguientes bloques)

```
src/
  core/          ← reutilizable: Tex, Plot, NumberLine, SignTable, UnitCircle, StepReveal,
                   MathInput, AnswerBox, parsers (parse/), fracciones, RNG con semilla
  i18n/          ← idioma (CA/ES) y textos de la interfaz
  content/
    exercises/   ← enunciados + soluciones de este bloque (agrupadas por temas)
    generators/  ← generadores de casos de este bloque
  pages/         ← Inicio, Ejercicio, Generador, Práctica
```

Para otro bloque: copiar la carpeta, cambiar `content/` y los títulos de `i18n/ui.ts`.
El progreso se guarda en `localStorage` con una clave propia del bloque (`core/progress.ts`).
