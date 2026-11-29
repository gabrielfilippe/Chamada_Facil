import { useState } from 'react';
import { repositorioUsuarios, servicoAutenticacao } from '../config/container';
import { traduzirErro } from '../services/mensagensDeErro';
import { validarCadastro } from '../services/validarCadastro';
import { DadosCadastroUsuario, DadosLogin, Usuario } from '../types';

function montarPerfilInicial(uid: string, dados: DadosCadastroUsuario): Usuario {
  return {
    uid,
    nome: dados.nome.trim(),
    email: dados.email.trim(),
    matricula: dados.role === 'aluno' ? dados.matricula?.trim() : undefined,
    role: dados.role,
    // Todo cadastro novo começa sem selfie; o aluno é obrigado a registrar no primeiro acesso.
    facePhotoUrl: null,
    faceRegistered: false,
    criadoEm: new Date(),
  };
}

export function useAutenticacao() {
  const [processando, setProcessando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  async function executar(operacao: () => Promise<void>): Promise<void> {
    setProcessando(true);
    setMensagemErro(null);
    try {
      await operacao();
    } catch (erro) {
      setMensagemErro(traduzirErro(erro));
    } finally {
      setProcessando(false);
    }
  }

  async function entrar(dados: DadosLogin): Promise<void> {
    await executar(async () => {
      await servicoAutenticacao.entrar(dados);
    });
  }

  async function cadastrar(dados: DadosCadastroUsuario): Promise<void> {
    const mensagemValidacao = validarCadastro(dados);
    if (mensagemValidacao) {
      setMensagemErro(mensagemValidacao);
      return;
    }
    await executar(async () => {
      const uid = await servicoAutenticacao.cadastrar(dados);
      await repositorioUsuarios.criar(montarPerfilInicial(uid, dados));
    });
  }

  return { entrar, cadastrar, processando, mensagemErro };
}
