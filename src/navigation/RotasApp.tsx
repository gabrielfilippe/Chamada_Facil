import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useSessao } from '../contexts/SessaoContext';
import { TelaCadastro } from '../screens/TelaCadastro';
import { TelaCadastroFacial } from '../screens/TelaCadastroFacial';
import { TelaLogin } from '../screens/TelaLogin';
import { NavegadorPrincipal } from './NavegadorPrincipal';
import { tema } from '../theme';
import { Usuario } from '../types';

function precisaCadastrarFace(usuario: Usuario): boolean {
  return usuario.role === 'aluno' && !usuario.faceRegistered;
}

function RotasDeVisitante() {
  const [mostrandoCadastro, setMostrandoCadastro] = useState(false);
  if (mostrandoCadastro) {
    return <TelaCadastro aoVoltarParaLogin={() => setMostrandoCadastro(false)} />;
  }
  return <TelaLogin aoIrParaCadastro={() => setMostrandoCadastro(true)} />;
}

// Decide qual "mundo" mostrar com base apenas no estado da sessão (cláusulas de guarda,
// sem else): carregando -> visitante -> aluno sem selfie -> app normal.
export function RotasApp() {
  const { usuario, carregando } = useSessao();
  if (carregando) {
    return (
      <View style={estilos.carregando}>
        <ActivityIndicator size="large" color={tema.cores.verdeClaro} />
      </View>
    );
  }
  if (!usuario) {
    return <RotasDeVisitante />;
  }
  if (precisaCadastrarFace(usuario)) {
    return <TelaCadastroFacial uid={usuario.uid} />;
  }
  return <NavegadorPrincipal usuario={usuario} />;
}

const estilos = StyleSheet.create({
  carregando: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tema.cores.cinzaClaro },
});
