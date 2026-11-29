import { useState } from 'react';
import { repositorioFotoFacial, repositorioUsuarios } from '../config/container';
import { traduzirErro } from '../services/mensagensDeErro';

export function useCadastroFacial(uid: string) {
  const [salvando, setSalvando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  async function salvarFotoDeReferencia(caminhoLocalDaFoto: string): Promise<void> {
    setSalvando(true);
    setMensagemErro(null);
    try {
      const urlFoto = await repositorioFotoFacial.enviar(uid, caminhoLocalDaFoto);
      await repositorioUsuarios.registrarFace(uid, urlFoto);
    } catch (erro) {
      setMensagemErro(traduzirErro(erro));
    } finally {
      setSalvando(false);
    }
  }

  return { salvarFotoDeReferencia, salvando, mensagemErro };
}
