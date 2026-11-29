import { useRef } from 'react';
import { StyleSheet, Text } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { FotoCapturada } from '../domain/facial';
import { tema } from '../theme';
import { BotaoPrimario } from './BotaoPrimario';
import { MensagemErro } from './MensagemErro';
import { MolduraCameraFacial } from './MolduraCameraFacial';

interface PropriedadesCamera {
  instrucao: string;
  processando: boolean;
  mensagemErro: string | null;
  aoCapturar: (foto: FotoCapturada) => void;
}

export function CameraProvaDeVida({ instrucao, processando, mensagemErro, aoCapturar }: PropriedadesCamera) {
  const cameraRef = useRef<CameraView>(null);
  const [permissao, solicitarPermissao] = useCameraPermissions();

  async function tirarFoto(): Promise<void> {
    const foto = await cameraRef.current?.takePictureAsync({ quality: 0.7, skipProcessing: false });
    if (!foto) {
      return;
    }
    aoCapturar({ caminhoLocal: foto.uri, largura: foto.width, altura: foto.height });
  }

  if (!permissao?.granted) {
    return <BotaoPrimario titulo="Permitir câmera" aoPressionar={solicitarPermissao} />;
  }

  return (
    <>
      <Text style={estilos.instrucao}>{instrucao}</Text>
      <MolduraCameraFacial>
        <CameraView ref={cameraRef} style={estilos.camera} facing="front" />
      </MolduraCameraFacial>
      <MensagemErro mensagem={mensagemErro} />
      <BotaoPrimario titulo="Tirar foto" carregando={processando} aoPressionar={tirarFoto} />
    </>
  );
}

const estilos = StyleSheet.create({
  camera: { flex: 1 },
  instrucao: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.destaque, fontWeight: tema.pesosFonte.semiNegrito, textAlign: 'center' },
});
