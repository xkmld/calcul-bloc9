import { BLOCK1 } from './block1';
import { BLOCK2 } from './block2';
import { BLOCK3 } from './block3';

/** En el orden del enunciado (1–13); los temas (BLOCKS) los agrupan en la portada */
export const EXERCISES = [...BLOCK1, ...BLOCK2, ...BLOCK3].sort((a, b) => a.n - b.n);
