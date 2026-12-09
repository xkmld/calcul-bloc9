import { ftcDerivGen } from './ftcDeriv';
import { ftcCritGen } from './ftcCrit';
import { areaCurvesGen } from './areaCurves';
import { defIntGen } from './defInt';
import { volumeGen } from './volume';
import type { Generator } from './types';

export const GENERATORS: Generator[] = [ftcDerivGen, ftcCritGen, areaCurvesGen, defIntGen, volumeGen];
export const genById = (id: string) => GENERATORS.find((g) => g.id === id);
