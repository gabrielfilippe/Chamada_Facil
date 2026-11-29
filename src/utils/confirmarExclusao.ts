import { Alert } from 'react-native';

// Exclusões são irreversíveis, então sempre pedimos confirmação explícita antes de executar.
export function confirmarExclusao(titulo: string, mensagem: string, aoConfirmar: () => void): void {
  Alert.alert(titulo, mensagem, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Excluir', style: 'destructive', onPress: aoConfirmar },
  ]);
}
