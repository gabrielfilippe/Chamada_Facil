import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { CampoTexto } from '../components/CampoTexto';
import { MensagemErro } from '../components/MensagemErro';
import { TelaBase } from '../components/TelaBase';
import { useAutenticacao } from '../hooks/useAutenticacao';
import { tema } from '../theme';

interface PropriedadesTelaLogin {
  aoIrParaCadastro: () => void;
}

export function TelaLogin({ aoIrParaCadastro }: PropriedadesTelaLogin) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const { entrar, processando, mensagemErro } = useAutenticacao();

  return (
    <TelaBase>
      <Text style={estilos.titulo}>Entrar</Text>
      <CampoTexto rotulo="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <CampoTexto rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry />
      <MensagemErro mensagem={mensagemErro} />
      <BotaoPrimario titulo="Entrar" carregando={processando} aoPressionar={() => entrar({ email, senha })} />
      <BotaoPrimario titulo="Criar conta" variante="secundario" aoPressionar={aoIrParaCadastro} />
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.titulo, fontWeight: tema.pesosFonte.negrito },
});
