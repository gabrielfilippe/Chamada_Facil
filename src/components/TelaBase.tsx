import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { tema } from '../theme';
import { CabecalhoInstitucional } from './CabecalhoInstitucional';

interface PropriedadesTelaBase {
  children: ReactNode;
  acaoCabecalho?: ReactNode;
}

// Casca comum de todas as telas (cabeçalho verde + fundo cinza claro) para não repetir layout.
export function TelaBase({ children, acaoCabecalho }: PropriedadesTelaBase) {
  return (
    <View style={estilos.tela}>
      <CabecalhoInstitucional acaoDireita={acaoCabecalho} />
      <KeyboardAvoidingView style={estilos.corpo} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: tema.cores.cinzaClaro },
  corpo: { flex: 1 },
  conteudo: { padding: tema.espacamentos.grande + 4, gap: tema.espacamentos.grande },
});
