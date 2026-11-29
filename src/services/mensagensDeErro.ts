const MENSAGENS_POR_CODIGO: Record<string, string> = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'O e-mail informado não é válido.',
  'auth/email-already-in-use': 'Já existe uma conta com esse e-mail.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/network-request-failed': 'Sem conexão com a internet. Tente novamente.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde um instante e tente de novo.',
};

const MENSAGEM_PADRAO = 'Algo deu errado. Tente novamente.';

function extrairCodigo(erro: unknown): string | null {
  if (typeof erro !== 'object' || erro === null) {
    return null;
  }
  const codigo = (erro as { code?: unknown }).code;
  return typeof codigo === 'string' ? codigo : null;
}

// Traduzimos os códigos técnicos do Firebase para frases que o aluno entende; erros nossos
// (Error com mensagem em português) são exibidos como estão.
export function traduzirErro(erro: unknown): string {
  const codigo = extrairCodigo(erro);
  if (codigo) {
    return MENSAGENS_POR_CODIGO[codigo] ?? MENSAGEM_PADRAO;
  }
  return erro instanceof Error ? erro.message : MENSAGEM_PADRAO;
}
