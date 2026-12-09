import { useMemo, useState } from 'react';
import { Plot, type PlotFn, type PlotPoint, type PlotPoly } from '../core/Plot';
import { Tex } from '../core/Tex';
import { useT } from '../i18n/lang';
import { regionPts, sample, simpson } from './calc';

const fmt = (v: number, d = 4) => (Math.abs(v) < 5e-12 ? '0' : v.toFixed(d).replace(/\.?0+$/, ''));

/**
 * Función integral F(x) = ∫_a^{u(x)} h(t) dt. Deslizador para x: a la izquierda el área (con signo)
 * bajo h entre a y u(x); a la derecha la gráfica de F con el punto actual.
 */
export function AccumWidget({ name = 'F', h, hTex, hLabel, a = 0, aTex, u = (x) => x, uTex = 'x', uLabel = 'x', xr, x0, hxr, hyr, Fyr, crit = [] }: {
  name?: string; h: (t: number) => number; hTex: string; hLabel: string; a?: number; aTex?: string; u?: (x: number) => number; uTex?: string; uLabel?: string;
  xr: [number, number]; x0: number; hxr: [number, number]; hyr: [number, number]; Fyr: [number, number]; crit?: number[];
}) {
  const { lang } = useT();
  const es = lang === 'es';
  const [x, setX] = useState(x0);
  const Fx = (s: number) => simpson(h, a, u(s), 240);
  const up = u(x);
  const lo = Math.min(a, up), hi = Math.max(a, up);
  const polys: PlotPoly[] = hi > lo ? [
    { pts: regionPts((t) => Math.max(h(t), 0), () => 0, lo, hi), fill: true, color: up >= a ? 'var(--good)' : 'var(--bad)', opacity: 0.35 },
    { pts: regionPts(() => 0, (t) => Math.min(h(t), 0), lo, hi), fill: true, color: up >= a ? 'var(--bad)' : 'var(--good)', opacity: 0.35 },
  ] : [];
  const val = Fx(x);
  const step = (xr[1] - xr[0]) / 400;
  return (
    <div className="widget">
      <div className="row gap wrap center">
        <Tex tex="x =" />
        <input type="range" min={xr[0]} max={xr[1]} step={step} value={x} onChange={(e) => setX(+e.target.value)} className="slider" />
        <b>{fmt(x, 3)}</b>
        {uTex !== 'x' && <span className="muted"> → <Tex tex={`${uTex} = ${fmt(up, 3)}`} /></span>}
      </div>
      <div className="center">
        <Tex tex={`${name}(${fmt(x, 3)}) = \\int_{${aTex ?? a}}^{${uTex === 'x' ? fmt(x, 3) : fmt(up, 3)}} ${hTex}\\,dt \\approx ${fmt(val)}`} />
      </div>
      <div className="two-plots">
        <Plot xr={hxr} yr={hyr} height={300} polys={polys} vlines={[{ x: up, label: uLabel }]}
          fns={[{ f: h, label: hLabel }]} />
        <Plot xr={xr} yr={Fyr} height={300} fns={[{ f: Fx, label: `y = ${name}(x)`, color: 'var(--c3)' }]}
          points={[{ x, y: val, color: 'var(--c3)' }, ...crit.map((c) => ({ x: c, y: Fx(c), color: 'var(--c5)' }))]} />
      </div>
      <p className="small muted">
        {es
          ? 'Primera gráfica: el integrando y el área con signo acumulada (verde suma, roja resta). Segunda: F(x), el valor de esa área. Donde el integrando es positivo F crece; donde es negativo, decrece.'
          : 'Primera gràfica: l’integrand i l’àrea amb signe acumulada (verd suma, vermell resta). Segona: F(x), el valor d’aquesta àrea. On l’integrand és positiu F creix; on és negatiu, decreix.'}
      </p>
    </div>
  );
}

export type Region = { top: (x: number) => number; bot: (x: number) => number; a: number; b: number; color?: string };

/** Curvas + región(es) sombreada(s) entre ellas */
export function AreaPlot({ fns, regions, xr, yr, points = [], height }: {
  fns: PlotFn[]; regions: Region[]; xr: [number, number]; yr: [number, number]; points?: PlotPoint[]; height?: number;
}) {
  const polys = useMemo(() => regions.map((r, i) => ({
    pts: regionPts(r.top, r.bot, r.a, r.b), fill: true, color: r.color ?? (i % 2 ? 'var(--c5)' : 'var(--c2)'), opacity: 0.3,
  })), [regions]);
  return <Plot xr={xr} yr={yr} fns={fns} polys={polys} points={points} height={height} />;
}

/**
 * Esbozo del sólido de revolución: región sombreada y el sólido (contorno + elipses).
 * axis 'x': y = f(x) (y opcionalmente g ≤ f) en [a, b] girando alrededor del eje X.
 * axis 'y': región bajo f en [a, b] (a ≥ 0) girando alrededor del eje Y.
 */
export function SolidWidget({ f, g, a, b, axis, xr, yr, fLabel, gLabel }: {
  f: (x: number) => number; g?: (x: number) => number; a: number; b: number; axis: 'x' | 'y';
  xr: [number, number]; yr: [number, number]; fLabel: string; gLabel?: string;
}) {
  const { lang } = useT();
  const es = lang === 'es';
  const [show, setShow] = useState(true);
  const polys = useMemo(() => {
    const out: PlotPoly[] = [];
    const bot = g ?? (() => 0);
    out.push({ pts: regionPts(f, bot, a, b), fill: true, color: 'var(--c3)', opacity: 0.45 });
    if (!show) return out;
    const k = 0.16;
    const ell = (cx: number, cy: number, rx: number, ry: number): [number, number][] =>
      Array.from({ length: 73 }, (_, i) => { const t = (2 * Math.PI * i) / 72; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
    const N = 7;
    if (axis === 'x') {
      out.push({ pts: [...sample(f, a, b), ...sample((x) => -f(x), a, b).reverse()], fill: true, color: 'var(--c1)', opacity: 0.12 });
      if (g) out.push({ pts: [...sample(g, a, b), ...sample((x) => -g(x), a, b).reverse()], fill: true, color: 'var(--bg)', opacity: 0.6 });
      out.push({ pts: sample((x) => -f(x), a, b), color: 'var(--c1)', dash: true });
      const span = (yr[1] - yr[0]) / (xr[1] - xr[0]);
      for (let i = 0; i <= N; i++) {
        const x = a + ((b - a) * i) / N;
        const R = Math.abs(f(x));
        out.push({ pts: ell(x, 0, (k * R) / span, R), color: 'var(--c1)', dash: i > 0 && i < N, width: 1.2 });
        if (g) { const r = Math.abs(g(x)); if (r > 1e-6) out.push({ pts: ell(x, 0, (k * r) / span, r), color: 'var(--c5)', dash: true, width: 1 }); }
      }
    } else {
      out.push({ pts: [...sample((x) => f(-x), -b, -a), [-a, 0], [-b, 0]], fill: true, color: 'var(--c1)', opacity: 0.12 });
      out.push({ pts: sample((x) => f(-x), -b, -a), color: 'var(--c1)', dash: true });
      const span = (yr[1] - yr[0]) / (xr[1] - xr[0]);
      out.push({ pts: ell(0, 0, b, k * b * span), color: 'var(--c1)', width: 1.2 });
      if (a > 0) out.push({ pts: ell(0, 0, a, k * a * span), color: 'var(--c1)', width: 1 });
      for (let i = 0; i <= N; i++) {
        const x = a + ((b - a) * i) / N;
        if (x <= 1e-9) continue;
        out.push({ pts: ell(0, f(x), x, k * x * span), color: 'var(--c1)', dash: true, width: 1 });
      }
      out.push({ pts: [[b, 0], [b, f(b)]], color: 'var(--c1)', width: 1.5 }, { pts: [[-b, 0], [-b, f(b)]], color: 'var(--c1)', width: 1.5, dash: true });
      if (a > 0) out.push({ pts: [[a, 0], [a, f(a)]], color: 'var(--c1)', width: 1.5 }, { pts: [[-a, 0], [-a, f(a)]], color: 'var(--c1)', width: 1.5, dash: true });
    }
    return out;
  }, [f, g, a, b, axis, show, xr[0], xr[1], yr[0], yr[1]]);
  const fns: PlotFn[] = [{ f, label: fLabel, domain: axis === 'y' ? [0, xr[1]] : undefined }];
  if (g && gLabel) fns.push({ f: g, label: gLabel, color: 'var(--c5)' });
  return (
    <div className="widget">
      <div className="row gap wrap center">
        <label className="small"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> {es ? 'Mostrar el sólido (esbozo)' : 'Mostra el sòlid (esbós)'}</label>
        <span className="muted small">{axis === 'x' ? (es ? 'giro alrededor del eje X' : 'gir al voltant de l’eix X') : (es ? 'giro alrededor del eje Y' : 'gir al voltant de l’eix Y')}</span>
      </div>
      <Plot xr={xr} yr={yr} fns={fns} polys={polys} vlines={[]} />
      <p className="small muted">
        {es
          ? 'En verde, la región que gira; en azul, el sólido que engendra (las elipses son las secciones circulares vistas en perspectiva).'
          : 'En verd, la regió que gira; en blau, el sòlid que engendra (les el·lipses són les seccions circulars vistes en perspectiva).'}
      </p>
    </div>
  );
}
