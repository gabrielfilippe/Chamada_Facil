import { repositorioDisciplinas } from '../config/container';
import { DadosEdicaoDisciplina, DadosNovaDisciplina, Usuario } from '../types';
import { validarDadosDisciplina } from '../utils/validarDisciplina';
import { useAcaoAssincrona } from './useAcaoAssincrona';

export function useGerenciarDisciplinas(professor: Usuario) {
  const { executar, processando, mensagemErro, definirErro } = useAcaoAssincrona();

  async function criar(dados: DadosNovaDisciplina): Promise<boolean> {
    const mensagemValidacao = validarDadosDisciplina(dados);
    if (mensagemValidacao) {
      definirErro(mensagemValidacao);
      return false;
    }
    return executar(async () => {
      await repositorioDisciplinas.criar(professor, dados);
    });
  }

  function editar(disciplinaId: string, dados: DadosEdicaoDisciplina): Promise<boolean> {
    return executar(() => repositorioDisciplinas.atualizar(disciplinaId, dados));
  }

  function excluir(disciplinaId: string): Promise<boolean> {
    return executar(() => repositorioDisciplinas.excluir(disciplinaId));
  }

  return { criar, editar, excluir, processando, mensagemErro };
}
