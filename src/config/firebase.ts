import { getApp, getApps, initializeApp, FirebaseApp, FirebaseOptions } from 'firebase/app';
import { connectAuthEmulator, getAuth, initializeAuth, getReactNativePersistence, Auth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, Firestore } from 'firebase/firestore';
import { connectStorageEmulator, getStorage, FirebaseStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// As chaves vêm de variáveis EXPO_PUBLIC_* (arquivo .env, ignorado pelo git). Elas não são
// segredo de verdade no Firebase, mas assim cada integrante da equipe usa seu próprio projeto
// sem alterar o código.
function lerVariavelObrigatoria(nome: string, valor: string | undefined): string {
  if (!valor) {
    throw new Error(`Variável de ambiente ${nome} ausente. Copie .env.example para .env e preencha.`);
  }
  return valor;
}

function montarOpcoesFirebase(): FirebaseOptions {
  return {
    apiKey: lerVariavelObrigatoria('EXPO_PUBLIC_FIREBASE_API_KEY', process.env.EXPO_PUBLIC_FIREBASE_API_KEY),
    authDomain: lerVariavelObrigatoria('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN', process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN),
    projectId: lerVariavelObrigatoria('EXPO_PUBLIC_FIREBASE_PROJECT_ID', process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID),
    storageBucket: lerVariavelObrigatoria('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET', process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET),
    messagingSenderId: lerVariavelObrigatoria('EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID', process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID),
    appId: lerVariavelObrigatoria('EXPO_PUBLIC_FIREBASE_APP_ID', process.env.EXPO_PUBLIC_FIREBASE_APP_ID),
  };
}

function obterAplicativoFirebase(): FirebaseApp {
  // Reaproveitamos a instância existente porque o Fast Refresh do Expo reexecuta o módulo
  // e `initializeApp` lançaria erro de "app já inicializado".
  if (getApps().length > 0) {
    return getApp();
  }
  return initializeApp(montarOpcoesFirebase());
}

function obterAutenticacao(aplicativo: FirebaseApp): Auth {
  // Persistimos a sessão no AsyncStorage para o usuário não precisar logar a cada abertura.
  try {
    return initializeAuth(aplicativo, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    // Se o Auth já foi inicializado (Fast Refresh), apenas recuperamos a instância.
    return getAuth(aplicativo);
  }
}

const PORTA_AUTH_EMULADOR = 9099;
const PORTA_FIRESTORE_EMULADOR = 8080;
const PORTA_STORAGE_EMULADOR = 9199;

function emuladoresEstaoAtivos(): boolean {
  return process.env.EXPO_PUBLIC_USAR_EMULADORES === 'true';
}

// Em desenvolvimento a equipe usa os emuladores do Docker (sem custo e sem mexer em dados
// reais). O celular precisa acessar o computador pela rede, então o endereço vem do .env.
function conectarAosEmuladores(autenticacaoFirebase: Auth, banco: Firestore, armazenamentoFirebase: FirebaseStorage): void {
  const enderecoDoComputador = lerVariavelObrigatoria('EXPO_PUBLIC_EMULADOR_HOST', process.env.EXPO_PUBLIC_EMULADOR_HOST);
  connectAuthEmulator(autenticacaoFirebase, `http://${enderecoDoComputador}:${PORTA_AUTH_EMULADOR}`, { disableWarnings: true });
  connectFirestoreEmulator(banco, enderecoDoComputador, PORTA_FIRESTORE_EMULADOR);
  connectStorageEmulator(armazenamentoFirebase, enderecoDoComputador, PORTA_STORAGE_EMULADOR);
}

function inicializarServicos() {
  const aplicativo = obterAplicativoFirebase();
  const servicos = {
    autenticacao: obterAutenticacao(aplicativo),
    bancoDeDados: getFirestore(aplicativo),
    armazenamento: getStorage(aplicativo),
  };
  if (emuladoresEstaoAtivos()) {
    conectarAosEmuladores(servicos.autenticacao, servicos.bancoDeDados, servicos.armazenamento);
  }
  return servicos;
}

const servicosFirebase = inicializarServicos();

export const autenticacao: Auth = servicosFirebase.autenticacao;
export const bancoDeDados: Firestore = servicosFirebase.bancoDeDados;
export const armazenamento: FirebaseStorage = servicosFirebase.armazenamento;
