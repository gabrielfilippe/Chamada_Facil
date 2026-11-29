import { useState } from 'react';
import { servicoCheckin, servicoVerificacaoFacial } from '../config/container';
import { DesafioProvaDeVida, FotoCapturada } from '../domain/facial';
import { ContextoCheckin } from '../services/checkin/validadoresCheckin';
import { baixarFotoDeReferencia } from '../services/facial/baixarFotoDeReferencia';
import { desafioPiscar, desafioSorrir } from '../services/facial/desafiosProvaDeVida';
import { RegistroPresenca, SessaoChamada, Usuario } from '../types';
import { useAcaoAssincrona } from './useAcaoAssincrona';

export type EtapaCheckin = 'inicio' | 'foto_neutra' | 'foto_desafio' | 'concluido';

const DESAFIOS_DISPONIVEIS: DesafioProvaDeVida[] = [desafioSorrir, desafioPiscar];

// Sortear o desafio a cada tentativa impede que alguém prepare antes uma foto "sorrindo".
function sortearDesafio(): DesafioProvaDeVida {
  return DESAFIOS_DISPONIVEIS[Math.floor(Math.random() * DESAFIOS_DISPONIVEIS.length)];
}

const INSTRUCAO_FOTO_NEUTRA = 'Olhe para a câmera, de olhos abertos e sem sorrir';

// Máquina de estados do check-in em 2 etapas: (1) GPS, (2) câmera com prova de vida.
export function useCheckinAluno(aluno: Usuario, sessao: SessaoChamada) {
  const { executar, processando, mensagemErro } = useAcaoAssincrona();
  const [etapa, setEtapa] = useState<EtapaCheckin>('inicio');
  const [contexto, setContexto] = useState<ContextoCheckin | null>(null);
  const [fotoNeutra, setFotoNeutra] = useState<FotoCapturada | null>(null);
  const [desafio, setDesafio] = useState<DesafioProvaDeVida>(sortearDesafio);
  const [comprovante, setComprovante] = useState<RegistroPresenca | null>(null);

  function reiniciarFotos(): void {
    setFotoNeutra(null);
    setDesafio(sortearDesafio());
    setEtapa('foto_neutra');
  }

  async function iniciar(): Promise<void> {
    await executar(async () => {
      const validado = await servicoCheckin.validarLocalizacao(sessao, aluno);
      setContexto(validado);
      setEtapa('foto_neutra');
    });
  }

  async function verificarERegistrar(neutra: FotoCapturada, fotoDoDesafio: FotoCapturada): Promise<void> {
    const urlReferencia = aluno.facePhotoUrl;
    if (!contexto || !urlReferencia) {
      return;
    }
    const sucesso = await executar(async () => {
      const referencia = await baixarFotoDeReferencia(urlReferencia);
      await servicoVerificacaoFacial.verificar(referencia, neutra, fotoDoDesafio, desafio);
      setComprovante(await servicoCheckin.registrarPresenca(aluno, contexto));
    });
    if (sucesso) {
      setEtapa('concluido');
      return;
    }
    reiniciarFotos();
  }

  async function aoCapturar(foto: FotoCapturada): Promise<void> {
    if (etapa === 'foto_neutra') {
      setFotoNeutra(foto);
      setEtapa('foto_desafio');
      return;
    }
    if (fotoNeutra) {
      await verificarERegistrar(fotoNeutra, foto);
    }
  }

  const instrucao = etapa === 'foto_desafio' ? desafio.instrucao : INSTRUCAO_FOTO_NEUTRA;
  return { etapa, instrucao, comprovante, iniciar, aoCapturar, processando, mensagemErro, contexto };
}
