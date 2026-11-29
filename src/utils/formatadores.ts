const FORMATADOR_HORARIO = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const FORMATADOR_DATA = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export function formatarHorario(data: Date): string {
  return FORMATADOR_HORARIO.format(data);
}

export function formatarData(data: Date): string {
  return FORMATADOR_DATA.format(data);
}

export function formatarDistanciaEmMetros(distanciaEmMetros: number): string {
  return `${Math.round(distanciaEmMetros)} m`;
}
