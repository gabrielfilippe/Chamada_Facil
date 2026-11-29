# Configurar o Chamada Fácil em outra máquina

Guia completo, do zero, para deixar o projeto rodando em outro computador. Foi escrito a partir do que
realmente funcionou (Windows + WSL2 + Docker + celular Android) e inclui as armadilhas que encontramos.

> **Status de verificação.** O modo **cabo USB** foi testado ponta a ponta. Os modos **sem cabo**
> (Wi-Fi, depuração sem fio e túnel, seção 5) estão descritos corretamente, mas **não foram testados**
> neste projeto. Se algum falhar, a causa mais provável é a rede (veja a seção 7).

## Sumário

1. [Como as peças se encaixam](#1-como-as-peças-se-encaixam)
2. [O que instalar no computador](#2-o-que-instalar-no-computador)
3. [Configurar o projeto (passo a passo)](#3-configurar-o-projeto-passo-a-passo)
4. [Configurar o celular e conectar pelo cabo USB](#4-configurar-o-celular-e-conectar-pelo-cabo-usb)
5. [Usar sem cabo](#5-usar-sem-cabo)
6. [Rotina do dia a dia](#6-rotina-do-dia-a-dia)
7. [Problemas que já aconteceram e como resolver](#7-problemas-que-já-aconteceram-e-como-resolver)

---

## 1. Como as peças se encaixam

```
┌──────────────── Computador ────────────────┐          ┌──── Celular Android ────┐
│  Docker                                    │          │  APK "Chamada Fácil"    │
│   ├─ emuladores  (Firebase local) 8080,    │          │  (development build)    │
│   │                9099, 9199, painel 4000 │◄── ponte ─┤                         │
│   └─ app         (Metro/Expo)     8081     │          │  carrega o código do    │
│                                            │          │  Metro e fala com os    │
│  adb (ponte USB)                           │          │  emuladores             │
└────────────────────────────────────────────┘          └─────────────────────────┘
```

- **APK:** o aplicativo instalado no celular. Contém os módulos nativos (câmera, GPS e ML Kit do reconhecimento
  facial). É por isso que **não** dá para usar o Expo Go.
- **Metro:** servidor que entrega o código JavaScript ao APK. Alterou `src/`, o app recarrega sozinho.
- **Emuladores:** Firebase de mentira rodando no computador (Auth, Firestore e Storage). Nada vai para a nuvem.
- **Ponte:** o celular precisa alcançar o computador. Pelo **cabo USB** isso é feito com `adb reverse`, que faz o
  `localhost` do celular apontar para o `localhost` do computador. Sem cabo, usa-se a rede (seção 5).

## 2. O que instalar no computador

### 2.1 Windows (recomendado: WSL2)

1. **WSL2 com Ubuntu.** No PowerShell de administrador: `wsl --install`. Reinicie quando pedir.
2. **Docker.** Duas opções:
   - *Docker Desktop* com a integração WSL ligada (*Settings → Resources → WSL integration*), **ou**
   - Docker Engine instalado dentro do Ubuntu.
   Teste no Ubuntu: `docker compose version` (precisa ser Compose v2).
3. **Git** (já vem no Ubuntu: `git --version`).
4. **adb no Windows** *(para o cabo USB)*. No PowerShell (não precisa de administrador):
   ```powershell
   $destino = Join-Path $env:USERPROFILE "android-platform-tools"
   $zip = Join-Path $env:TEMP "platform-tools.zip"
   Invoke-WebRequest -Uri "https://dl.google.com/android/repository/platform-tools-latest-windows.zip" -OutFile $zip -UseBasicParsing
   Expand-Archive -Path $zip -DestinationPath $destino -Force
   ```
   O script `scripts/conectar-usb.sh` procura o `adb.exe` exatamente em
   `C:\Users\SEU_USUARIO\android-platform-tools\platform-tools\`. Se instalar em outro lugar, defina a
   variável `ADB` com o caminho completo do `adb.exe`.

> Por que o adb do **Windows** e não do Ubuntu? O cabo USB é visível apenas para o Windows; o WSL não enxerga o
> aparelho. O script chama o `adb.exe` do Windows de dentro do WSL.

### 2.2 Linux ou macOS

1. **Docker** com Compose v2 e **Git**.
2. **adb:** `sudo apt install adb` (Debian/Ubuntu) ou `brew install android-platform-tools` (macOS).

### 2.3 Espaço e memória

~8 GB livres em disco e **≥ 6 GB de RAM** para o Docker (necessário só para gerar o APK).
No WSL2, para ampliar a memória, crie `%UserProfile%\.wslconfig` com:
```ini
[wsl2]
memory=8GB
```
e rode `wsl --shutdown` no PowerShell (o WSL fecha; abra de novo depois).

## 3. Configurar o projeto (passo a passo)

Todos os comandos abaixo são no terminal **Ubuntu/WSL** (ou Linux/macOS), dentro da pasta do projeto.

**Passo 1. Clonar:**
```bash
git clone git@github.com:gabrielfilippe/Chamada_Facil.git
cd Chamada_Facil
```

**Passo 2. Criar o `.env`:**
```bash
cp .env.example .env
```
O padrão já serve para o cabo USB (`EXPO_PUBLIC_EMULADOR_HOST=localhost`). Não precisa editar nada.
O arquivo `.env` não vai para o git (cada máquina cria o seu).

**Passo 3. Subir os emuladores do Firebase:**
```bash
docker compose up -d emuladores
```
A primeira vez demora (baixa imagem e emuladores). Confirme em <http://localhost:4000>.

**Passo 4. Obter o APK de desenvolvimento** (escolha **uma** das formas):

- **A) Reaproveitar o APK já gerado em outra máquina** *(mais rápido, ~1 minuto)*. Copie o arquivo
  `chamada-facil-dev.apk` (Drive, pen drive, e-mail...) para o celular. O APK **não depende** do computador:
  só traz o "esqueleto" nativo. Se já está instalado no celular, **pule este passo**.
- **B) Gerar um novo** *(~20 min na primeira vez, ~5 min depois)*:
  ```bash
  docker compose --profile apk build apk
  docker compose --profile apk run --rm apk
  ```
  O arquivo sai em `build/chamada-facil-dev.apk`. Se der erro de memória (`Gradle build daemon disappeared`),
  veja a seção 7.

Instale no celular abrindo o arquivo (permita *fontes desconhecidas* se o Android pedir) ou, com o cabo
conectado e a depuração USB ligada (seção 4): `adb.exe install -r build/chamada-facil-dev.apk`.

> Só precisa **gerar um APK novo** quando mudar uma dependência nativa (câmera, localização, ML Kit...).
> Mudanças em `src/` **não** exigem APK novo.

**Passo 5. Subir o Metro:**
```bash
docker compose up app
```
Deixe esse terminal aberto. Aparece um QR code (ele não é necessário no modo cabo).

Os passos 3 e 5 podem ser feitos em segundo plano com `-d`; para ver o log: `docker compose logs -f app`.

## 4. Configurar o celular e conectar pelo cabo USB

**4.1 Ativar a Depuração USB (uma única vez):**

1. *Configurações → Sobre o telefone* → toque **7 vezes** em *Número da versão* (Samsung: *Informações do
   software → Número de compilação*; Xiaomi: *Versão do MIUI/HyperOS*). Informe o PIN se pedir.
2. *Configurações → Opções do desenvolvedor* (em Samsung fica no fim da lista; em Motorola/Pixel: *Sistema →
   Opções do desenvolvedor*) → ligue **Depuração USB**.
3. Xiaomi: ligue também *Depuração USB (configurações de segurança)* e *Instalar via USB*.

**4.2 Conectar:**

1. Ligue o celular ao computador com um **cabo que transfira dados** (alguns só carregam). Se o celular
   perguntar o modo, escolha *Transferência de arquivos*.
2. No terminal do projeto:
   ```bash
   sh scripts/conectar-usb.sh
   ```
3. Na primeira vez o celular mostra **"Permitir depuração USB?"**. Marque *Sempre permitir* e toque em
   **Permitir**. Rode o script de novo. O resultado esperado é:
   ```
   Celular conectado pelo cabo. Portas liberadas: 8081 8080 9099 9199
   ```
4. No celular, abra o app **Chamada Fácil**, toque em **Enter URL manually**, digite
   `http://localhost:8081` e **Connect**.

Pronto. O script faz `adb reverse` das 4 portas (Metro e emuladores). **Rode-o de novo sempre que o cabo for
desconectado ou o celular reiniciar.**

> Se o script disser `unauthorized`: o aviso do passo 3 ainda não foi aceito. Se não aparecer, em *Opções do
> desenvolvedor* toque em *Revogar autorizações de depuração USB* e reconecte o cabo.

## 5. Usar sem cabo

Sem cabo, o celular precisa alcançar o computador **pela rede**. Há 3 caminhos; comece pelo mais simples.

### 5.1 Wi-Fi direto (rede doméstica comum)

Funciona quando computador e celular estão na **mesma rede** e o roteador não bloqueia a conversa entre eles.

1. Descubra o IP do computador:

   | Sistema | Comando |
   |---------|---------|
   | Windows (PowerShell) | `ipconfig` e leia *Endereço IPv4* do adaptador ativo (Ethernet ou Wi-Fi) |
   | Linux | `hostname -I \| cut -d' ' -f1` |
   | macOS | `ipconfig getifaddr en0` |

2. No `.env`, troque `EXPO_PUBLIC_EMULADOR_HOST=localhost` pelo IP (ex.: `192.168.0.10`) e reinicie o Metro:
   ```bash
   docker compose stop app && docker compose up app
   ```
3. No celular (Wi-Fi ligado, dados móveis desligados), teste no navegador
   `http://SEU_IP:8081/status`. Deve mostrar `packager-status:running`.
4. No app, leia o QR code (ou *Enter URL manually* → `http://SEU_IP:8081`).

**No Windows com WSL2 isso não funciona direto**, porque o WSL fica atrás de uma rede interna. Escolha um:

- **Modo espelhado** *(mais simples, Windows 11 22H2+ e WSL 2.0+)*. Crie `%UserProfile%\.wslconfig`:
  ```ini
  [wsl2]
  networkingMode=mirrored
  ```
  Rode `wsl --shutdown` no **PowerShell do Windows** (não dentro do WSL), abra o WSL de novo e suba os serviços.
  Depois libere as portas no firewall (PowerShell de administrador):
  ```powershell
  New-NetFirewallRule -DisplayName "Chamada Facil" -Direction Inbound -Protocol TCP -LocalPort 8081,8080,9099,9199 -Action Allow
  Set-NetFirewallHyperVVMSetting -Name '{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}' -DefaultInboundAction Allow
  ```
- **Ponte de portas** *(sem reiniciar o WSL)*. No PowerShell de administrador, primeiro `wsl hostname -I`.
  **Use somente o PRIMEIRO número** (o IP `eth0`, ex.: `172.17.x.x`). Os demais (`172.18.0.1`, `172.19.0.1`...)
  são redes internas do Docker e **não funcionam**. Depois:
  ```powershell
  netsh interface portproxy reset
  netsh interface portproxy add v4tov4 listenport=8081 listenaddress=0.0.0.0 connectport=8081 connectaddress=IP_DO_WSL
  netsh interface portproxy add v4tov4 listenport=8080 listenaddress=0.0.0.0 connectport=8080 connectaddress=IP_DO_WSL
  netsh interface portproxy add v4tov4 listenport=9099 listenaddress=0.0.0.0 connectport=9099 connectaddress=IP_DO_WSL
  netsh interface portproxy add v4tov4 listenport=9199 listenaddress=0.0.0.0 connectport=9199 connectaddress=IP_DO_WSL
  ```
  O IP do WSL **muda a cada reinício**: refaça este passo quando acontecer. Libere o firewall como no item
  anterior (as duas linhas).

Se o teste do passo 3 falhar mesmo com tudo certo, o roteador provavelmente isola os aparelhos
(*AP/Client Isolation*) ou o celular está em outra sub-rede. Vá para 5.2 ou 5.3.

### 5.2 Depuração sem fio (Android 11 ou superior)

Mantém o mesmo `adb reverse` do cabo, mas sobre o Wi-Fi. Exige que o computador alcance o celular na rede,
então **pode sofrer do mesmo bloqueio do roteador** do item 5.1.

1. No celular: *Opções do desenvolvedor → Depuração por Wi-Fi* → ligar. Toque em **Parear dispositivo com
   código de pareamento**: aparecem um `IP:PORTA` e um código de 6 dígitos.
2. No computador (Windows: PowerShell; Linux/macOS: terminal), pareie **uma única vez**:
   ```powershell
   & "$env:USERPROFILE\android-platform-tools\platform-tools\adb.exe" pair IP:PORTA_DE_PAREAMENTO
   ```
   Digite o código quando pedir.
3. Na tela principal de *Depuração por Wi-Fi* aparece outro `IP:PORTA` (porta diferente). Conecte:
   ```powershell
   & "$env:USERPROFILE\android-platform-tools\platform-tools\adb.exe" connect IP:PORTA
   ```
4. No terminal do projeto: `sh scripts/conectar-usb.sh` e abra `http://localhost:8081` no app.

Se o cabo também estiver ligado, o adb enxerga **dois** aparelhos e o script falha. Desconecte um deles
(`adb disconnect` para o sem fio).

### 5.3 Túnel + Firebase na nuvem (funciona em qualquer rede)

O app deixa de depender do computador e da rede local, mas **passa a usar um projeto Firebase real** (os
emuladores só existem no seu computador). Exige conta no Expo e um projeto no Firebase.

1. Crie uma conta gratuita em <https://expo.dev> e gere um token (*Account settings → Access tokens*).
2. No console do Firebase (<https://console.firebase.google.com>), crie um projeto e ative **Authentication**
   (e-mail/senha), **Firestore** e **Storage**. O Storage em projetos novos pode exigir o plano pago
   *Blaze* (tem cota gratuita); confira no console.
3. Registre um app **Web** no projeto e copie as chaves para o `.env`:
   ```env
   EXPO_PUBLIC_USAR_EMULADORES=false
   EXPO_PUBLIC_FIREBASE_API_KEY=...
   # demais EXPO_PUBLIC_FIREBASE_* do console
   ```
4. Publique as regras de segurança (sem elas **qualquer pessoa** acessa os dados):
   ```bash
   docker compose run --rm testes sh -c "firebase login --no-localhost && firebase deploy --only firestore:rules,storage --project SEU_PROJECT_ID"
   ```
5. Suba o Metro com túnel (o token evita o login interativo):
   ```bash
   EXPO_TOKEN=seu_token docker compose run --rm --service-ports -e EXPO_TOKEN app npx expo start --dev-client --tunnel
   ```
   Na primeira vez o Expo pede para instalar o `@expo/ngrok`; responda **Y**. O QR code que aparece funciona de
   qualquer rede (Wi-Fi diferente, dados móveis).
6. No app, leia o QR code.

> Esse modo não foi testado neste projeto; trate o passo 5 como ponto de partida e consulte
> <https://docs.expo.dev/more/expo-cli/#tunneling>.

## 6. Rotina do dia a dia

```bash
docker compose up -d emuladores     # Firebase local
docker compose up app               # Metro (deixe aberto)
sh scripts/conectar-usb.sh          # cabo ligado -> ponte do celular
# no celular: abrir o app e conectar em http://localhost:8081
```

Parar tudo: `docker compose down` (mantém os dados dos emuladores) ou `docker compose down -v` (apaga tudo).
Rodar os testes: `docker compose run --rm testes`.

## 7. Problemas que já aconteceram e como resolver

| Sintoma | Causa e solução |
|---------|-----------------|
| Celular: *"não é possível acessar o site"* pelo IP | O celular não alcança o computador (WSL em rede interna, firewall ou isolamento do roteador). Use o **cabo USB** (seção 4). |
| `netsh ... connectaddress=172.18.0.1` não funciona | Foi usado o IP errado do `wsl hostname -I`. Só o **primeiro** número vale (`eth0`, ex.: `172.17.x.x`). |
| Script: `unauthorized` | Falta aceitar **"Permitir depuração USB?"** no celular. Se não aparecer: *Revogar autorizações de depuração USB* e reconectar o cabo. |
| Script: `adb não encontrado` | Instale o adb (seção 2) ou defina `ADB=/caminho/do/adb.exe`. |
| Script: nenhum aparelho / `more than one device` | Cabo só de carga, depuração desligada, ou aparelho USB **e** sem fio conectados ao mesmo tempo. |
| `Gradle build daemon disappeared unexpectedly` (APK) | Falta de memória. Libere ≥ 6 GB ao Docker (`.wslconfig`) ou use `docker compose --profile apk run --rm -e NUCLEOS=2 apk`. |
| `Unable to find package 'platforms;android-37'` | O pacote se chama `platforms;android-37.0` (já corrigido no `docker/apk.Dockerfile`). |
| `firebase-tools no longer supports Java version before 21` | Imagem antiga: `docker compose build --no-cache`. |
| `Refused to load personal environment variables ... REACT_NATIVE_PACKAGER_HOSTNAME` | Essa variável não pode ficar no `.env`; o `docker-compose.yml` já a define. |
| Arquivos (`app.json`, `android/`, `build/`) pertencem ao `root` | Foi rodado `expo prebuild` ou o APK dentro do Docker com a pasta montada. Corrija com `sudo chown -R $USER .`. **Não** rode `expo prebuild` no serviço `app`: use o serviço `apk`. |
| `permission-denied` ao salvar | Regras mudaram e os emuladores não reiniciaram: `docker compose restart emuladores`. |
| Check-in: *"Localização simulada detectada"* | App de GPS falso ativo no Android. Desative-o nas Opções do desenvolvedor. |
