# Chamada Fácil

Aplicativo mobile (React Native + Expo + TypeScript + Firebase) de controle de frequência escolar com
**geolocalização (geofencing)**, **reconhecimento facial com prova de vida** e **painel do professor**
com CRUD de disciplinas, alunos e histórico de chamadas.


> **Vai configurar em outro computador?** Siga [`docs/CONFIGURAR-OUTRA-MAQUINA.md`](docs/CONFIGURAR-OUTRA-MAQUINA.md):
> passo a passo completo (Windows/WSL, Linux, macOS), cabo USB, uso sem cabo e problemas conhecidos.

## Sumário

1. [Visão geral do ambiente](#1-visão-geral-do-ambiente)
2. [Pré-requisitos](#2-pré-requisitos)
3. [Passo a passo (primeira execução)](#3-passo-a-passo-primeira-execução)
4. [Dia a dia: como subir e parar tudo](#4-dia-a-dia-como-subir-e-parar-tudo)
5. [Rodar os testes](#5-rodar-os-testes)
6. [Usando um projeto Firebase real (sem emuladores)](#6-usando-um-projeto-firebase-real-sem-emuladores)
7. [Roteiro de teste manual](#7-roteiro-de-teste-manual)
8. [Arquitetura e estrutura de pastas](#8-arquitetura-e-estrutura-de-pastas)
9. [Solução de problemas](#9-solução-de-problemas)
10. [Limitações conhecidas](#10-limitações-conhecidas)

---

## 1. Visão geral do ambiente

Tudo roda em contêineres Docker, então a única instalação necessária no computador é o Docker.

| Serviço (`docker compose`) | O que faz | Portas |
|----------------------------|-----------|--------|
| `emuladores` | Firebase local: Authentication, Firestore e Storage, com as regras de segurança do projeto | 4000 (painel), 8080, 9099, 9199 |
| `app` | Servidor Metro do Expo (entrega o código JavaScript ao celular) | 8081 |
| `testes` *(perfil `testes`)* | Verificação de tipos, testes unitários e testes das regras de segurança | — |
| `apk` *(perfil `apk`)* | Compila o APK de debug do aplicativo | — |

Por que um APK próprio? O reconhecimento facial usa o módulo nativo `@react-native-ml-kit/face-detection`,
que **não funciona no Expo Go**. É preciso instalar o APK uma única vez no celular; depois disso,
o código JavaScript é atualizado ao vivo pelo Metro, sem recompilar.

```
 Celular (APK de debug) ──cabo USB, Tailscale ou Wi-Fi──► Computador
                                                           ├─ Metro (8081)        ← serviço `app`
                                                           └─ Emuladores Firebase ← serviço `emuladores`
```

> **Importante:** o APK **não** é um *dev client* do Expo (não há tela "Enter URL manually" nem leitor de QR code).
> Ele procura o Metro em `localhost:8081`. Com **cabo USB** isso funciona sozinho; **sem cabo** é preciso informar
> o endereço do computador no menu de desenvolvedor do app (chacoalhar o celular). O passo a passo está em
> [`docs/CONFIGURAR-OUTRA-MAQUINA.md`](docs/CONFIGURAR-OUTRA-MAQUINA.md).

## 2. Pré-requisitos

- **Docker** 24+ com **Docker Compose v2** (`docker compose version`).
  - Windows: Docker Desktop (aberto e rodando), no PowerShell ou no terminal do WSL.
  - Linux/macOS: Docker Engine ou Docker Desktop.
- Um **celular Android** com a depuração USB ativada (ou um APK transferido por qualquer meio).
  O check-in usa câmera e GPS reais, então emulador não é recomendado.
  Para iOS é necessário um Mac com Xcode (fora do escopo do Docker).
- ~8 GB livres em disco (imagens, Android SDK e cache do Gradle) e **≥ 6 GB de RAM** disponíveis para o Docker
  durante a geração do APK (ele leva ~5 min depois que a imagem está pronta).

## 3. Passo a passo (primeira execução)

### Passo 1 — Clonar o repositório

```bash
git clone git@github.com:gabrielfilippe/Chamada_Facil.git
cd Chamada_Facil
```

### Passo 2 — Escolher como o celular vai falar com o computador

| Modo | Quando usar | `EXPO_PUBLIC_EMULADOR_HOST` |
|------|-------------|-----------------------------|
| **Cabo USB** | Funciona em qualquer rede, inclusive no WSL | `localhost` |
| **Sem cabo, Tailscale** *(testado)* | Qualquer rede, inclusive com bloqueio do roteador e dados móveis | IP `100.x.x.x` do computador no Tailscale |
| **Sem cabo, Wi-Fi direto** | Só se o roteador não isolar os aparelhos | IP do computador (ex.: `192.168.0.10`) |

O passo a passo completo de cada modo está em
[`docs/CONFIGURAR-OUTRA-MAQUINA.md`](docs/CONFIGURAR-OUTRA-MAQUINA.md) (cabo na seção 4, **sem cabo na seção 5**).

### Passo 3 — Criar o arquivo `.env`

```bash
cp .env.example .env
```

O `.env.example` já vem pronto para o modo cabo USB (`EXPO_PUBLIC_EMULADOR_HOST=localhost`). Para usar sem cabo,
troque pelo IP do computador (Tailscale ou Wi-Fi). Depois de editar o `.env`, **recrie o Metro**
(`docker compose up -d --force-recreate app`), pois ele embute as variáveis ao iniciar. Com emuladores, **não é necessário alterar mais nada**: as demais chaves podem ficar
com os valores de exemplo (o projeto `demo-chamada-facil` só existe localmente).

### Passo 4 — Subir os emuladores do Firebase

```bash
docker compose up -d emuladores
```

A primeira vez baixa a imagem e os emuladores (alguns minutos). Confirme em <http://localhost:4000>: devem
aparecer Authentication, Firestore e Storage como **ligados**.

### Passo 5 — Gerar e instalar o APK de desenvolvimento *(uma única vez)*

```bash
docker compose --profile apk build apk     # baixa Android SDK (≈ 10–20 min na primeira vez)
docker compose --profile apk run --rm apk  # compila; o APK sai em ./build/chamada-facil-dev.apk
```

Instale no celular:

- **Por USB:** ative *Depuração USB* e rode `adb install -r build/chamada-facil-dev.apk`
  (requer `adb` no computador), **ou**
- **Sem adb:** copie `build/chamada-facil-dev.apk` para o celular (cabo, Drive, e-mail...) e abra o arquivo,
  permitindo a instalação de fontes desconhecidas.

Por padrão o APK é compilado só para celulares ARM (a grande maioria). Para emulador x86_64:
`docker compose --profile apk run --rm -e ARQUITETURAS=arm64-v8a,x86_64 apk`.

### Passo 6 — Subir o servidor do Expo

```bash
docker compose up app
```

O QR code que aparece **não serve** para este APK. Abra o aplicativo **Chamada Fácil** e conecte:

- **Com cabo:** rode `sh scripts/conectar-usb.sh` (seção abaixo) e abra o app: ele acha o Metro sozinho.
- **Sem cabo:** o app mostra a tela vermelha *"Unable to load script"*. Toque em **DISMISS**, **chacoalhe o celular**,
  vá em *Settings → Debug server host & port for device*, digite `IP_DO_COMPUTADOR:8081` e faça **Reload**.
  Passo a passo completo (inclui Tailscale) em
  [`docs/CONFIGURAR-OUTRA-MAQUINA.md`](docs/CONFIGURAR-OUTRA-MAQUINA.md#5-conectar-sem-cabo-tailscale).

Pronto: o app carrega e fala com os emuladores. Ao salvar um arquivo em `src/`, o app recarrega sozinho.

### Conectar pelo cabo USB

O cabo USB dispensa a rede: o `adb reverse` faz o `localhost` do celular apontar para o `localhost` do
computador. Para o modo **sem cabo**, veja
[`docs/CONFIGURAR-OUTRA-MAQUINA.md`](docs/CONFIGURAR-OUTRA-MAQUINA.md#5-conectar-sem-cabo-tailscale).

1. **Instalar o adb no Windows** *(uma única vez)*. No PowerShell (não precisa ser administrador):
   ```powershell
   $destino = Join-Path $env:USERPROFILE "android-platform-tools"
   $zip = Join-Path $env:TEMP "platform-tools.zip"
   Invoke-WebRequest -Uri "https://dl.google.com/android/repository/platform-tools-latest-windows.zip" -OutFile $zip -UseBasicParsing
   Expand-Archive -Path $zip -DestinationPath $destino -Force
   ```
2. **No `.env`**, use `EXPO_PUBLIC_EMULADOR_HOST=localhost` e reinicie o Metro:
   `docker compose stop app && docker compose up app`.
3. **No celular**, ative *Opções do desenvolvedor → Depuração USB* e ligue o cabo no computador.
   Aceite o aviso **"Permitir depuração USB?"** (marque *Sempre permitir deste computador*).
4. **No WSL**, rode:
   ```bash
   sh scripts/conectar-usb.sh
   ```
5. **No celular**, abra o app *Chamada Fácil*: ele encontra o Metro em `localhost:8081` sozinho.

Rode o passo 4 de novo sempre que desconectar o cabo ou reiniciar o celular.

## 4. Dia a dia: como subir e parar tudo

```bash
docker compose up -d emuladores   # Firebase local em segundo plano
docker compose up app             # Metro (Ctrl+C para parar)
docker compose down               # desliga tudo (os dados dos emuladores são mantidos)
docker compose down -v            # desliga e APAGA os dados dos emuladores e os caches
```

- Os dados dos emuladores (usuários, disciplinas, chamadas) ficam no volume `dados-emuladores` e
  **persistem entre execuções**. Use `down -v` para recomeçar do zero.
- Editou `firestore.rules`/`storage.rules`? `docker compose restart emuladores`.
- Mudou dependências (`package.json`)? `docker compose build app` e depois `docker compose up app`.
- Painel dos emuladores (ver usuários, documentos e arquivos): <http://localhost:4000>.

## 5. Rodar os testes

```bash
docker compose run --rm testes
```

Executa, em sequência:

1. `npm run tipos`: `tsc --noEmit` (TypeScript estrito).
2. `npm run test:unitario`: regras de negócio (Haversine, objetos de valor, frequência ponderada,
   validadores de check-in, verificação facial e prova de vida).
3. `npm run test:regras`: **regras de segurança do Firestore e do Storage**, executadas contra os emuladores
   (ex.: aluno não troca a própria selfie, não registra presença de outro aluno nem em chamada encerrada).

Sem Docker (precisa de Node 22 e Java 21): `npm ci && npm test`.

## 6. Usando um projeto Firebase real (sem emuladores)

1. Em <https://console.firebase.google.com>, crie um projeto e ative:
   - **Authentication** → *Método de login* → **E-mail/senha**;
   - **Firestore Database** (modo produção);
   - **Storage**.
2. Em *Configurações do projeto → Seus apps*, registre um app **Web** e copie as chaves.
3. No `.env`, defina `EXPO_PUBLIC_USAR_EMULADORES=false` e preencha as `EXPO_PUBLIC_FIREBASE_*`.
4. Publique as regras de segurança:
   ```bash
   docker compose run --rm testes sh -c "firebase login --no-localhost && firebase deploy --only firestore:rules,storage --project SEU_PROJECT_ID"
   ```
   (ou cole o conteúdo de `firestore.rules` e `storage.rules` no console).
5. Reinicie o Metro: `docker compose up app`.

> As chaves `EXPO_PUBLIC_*` vão embutidas no app. No Firebase isso é normal: a segurança vem das regras
> do passo 4, por isso **nunca** publique o projeto sem elas.

## 7. Roteiro de teste manual

1. Crie uma conta de **professor** → *Nova disciplina* (nome, turma, raio) → copie o **código** de 6 caracteres.
2. Em outro aparelho (ou saindo da conta), crie uma conta de **aluno** (nome, e-mail, matrícula).
   No primeiro acesso o app exige a **selfie de cadastro** (a foto fica travada).
3. Como aluno: digite o código da disciplina para entrar.
4. Como professor: abra a disciplina → **Abrir chamada** (1 a 4 aulas, raio em metros). O GPS do professor
   vira o ponto de referência da sala.
5. Como aluno: abra a disciplina → **Registrar presença** → *Verificar localização* → siga as instruções da
   câmera (foto neutra e, depois, **sorrir** ou **fechar os olhos**). Aparece o comprovante.
6. Como professor: acompanhe os cards Total/Presentes/Ausentes ao vivo, toque no badge para alternar
   Presente/Ausente e finalize em **Encerrar chamada** (quem não fez check-in vira *ausente*).
7. Em **Alunos**: veja presenças/faltas ponderadas, resete a biometria ou remova um aluno.
   Em **Histórico de chamadas**: abra uma chamada, edite a quantidade de aulas ou exclua.

> Dica: para testar a barreira de GPS, aumente a distância (use outro lugar) ou reduza o raio da chamada
> para 10 m e tente o check-in de longe.

## 8. Arquitetura e estrutura de pastas

```
src/
├─ theme/          cores, espaçamentos e tipografia centralizados (identidade visual)
├─ domain/         objetos de valor e regras puras (CoordenadaGeografica, PesoAulas, frequência...)
├─ types/          entidades de domínio (independentes do SDK do Firebase)
├─ repositories/   contratos.ts (interfaces) + firebase/ (implementações com Firestore/Storage)
├─ services/       regras de negócio orquestradas (chamada, check-in, histórico, verificação facial)
├─ hooks/          estado das telas (useChamadaProfessor, useCheckinAluno, ...)
├─ components/     componentes reutilizáveis (BotaoPrimario, CardResumoMetricas, BadgeStatusPresenca...)
├─ screens/        telas (sem chamadas diretas ao Firebase)
├─ navigation/     rotas
├─ config/         firebase.ts (SDK + emuladores) e container.ts (injeção de dependências)
└─ utils/          Haversine, geração de código, formatadores
tests/             unitários (Vitest) e regras de segurança (emuladores)
docker/            Dockerfiles (ferramentas/emuladores e geração do APK)
```

Princípios aplicados: **SOLID** (telas e hooks dependem das interfaces de `repositories/contratos.ts`;
`config/container.ts` é a única "raiz de composição" que escolhe o Firebase), **DRY** (tema, componentes
e utilitários compartilhados) e **Object Calisthenics** (um nível de indentação, sem `else`, tipos
semânticos e nomes completos em português).

Modelo de dados (Firestore): `users`, `disciplinas`, `sessoes_chamada` e `registros_presenca`
(ID composto `{sessaoId}_{alunoId}`, que garante uma presença por aluno por chamada).

## 9. Solução de problemas

| Sintoma | Causa provável / solução |
|---------|--------------------------|
| App fecha ao abrir com `Variável de ambiente ... ausente` | Falta o `.env` (passo 3) ou ele está incompleto. Reinicie o Metro depois de editar. |
| Tela vermelha *"Unable to load script"* | O app procura o Metro em `localhost:8081`. Sem cabo, informe o endereço no menu de desenvolvedor (chacoalhar → *Settings → Debug server host*), ou use o cabo. Veja a seção 5 do guia em `docs/`. |
| Celular: *"não é possível acessar o site"* ao testar `http://IP:8081/status` | O celular não alcança o computador pela rede (roteador com isolamento de clientes, WSL em rede interna). Use o **Tailscale** ou o cabo USB. |
| Mudei o `.env` e nada mudou | O Metro embute as variáveis ao iniciar: `docker compose up -d --force-recreate app` e **Reload** no app. |
| Login falha com `auth/network-request-failed` | O app não alcança os emuladores: confira IP, `docker compose ps` e firewall. |
| `permission-denied` ao salvar | Regras mudaram e os emuladores não foram reiniciados: `docker compose restart emuladores`. |
| Check-in diz *"Localização simulada detectada"* | Há um app de GPS falso ativo no Android (opção *Selecionar app de localização fictícia*). Desative-o. |
| *"Não encontramos exatamente um rosto"* / *"Centralize o rosto"* | Melhore a iluminação, fique sozinho na foto e centralize o rosto na moldura. |
| `firebase-tools no longer supports Java version before 21` | Reconstrua as imagens: `docker compose build --no-cache`. |
| Build do APK falha com `Gradle build daemon disappeared unexpectedly` | Falta de memória (o Linux matou o Gradle). Libere ≥ 6 GB para o Docker (no WSL2: `memory=8GB` em `%UserProfile%\.wslconfig`) e/ou reduza os núcleos: `docker compose --profile apk run --rm -e NUCLEOS=2 apk`. |
| Porta já em uso (8081, 4000...) | Pare o processo que a usa ou altere a porta em `docker-compose.yml`. |

## 10. Limitações conhecidas

- **Comparação facial simplificada.** O ML Kit não gera embeddings de rosto; a verificação compara proporções
  geométricas do rosto (`ComparadorFacialPorProporcoes`). É uma checagem de consistência, **não** biometria de
  nível bancário, e pode aceitar rostos parecidos ou rejeitar o dono em iluminação ruim. A interface
  `ComparadorFacial` permite trocar por um modelo de embeddings (ex.: MobileFaceNet) sem mexer no restante.
- **GPS falso:** a detecção usa a flag `mocked` do Android; em iOS não existe equivalente.
- **Qualquer professor pode resetar a biometria de qualquer aluno** (a regra do Firestore checa apenas o papel).
  Restringir ao professor da disciplina exigiria uma Cloud Function ou outra modelagem.
- O `development build` de iOS não é gerado pelo Docker (exige macOS/Xcode).
