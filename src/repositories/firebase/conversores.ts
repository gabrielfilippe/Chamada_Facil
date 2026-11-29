import { Timestamp } from 'firebase/firestore';

// Único ponto onde Timestamp do Firebase vira Date do domínio (e vice-versa).
export function converterTimestampParaData(valor: Timestamp | null | undefined): Date {
  return valor ? valor.toDate() : new Date();
}

export function converterDataParaTimestamp(data: Date): Timestamp {
  return Timestamp.fromDate(data);
}
