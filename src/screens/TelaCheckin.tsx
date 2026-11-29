import { Text } from 'react-native';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { CameraProvaDeVida } from '../components/CameraProvaDeVida';
import { ComprovantePresenca } from '../components/ComprovantePresenca';
import { MensagemErro } from '../components/MensagemErro';
import { TelaBase } from '../components/TelaBase';
import { useCheckinAluno } from '../hooks/useCheckinAluno';
import { SessaoChamada, Usuario } from '../types';

interface PropriedadesTelaCheckin {
  aluno: Usuario;
  sessao: SessaoChamada;
  aoVoltar: () => void;
}

export function TelaCheckin({ aluno, sessao, aoVoltar }: PropriedadesTelaCheckin) {
  const { etapa, instrucao, comprovante, iniciar, aoCapturar, processando, mensagemErro } = useCheckinAluno(aluno, sessao);

  if (etapa === 'concluido' && comprovante) {
    return (
      <TelaBase>
        <ComprovantePresenca registro={comprovante} disciplinaNome={sessao.disciplinaNome} />
        <BotaoPrimario titulo="Voltar ao início" variante="secundario" aoPressionar={aoVoltar} />
      </TelaBase>
    );
  }

  if (etapa === 'inicio') {
    return (
      <TelaBase>
        <Text>Vamos confirmar que você está em sala e, em seguida, reconhecer o seu rosto.</Text>
        <MensagemErro mensagem={mensagemErro} />
        <BotaoPrimario titulo="Verificar localização" carregando={processando} aoPressionar={iniciar} />
        <BotaoPrimario titulo="Voltar" variante="secundario" aoPressionar={aoVoltar} />
      </TelaBase>
    );
  }

  return (
    <TelaBase>
      <CameraProvaDeVida instrucao={instrucao} processando={processando} mensagemErro={mensagemErro} aoCapturar={aoCapturar} />
      <BotaoPrimario titulo="Cancelar" variante="secundario" aoPressionar={aoVoltar} />
    </TelaBase>
  );
}
