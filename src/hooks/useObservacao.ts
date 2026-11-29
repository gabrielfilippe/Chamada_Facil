import { useEffect, useState } from 'react';

// Padrão reutilizado por todos os hooks de dados em tempo real: assina na montagem e
// cancela na desmontagem, evitando vazamento de listeners do Firestore (DRY).
export function useObservacao<T>(valorInicial: T, assinar: (aoMudar: (valor: T) => void) => () => void, dependencias: unknown[]): T {
  const [valor, setValor] = useState<T>(valorInicial);
  useEffect(() => assinar(setValor), dependencias);
  return valor;
}
