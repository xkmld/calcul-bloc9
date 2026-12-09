import { useEffect, useState } from 'react';
import { MathInput, type InputMode } from './MathInput';
import { Md, Tex } from './Tex';
import { useT, tx, type Tx } from '../i18n/lang';
import { compareSets, normalizeSet, parseIntervals, setsEqual, setTex, type Interval } from './parse/intervals';

/** Interior del conjunto: todos los intervalos abiertos (para comparar sin mirar corchetes) */
const openAll = (s: Interval[]) => normalizeSet(normalizeSet(s).map((i) => ({ ...i, lc: false, rc: false })));
import { checkExpr, compile, evalReal, relClose, samplePoints, stripLhs } from './parse/expr';
import { compareNumberSets, parseNumberList, parsePoint } from './parse/numbers';
import { parseNumber } from './parse/expr';
import { parseLimit } from './parse/limit';
import { numLabel } from './format';

export type Field =
  /** loose: no distingue abierto/cerrado en los extremos (intervalos de monotonía / curvatura) */
  | { kind: 'interval'; label?: Tx; want: Interval[]; loose?: boolean }
  /** upToConst: primitiva, se acepta cualquier F + C (y se ignora un «+ C» escrito) */
  | { kind: 'expr'; label?: Tx; want: (x: number) => number; domain: { a: number; b: number }[]; prefixTex?: string; wantTex: string; upToConst?: boolean }
  /** relTol: tolerancia PURAMENTE relativa (|v − want| ≤ relTol·|want|), para aproximaciones y valores pequeños */
  | { kind: 'number'; label?: Tx; want: number; tol?: number; relTol?: number; wantTex: string; prefixTex?: string }
  | { kind: 'list'; label?: Tx; want: number[]; tol?: number; wantTex: string }
  | { kind: 'point'; label?: Tx; want: [number, number] | null; wantTex: string }
  | { kind: 'choice'; label?: Tx; options: Tx[]; want: number }
  /** Límite: número, ±∞ (Infinity) o null = «no existe» */
  | { kind: 'limit'; label?: Tx; want: number | null; wantTex: string; prefixTex?: string };

type Fb = { ok: boolean; msg?: Tx };

const fmt = (x: number) => numLabel(x);

const relErr = (v: number, want: number) => (want === 0 ? Math.abs(v) : Math.abs(v - want) / Math.abs(want));

/** Respuesta muy cercana pero fuera de tolerancia: casi seguro un redondeo prematuro (de llista6) */
function nearMiss(v: number, want: number): Tx | undefined {
  if (!isFinite(v) || want === 0) return undefined;
  if (relErr(v, want) <= 0.02) return tx('Muy cerca: revisa el **redondeo** (da el valor exacto, p. ej. «3/640» o «pi^2/4», no un decimal).', 'Molt a prop: revisa l’**arrodoniment** (dona el valor exacte, p. ex. «3/640» o «pi^2/4», no un decimal).');
  if (relErr(-v, want) <= 1e-6) return tx('Revisa el **signo**.', 'Revisa el **signe**.');
  return undefined;
}

export function checkField(f: Field, v: string): Fb {
  if (f.kind !== 'choice' && v.trim() === '') return { ok: false, msg: tx('Falta escribir la respuesta.', 'Falta escriure la resposta.') };
  if (f.kind === 'choice' && v === '') return { ok: false, msg: tx('Elige una opción.', 'Tria una opció.') };
  const PARSE = tx('No entiendo la respuesta: revisa la sintaxis (mira la vista previa).', 'No entenc la resposta: revisa la sintaxi (mira la vista prèvia).');
  switch (f.kind) {
    case 'interval': {
      const r = parseIntervals(v);
      if (!r.ok) return { ok: false, msg: PARSE };
      const c = compareSets(r.set, f.want);
      if (c.kind === 'ok') return { ok: true };
      // solo difiere en extremos de los tramos (no en agujeros como una asíntota)
      if (c.kind === 'brackets' && f.loose && setsEqual(openAll(r.set), openAll(f.want))) return { ok: true };
      if (c.kind === 'brackets') return { ok: false, msg: tx(`Casi: revisa si el extremo $x=${fmt(c.at)}$ va incluido (corchete) o no (paréntesis).`, `Gairebé: revisa si l'extrem $x=${fmt(c.at)}$ hi va inclòs (claudàtor) o no (parèntesi).`) };
      if (c.kind === 'extra') return { ok: false, msg: tx(`Tu conjunto contiene $x=${fmt(c.x)}$, que no debería estar.`, `El teu conjunt conté $x=${fmt(c.x)}$, que no hi hauria de ser.`) };
      return { ok: false, msg: tx(`Te falta algún tramo: por ejemplo $x=${fmt(c.x)}$ debería estar.`, `Et falta algun tram: per exemple $x=${fmt(c.x)}$ hi hauria de ser.`) };
    }
    case 'expr': {
      const pts = samplePoints(f.domain);
      let want = f.want;
      if (f.upToConst) {
        v = v.replace(/\s*\+\s*(C|K|cte|const)\s*$/i, '');
        // ajusta la constante en un punto de referencia en el que ambas estén definidas
        const c = compile(stripLhs(v));
        const x0 = c ? pts.find((x) => isFinite(f.want(x)) && isFinite(evalReal(c, { x }))) : undefined;
        if (c && x0 !== undefined) { const k = evalReal(c, { x: x0 }) - f.want(x0); want = (x) => f.want(x) + k; }
      }
      const r = checkExpr(v, want, pts);
      if (r.ok) return { ok: true };
      if (r.reason === 'parse') return { ok: false, msg: PARSE };
      return { ok: false, msg: tx(`Para $x=${fmt(r.x)}$ tu expresión vale $${isFinite(r.got) ? fmt(r.got) : '\\text{(no definida)}'}$, pero debería valer $${fmt(r.want)}$.`, `Per a $x=${fmt(r.x)}$ la teva expressió val $${isFinite(r.got) ? fmt(r.got) : '\\text{(no definida)}'}$, però hauria de valer $${fmt(r.want)}$.`) };
    }
    case 'number': {
      // admite coma decimal: «0,0998» (en una respuesta numérica la coma no separa nada)
      const n = parseNumber(v.replace(/^\s*[a-zA-Z]\s*=\s*/, '').replace(/(\d),(\d)/g, '$1.$2'));
      if (n === null) return { ok: false, msg: PARSE };
      if (f.relTol !== undefined ? relErr(n, f.want) <= f.relTol : relClose(n, f.want, f.tol ?? 1e-7) && relErr(n, f.want) <= 1e-6) return { ok: true };
      return { ok: false, msg: nearMiss(n, f.want) };
    }
    case 'list': {
      const l = parseNumberList(v);
      if (l === null) return { ok: false, msg: PARSE };
      const c = compareNumberSets(l, f.want, f.tol);
      if (c.kind === 'ok') return { ok: true };
      if (c.kind === 'dup') return { ok: false, msg: tx('Has repetido una solución.', 'Has repetit una solució.') };
      if (c.kind === 'extra') return { ok: false, msg: tx(`$${fmt(c.v)}$ no es solución (¿has comprobado el dominio?).`, `$${fmt(c.v)}$ no és solució (has comprovat el domini?).`) };
      return { ok: false, msg: tx(`Te ${c.count === 1 ? 'falta 1 solución' : `faltan ${c.count} soluciones`}.`, `Et ${c.count === 1 ? 'falta 1 solució' : `falten ${c.count} solucions`}.`) };
    }
    case 'point': {
      const p = parsePoint(v);
      if (p === null) return { ok: false, msg: PARSE };
      if (p === 'none' || f.want === null) return { ok: p === 'none' && f.want === null };
      return { ok: relClose(p[0], f.want[0]) && relClose(p[1], f.want[1]) };
    }
    case 'choice':
      return { ok: Number(v) === f.want };
    case 'limit': {
      const l = parseLimit(v);
      if (l === null) return { ok: false, msg: PARSE };
      const w = f.want;
      if (w === null) {
        if (l === 'dne') return { ok: true };
        return { ok: false, msg: tx('¿Coinciden los dos límites laterales?', 'Coincideixen els dos límits laterals?') };
      }
      if (l === 'dne') return { ok: false, msg: tx('El límite sí existe (puede ser $\\pm\\infty$).', 'El límit sí que existeix (pot ser $\\pm\\infty$).') };
      if (!isFinite(w)) {
        if (l === w) return { ok: true };
        if (l === -w) return { ok: false, msg: tx('Revisa el **signo** del infinito.', 'Revisa el **signe** de l’infinit.') };
        return { ok: false, msg: tx('El límite es infinito.', 'El límit és infinit.') };
      }
      if (!isFinite(l)) return { ok: false, msg: tx('El límite es un número finito.', 'El límit és un nombre finit.') };
      const ok = w === 0 ? Math.abs(l) < 1e-12 : Math.abs(l - w) <= 1e-7 * Math.abs(w);
      return { ok };
    }
  }
}

const modeOf = (f: Field): InputMode => (f.kind === 'choice' ? 'number' : f.kind);

export function wantTexOf(f: Field, tr: (x: Tx) => string): string {
  if (f.kind === 'interval') return setTex(f.want);
  if (f.kind === 'choice') return `\\text{${tr(f.options[f.want])}}`;
  return f.wantTex;
}

/** Caja de respuesta autocorregida con uno o varios campos */
export function AnswerBox({ fields, onResult, resetKey, showAnswerButton = true }: {
  fields: Field[]; onResult?: (ok: boolean) => void; resetKey?: unknown; showAnswerButton?: boolean;
}) {
  const { t, tr, lang } = useT();
  const [vals, setVals] = useState<string[]>(() => fields.map(() => ''));
  const [fbs, setFbs] = useState<(Fb | null)[]>(() => fields.map(() => null));
  const [reveal, setReveal] = useState(false);
  useEffect(() => { setVals(fields.map(() => '')); setFbs(fields.map(() => null)); setReveal(false); }, [resetKey]); // eslint-disable-line

  const check = () => {
    const r = fields.map((f, i) => checkField(f, vals[i]));
    setFbs(r);
    onResult?.(r.every((x) => x.ok));
  };
  const allOk = fbs.every((f) => f?.ok);
  return (
    <div className={'answerbox' + (fbs[0] ? (allOk ? ' ok' : ' ko') : '')}>
      {fields.map((f, i) => (
        <div className="field" key={i}>
          {f.label && <div className="field-label"><Md t={f.label} /></div>}
          {f.kind === 'choice' ? (
            <div className="choices">
              {f.options.map((o, k) => (
                <button key={k} type="button" className={'btn choice' + (vals[i] === String(k) ? ' sel' : '')}
                  onClick={() => setVals(vals.map((x, j) => (j === i ? String(k) : x)))}>
                  <Md t={o} />
                </button>
              ))}
            </div>
          ) : (
            <MathInput mode={modeOf(f)} value={vals[i]} prefixTex={'prefixTex' in f ? f.prefixTex : undefined}
              onChange={(v) => setVals(vals.map((x, j) => (j === i ? v : x)))} onEnter={check} />
          )}
          {fbs[i] && (
            <div className={'fb ' + (fbs[i]!.ok ? 'good' : 'bad')}>
              {fbs[i]!.ok ? '✓ ' + t('correct') : '✗ ' + t('incorrect')}
              {fbs[i]!.msg && <span className="fb-msg"> — <Md t={fbs[i]!.msg!} /></span>}
            </div>
          )}
          {reveal && <div className="reveal small">→ <Tex tex={wantTexOf(f, tr)} /></div>}
        </div>
      ))}
      <div className="row gap">
        <button className="btn primary" onClick={check}>{t('check')}</button>
        {showAnswerButton && (
          <button className="btn ghost" onClick={() => setReveal(!reveal)}>
            {reveal ? (lang === 'es' ? 'Ocultar respuesta' : 'Amaga la resposta') : (lang === 'es' ? 'Ver respuesta' : 'Mostra la resposta')}
          </button>
        )}
      </div>
    </div>
  );
}
