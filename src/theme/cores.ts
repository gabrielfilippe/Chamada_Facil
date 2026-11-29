// Paleta institucional extraída do protótipo (chamada-facil-mockup.html).
// Centralizamos aqui para que nenhuma tela use código hexadecimal solto:
// se a instituição mudar a identidade visual, alteramos em um único lugar.
export const cores = {
  verdeEscuro: '#1b4332',
  verdeClaro: '#2d6a4f',
  verdeSuave: '#d8f3dc',
  vermelho: '#c0392b',
  vermelhoSuave: '#fde2e0',
  cinzaClaro: '#f1f3f5',
  cinza: '#6c757d',
  textoPrincipal: '#343a40',
  branco: '#ffffff',
  bordaSutil: '#dee2e6',
  sombra: '#000000',
} as const;

export type NomeCor = keyof typeof cores;
