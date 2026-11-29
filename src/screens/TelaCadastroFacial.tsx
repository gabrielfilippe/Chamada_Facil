import { useRef } from 'react';
import { StyleSheet, Text } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { MensagemErro } from '../components/MensagemErro';
import { MolduraCameraFacial } from '../components/MolduraCameraFacial';
import { TelaBase } from '../components/TelaBase';
import { useCadastroFacial } from '../hooks/useCadastroFacial';
import { useSessao } from '../contexts/SessaoContext';
import { tema } from '../theme';

interface PropriedadesTelaCadastroFacial {
  uid: string;
}

// Tela obrigatória do primeiro acesso do aluno: sem a selfie de referência ele não chega às
// disciplinas. Depois de salva a foto fica travada; só o professor consegue resetar.
export function TelaCadastroFacial({ uid }: PropriedadesTelaCadastroFacial) {
  const cameraRef = useRef<CameraView>(null);
  const [permissao, solicitarPermissao] = useCameraPermissions();
  const { salvarFotoDeReferencia, salvando, mensagemErro } = useCadastroFacial(uid);
  const { sair } = useSessao();

  async function capturar(): Promise<void> {
    const foto = await cameraRef.current?.takePictureAsync({ quality: 0.6 });
    if (!foto) {
      return;
    }
    await salvarFotoDeReferencia(foto.uri);
  }

  if (!permissao?.granted) {
    return (
      <TelaBase>
        <Text style={estilos.titulo}>Cadastro facial</Text>
        <Text style={estilos.texto}>Precisamos da câmera para registrar a foto que será usada nas suas chamadas.</Text>
        <BotaoPrimario titulo="Permitir câmera" aoPressionar={solicitarPermissao} />
        <BotaoPrimario titulo="Sair" variante="secundario" aoPressionar={sair} />
      </TelaBase>
    );
  }

  return (
    <TelaBase>
      <Text style={estilos.titulo}>Cadastro facial</Text>
      <Text style={estilos.texto}>Centralize o rosto na moldura, com boa iluminação e sem óculos escuros ou boné.</Text>
      <MolduraCameraFacial legenda="Esta foto não poderá ser trocada por você depois.">
        <CameraView ref={cameraRef} style={estilos.camera} facing="front" />
      </MolduraCameraFacial>
      <MensagemErro mensagem={mensagemErro} />
      <BotaoPrimario titulo="Capturar e salvar" carregando={salvando} aoPressionar={capturar} />
      <BotaoPrimario titulo="Sair" variante="secundario" aoPressionar={sair} />
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.titulo, fontWeight: tema.pesosFonte.negrito },
  texto: { color: tema.cores.textoPrincipal, fontSize: tema.tamanhosFonte.corpo },
  camera: { flex: 1 },
});
