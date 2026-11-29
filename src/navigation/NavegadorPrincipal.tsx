import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TelaAlunosDisciplina } from '../screens/TelaAlunosDisciplina';
import { TelaDetalheSessao } from '../screens/TelaDetalheSessao';
import { TelaHistoricoChamadas } from '../screens/TelaHistoricoChamadas';
import { TelaDisciplinaProfessor } from '../screens/TelaDisciplinaProfessor';
import { TelaDisciplinaAluno } from '../screens/TelaDisciplinaAluno';
import { TelaDisciplinasAluno } from '../screens/TelaDisciplinasAluno';
import { TelaDisciplinasProfessor } from '../screens/TelaDisciplinasProfessor';
import { Usuario } from '../types';
import { ParametrosRotas } from './tiposDeRotas';

const Pilha = createNativeStackNavigator<ParametrosRotas>();

// O cabeçalho nativo fica desligado porque cada tela já desenha o cabeçalho institucional verde.
export function NavegadorPrincipal({ usuario }: { usuario: Usuario }) {
  return (
    <NavigationContainer>
      <Pilha.Navigator screenOptions={{ headerShown: false }}>
        <Pilha.Screen name="Disciplinas">
          {({ navigation }) =>
            usuario.role === 'professor' ? (
              <TelaDisciplinasProfessor
                professor={usuario}
                aoAbrirDisciplina={(disciplinaId) => navigation.navigate('DisciplinaProfessor', { disciplinaId })}
              />
            ) : (
              <TelaDisciplinasAluno
                aluno={usuario}
                aoAbrirDisciplina={(disciplinaId) => navigation.navigate('DisciplinaAluno', { disciplinaId })}
              />
            )
          }
        </Pilha.Screen>
        <Pilha.Screen name="DisciplinaProfessor">
          {({ navigation, route }) => (
            <TelaDisciplinaProfessor
              professor={usuario}
              disciplinaId={route.params.disciplinaId}
              aoVoltar={navigation.goBack}
              aoAbrirAlunos={() => navigation.navigate('AlunosDisciplina', { disciplinaId: route.params.disciplinaId })}
              aoAbrirHistorico={() => navigation.navigate('HistoricoChamadas', { disciplinaId: route.params.disciplinaId })}
            />
          )}
        </Pilha.Screen>
        <Pilha.Screen name="AlunosDisciplina">
          {({ navigation, route }) => <TelaAlunosDisciplina disciplinaId={route.params.disciplinaId} aoVoltar={navigation.goBack} />}
        </Pilha.Screen>
        <Pilha.Screen name="HistoricoChamadas">
          {({ navigation, route }) => (
            <TelaHistoricoChamadas
              disciplinaId={route.params.disciplinaId}
              aoAbrirSessao={(sessaoId) => navigation.navigate('DetalheSessao', { sessaoId })}
              aoVoltar={navigation.goBack}
            />
          )}
        </Pilha.Screen>
        <Pilha.Screen name="DetalheSessao">
          {({ navigation, route }) => <TelaDetalheSessao sessaoId={route.params.sessaoId} aoVoltar={navigation.goBack} />}
        </Pilha.Screen>
        <Pilha.Screen name="DisciplinaAluno">
          {({ navigation, route }) => (
            <TelaDisciplinaAluno aluno={usuario} disciplinaId={route.params.disciplinaId} aoVoltar={navigation.goBack} />
          )}
        </Pilha.Screen>
      </Pilha.Navigator>
    </NavigationContainer>
  );
}
