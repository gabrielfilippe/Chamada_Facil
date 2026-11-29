// Escala de espaçamento em múltiplos de 4px, para manter o ritmo visual
// consistente entre telas sem precisarmos "chutar" valores em cada estilo.
export const espacamentos = {
  extraPequeno: 4,
  pequeno: 8,
  medio: 12,
  grande: 16,
  extraGrande: 24,
  gigante: 32,
} as const;

// O protótipo usa cantos entre 12px e 16px nos cards; 8px/10px nos botões menores.
export const raiosBorda = {
  botao: 12,
  botaoSecundario: 10,
  card: 16,
  cardCompacto: 12,
  pilula: 20,
} as const;

export const sombraCard = {
  shadowColor: '#000000',
  shadowOpacity: 0.08,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
} as const;
