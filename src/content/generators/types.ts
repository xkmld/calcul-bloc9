import type { ReactNode } from 'react';
import type { Tx } from '../../i18n/lang';
import type { Field } from '../../core/AnswerBox';
import type { Step } from '../../core/StepReveal';
import type { Rng } from '../../core/random';

export type Level = 1 | 2 | 3;
/**
 * meta: solo para los tests (verificación independiente con mathjs + integración numérica).
 * - integral: value = scale · ∫_a^b expr dx  (expr en x; «abs(...)» para áreas)
 * - ftc: F(x) = ∫_{lo(x)}^{hi(x)} h(t) dt, y el campo expr es F'
 */
export type Meta =
  | { kind: 'integral'; expr: string; a: number; b: number; scale?: number }
  | { kind: 'ftc'; h: string; lo: string; hi: string };
export type Problem = { statement: Tx; fields: Field[]; steps: Step[]; widget?: ReactNode; meta?: Meta };
export type Generator = { id: string; block: number; ex: number[]; title: Tx; desc: Tx; gen: (rng: Rng, level: Level) => Problem };
