import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // Testes das regras do Firestore compartilham o mesmo emulador; rodar em sequência evita
    // que um teste limpe os dados do outro.
    fileParallelism: false,
  },
});
