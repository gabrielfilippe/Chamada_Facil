import { cores } from './cores';
import { espacamentos, raiosBorda, sombraCard } from './espacamentos';
import { pesosFonte, tamanhosFonte } from './tipografia';

// Ponto único de importação do tema: as telas fazem `import { tema } from '../theme'`.
export const tema = {
  cores,
  espacamentos,
  raiosBorda,
  sombraCard,
  tamanhosFonte,
  pesosFonte,
} as const;

export { cores, espacamentos, raiosBorda, sombraCard, tamanhosFonte, pesosFonte };
