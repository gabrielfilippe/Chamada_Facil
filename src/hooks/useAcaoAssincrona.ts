import { useState } from 'react';
import { traduzirErro } from '../services/mensagensDeErro';

// Encapsula o ciclo "processando / erro" que toda ação com chamada ao banco repete.
export function useAcaoAssincrona() {
  const [processando, setProcessando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  async function executar(operacao: () => Promise<void>): Promise<boolean> {
    setProcessando(true);
    setMensagemErro(null);
    try {
      await operacao();
      return true;
    } catch (erro) {
      setMensagemErro(traduzirErro(erro));
      return false;
    } finally {
      setProcessando(false);
    }
  }

  return { executar, processando, mensagemErro, definirErro: setMensagemErro };
}
