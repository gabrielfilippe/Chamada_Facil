import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessaoProvider } from './src/contexts/SessaoContext';
import { RotasApp } from './src/navigation/RotasApp';

export default function App() {
  return (
    <SafeAreaProvider>
      <SessaoProvider>
        <StatusBar style="light" />
        <RotasApp />
      </SessaoProvider>
    </SafeAreaProvider>
  );
}
