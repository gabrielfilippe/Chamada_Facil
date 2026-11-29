import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { repositorioUsuarios, servicoAutenticacao } from '../config/container';
import { Usuario } from '../types';

interface EstadoSessao {
  usuario: Usuario | null;
  carregando: boolean;
  sair: () => Promise<void>;
}

const SessaoContext = createContext<EstadoSessao | null>(null);

// Mantém "quem está logado" em um lugar só. Escutamos o documento do usuário em tempo real
// para que, quando a selfie for salva (ou resetada pelo professor), a navegação reaja sozinha.
export function SessaoProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let cancelarPerfil: () => void = () => undefined;
    const cancelarSessao = servicoAutenticacao.observarSessao((uid) => {
      cancelarPerfil();
      if (!uid) {
        setUsuario(null);
        setCarregando(false);
        return;
      }
      cancelarPerfil = repositorioUsuarios.observarPorId(uid, (perfil) => {
        setUsuario(perfil);
        setCarregando(false);
      });
    });
    return () => {
      cancelarSessao();
      cancelarPerfil();
    };
  }, []);

  const valor = useMemo<EstadoSessao>(
    () => ({ usuario, carregando, sair: () => servicoAutenticacao.sair() }),
    [usuario, carregando],
  );

  return <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>;
}

export function useSessao(): EstadoSessao {
  const contexto = useContext(SessaoContext);
  if (!contexto) {
    throw new Error('useSessao deve ser usado dentro de SessaoProvider.');
  }
  return contexto;
}
