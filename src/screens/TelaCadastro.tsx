import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BotaoPrimario } from '../components/BotaoPrimario';
import { CampoTexto } from '../components/CampoTexto';
import { MensagemErro } from '../components/MensagemErro';
import { TelaBase } from '../components/TelaBase';
import { useAutenticacao } from '../hooks/useAutenticacao';
import { tema } from '../theme';
import { PapelUsuario } from '../types';

interface PropriedadesTelaCadastro {
  aoVoltarParaLogin: () => void;
}

const PAPEIS: { valor: PapelUsuario; rotulo: string }[] = [
  { valor: 'aluno', rotulo: 'Sou aluno' },
  { valor: 'professor', rotulo: 'Sou professor' },
];

export function TelaCadastro({ aoVoltarParaLogin }: PropriedadesTelaCadastro) {
  const [role, setRole] = useState<PapelUsuario>('aluno');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [matricula, setMatricula] = useState('');
  const { cadastrar, processando, mensagemErro } = useAutenticacao();

  return (
    <TelaBase>
      <Text style={estilos.titulo}>Criar conta</Text>
      <View style={estilos.seletor}>
        {PAPEIS.map((papel) => (
          <BotaoPrimario
            key={papel.valor}
            titulo={papel.rotulo}
            variante={papel.valor === role ? 'primario' : 'secundario'}
            aoPressionar={() => setRole(papel.valor)}
          />
        ))}
      </View>
      <CampoTexto rotulo="Nome completo" value={nome} onChangeText={setNome} />
      <CampoTexto rotulo="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      {role === 'aluno' ? <CampoTexto rotulo="Matrícula" value={matricula} onChangeText={setMatricula} /> : null}
      <CampoTexto rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry />
      <MensagemErro mensagem={mensagemErro} />
      <BotaoPrimario titulo="Cadastrar" carregando={processando} aoPressionar={() => cadastrar({ nome, email, senha, role, matricula })} />
      <BotaoPrimario titulo="Já tenho conta" variante="secundario" aoPressionar={aoVoltarParaLogin} />
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  titulo: { color: tema.cores.verdeEscuro, fontSize: tema.tamanhosFonte.titulo, fontWeight: tema.pesosFonte.negrito },
  seletor: { gap: tema.espacamentos.pequeno },
});
