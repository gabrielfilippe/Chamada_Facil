# Configurar e rodar o Chamada Fácil (com ou sem cabo)

Guia completo, do zero. Foi escrito a partir do que realmente funcionou: Windows nativo e Windows + WSL2,
Docker, celular Android, **cabo USB** e **sem cabo via Tailscale**.

> **Status de verificação**
> - **Cabo USB:** testado ponta a ponta.
> - **Sem cabo com Tailscale (seção 5):** testado ponta a ponta no Windows com Docker Desktop. É o caminho recomendado.
> - **Wi-Fi direto (seção 6.1):** o PC respondeu corretamente, mas o celular não alcançou o PC na rede de teste
>   (provável *isolamento de clientes* do roteador). Pode funcionar na sua rede; teste antes de insistir.
> - **Depuração sem fio e WSL com Tailscale dentro do WSL (seção 6):** descritos, **não testados**.

## Sumário

1. [Como as peças se encaixam (leia isto primeiro)](#1-como-as-peças-se-encaixam-leia-isto-primeiro)
2. [O que instalar](#2-o-que-instalar)
3. [Configurar o projeto](#3-configurar-o-projeto)
4. [Conectar pelo cabo USB](#4-conectar-pelo-cabo-usb)
5. [Conectar SEM cabo (Tailscale)](#5-conectar-sem-cabo-tailscale)
6. [Outras formas sem cabo](#6-outras-formas-sem-cabo)
7. [Rotina do dia a dia](#7-rotina-do-dia-a-dia)
8. [Problemas que já aconteceram](#8-problemas-que-já-aconteceram)

---

## 1. Como as peças se encaixam (leia isto primeiro)

```
┌──────────────── Computador ────────────────┐          ┌──── Celular Android ────┐
│  Docker                                    │          │  APK "Chamada Fácil"    │
│   ├─ emuladores  (Firebase local) 8080,    │◄─ cabo ──┤  (build de debug)       │
│   │                9099, 9199, painel 4000 │   ou     │                         │
│   └─ app         (Metro/Expo)     8081     │◄─ rede ──┤  baixa o código do      │
│                                            │          │  Metro e fala com os    │
└────────────────────────────────────────────┘          │  emuladores             │
                                                        └─────────────────────────┘
```

- **APK:** o aplicativo instalado no celular. Traz os módulos nativos (câmera, GPS e ML Kit do reconhecimento
  facial), por isso **não** dá para usar o Expo Go.
- **Metro:** servidor que entrega o código JavaScript ao APK. Alterou `src/`, o app recarrega sozinho.
- **Emuladores:** Firebase de mentira no computador (Auth, Firestore e Storage). Nada vai para a nuvem.

### Pontos que confundem (e que já nos custaram tempo)

1. **O APK é um build de debug comum do React Native, não um "dev client" do Expo.** O projeto **não** tem o
   pacote `expo-dev-client`. Por isso o app **não tem** tela *"Enter URL manually"* nem leitor de QR code.
2. **O app sempre procura o Metro em `localhost:8081`.** Com o cabo isso funciona porque o `adb reverse` faz o
   `localhost` do celular chegar ao computador. **Sem cabo, o `localhost` não leva a lugar nenhum**: o app mostra
   a tela vermelha **"Unable to load script"**. A solução é informar o endereço do computador no **menu de
   desenvolvedor** do app (seção 5, passo 8).
3. **`EXPO_PUBLIC_EMULADOR_HOST` (no `.env`) cuida só dos emuladores do Firebase**, e a tela do Metro é outra
   configuração (a do menu de desenvolvedor). Os dois precisam apontar para o mesmo endereço do computador.

## 2. O que instalar

### 2.1 Windows (nativo, com Docker Desktop)

1. **Docker Desktop** (<https://www.docker.com/products/docker-desktop>). Abra-o e espere o ícone ficar verde.
   Teste: `docker compose version` (precisa ser Compose v2).
2. **Git.**
3. **adb** *(só para o cabo USB)*. No PowerShell:
   ```powershell
   $destino = Join-Path $env:USERPROFILE "android-platform-tools"
   $zip = Join-Path $env:TEMP "platform-tools.zip"
   Invoke-WebRequest -Uri "https://dl.google.com/android/repository/platform-tools-latest-windows.zip" -OutFile $zip -UseBasicParsing
   Expand-Archive -Path $zip -DestinationPath $destino -Force
   ```
   Fica em `C:\Users\SEU_USUARIO\android-platform-tools\platform-tools\adb.exe`.
4. **Tailscale** *(só para o modo sem cabo)*: <https://tailscale.com/download>, no PC e no celular.

### 2.2 Windows + WSL2 (Ubuntu)

1. **WSL2:** no PowerShell de administrador, `wsl --install`, e reinicie.
2. **Docker:** Docker Desktop com *Settings → Resources → WSL integration* ligado, **ou** Docker Engine dentro do
   Ubuntu. Teste no Ubuntu: `docker compose version`.
3. **adb no Windows**, igual ao item 3 acima. O cabo USB só é visível para o Windows: o script
   `scripts/conectar-usb.sh` chama o `adb.exe` do Windows de dentro do WSL.
4. **Tailscale no Windows** *(modo sem cabo)*, mais a observação da seção 6.2 sobre o WSL.

> **Docker Desktop vs Docker Engine no WSL.** Com Docker Desktop, as portas dos contêineres ficam disponíveis
> no IP do Windows (e portanto no IP do Tailscale). Com Docker Engine **dentro** do WSL em modo NAT elas **não**
> ficam, e é preciso a seção 6.2.

### 2.3 Linux ou macOS

Docker com Compose v2, Git e adb (`sudo apt install adb` ou `brew install android-platform-tools`).
Tailscale: <https://tailscale.com/download>.

### 2.4 Celular Android

- **Depuração USB** *(só para instalar o APK por cabo e para o modo cabo)*: *Configurações → Sobre o telefone* →
  toque **7 vezes** em *Número da versão* (Xiaomi/POCO: *Versão do MIUI/HyperOS*). Depois *Opções do
  desenvolvedor → Depuração USB*. Xiaomi/POCO: ligue também *Depuração USB (configurações de segurança)* e
  *Instalar via USB*.
- Para o **menu de desenvolvedor do app** basta chacoalhar o celular (seção 5, passo 8).

### 2.5 Espaço e memória

~8 GB livres e **≥ 6 GB de RAM** para o Docker (só na hora de gerar o APK). No WSL2, para ampliar, crie
`%UserProfile%\.wslconfig` com `[wsl2]` e `memory=8GB`, e rode `wsl --shutdown`.

## 3. Configurar o projeto

**Passo 1. Clonar:**
```bash
git clone git@github.com:gabrielfilippe/Chamada_Facil.git
cd Chamada_Facil
```

**Passo 2. Criar o `.env`:**
```bash
cp .env.example .env
```
No PowerShell: `Copy-Item .env.example .env`. O padrão (`EXPO_PUBLIC_EMULADOR_HOST=localhost`) serve para o
**cabo**. Para o modo sem cabo, troque pelo IP do Tailscale (seção 5). O `.env` **não vai para o git**: cada
máquina tem o seu.

**Passo 3. Subir os emuladores:**
```bash
docker compose up -d emuladores
```
Confirme em <http://localhost:4000> (Authentication, Firestore e Storage ligados).

**Passo 4. Obter o APK** (escolha **uma** forma):

- **A) Reaproveitar um APK já gerado** *(~1 minuto)*: copie `chamada-facil-dev.apk` para o celular (Drive, e-mail,
  pen drive). Ele **não depende do computador**. Se já está instalado, pule.
- **B) Gerar um novo** *(~20 min na primeira vez, ~5 min depois)*:
  ```bash
  docker compose --profile apk build apk
  docker compose --profile apk run --rm apk
  ```
  Sai em `build/chamada-facil-dev.apk`. Erro de memória: veja a seção 8.

Instale abrindo o arquivo no celular (permita *fontes desconhecidas*) ou, com cabo e depuração USB:
`adb install -r build/chamada-facil-dev.apk`.

> Só gere um APK novo se mudar uma dependência **nativa** (câmera, localização, ML Kit...). Mudanças em `src/` não
> exigem.

**Passo 5. Subir o Metro:**
```bash
docker compose up app
```
Deixe o terminal aberto. O QR code que aparece **não serve** para este APK (veja a seção 1).

## 4. Conectar pelo cabo USB

1. Ligue o celular ao computador com um cabo que **transfira dados**.
2. No celular, aceite **"Permitir depuração USB?"** (marque *Sempre permitir*).
3. No terminal do projeto (Linux/WSL):
   ```bash
   sh scripts/conectar-usb.sh
   ```
   Esperado: `Celular conectado pelo cabo. Portas liberadas: 8081 8080 9099 9199`.
   No Windows nativo, sem WSL, rode o equivalente no PowerShell:
   ```powershell
   $adb = "$env:USERPROFILE\android-platform-tools\platform-tools\adb.exe"
   foreach ($p in 8081,8080,9099,9199) { & $adb reverse "tcp:$p" "tcp:$p" }
   ```
4. Com `EXPO_PUBLIC_EMULADOR_HOST=localhost` no `.env`, abra o app **Chamada Fácil**. Ele encontra o Metro sozinho
   (é o `localhost:8081` que ele já procura).

Rode o passo 3 de novo sempre que o cabo for desconectado ou o celular reiniciar.

## 5. Conectar SEM cabo (Tailscale)

O Tailscale cria uma rede privada só entre os seus aparelhos. Cada um ganha um IP fixo `100.x.x.x`, e eles se
enxergam por ele em **qualquer rede** (Wi-Fi diferente, dados móveis, rede com isolamento de clientes), sem mexer
no roteador. É grátis para uso pessoal. Este foi o caminho que funcionou.

**Passo 1. Instalar e entrar nos dois aparelhos, com a MESMA conta.**
- PC: instale o Tailscale. Clique no ícone da bandeja (perto do relógio) → **Log in** → autorize no navegador.
  Estar logado no navegador **não basta**: o programa instalado precisa fazer o próprio login.
- Celular: instale o app do Tailscale, entre com a mesma conta, aceite o pedido de VPN do Android e deixe a chave
  **ligada**.

**Passo 2. Conferir e descobrir o IP do PC** (PowerShell):
```powershell
& "C:\Program Files\Tailscale\tailscale.exe" ip -4
& "C:\Program Files\Tailscale\tailscale.exe" status
```
O primeiro comando mostra o IP `100.x.x.x` do PC. O segundo deve listar o PC e o celular. Se aparecer
`NeedsLogin` / `Logged out`, o login do passo 1 não foi concluído no PC. No Linux/macOS: `tailscale ip -4`.

**Passo 3. Apontar o `.env` para esse IP:**
```env
EXPO_PUBLIC_EMULADOR_HOST=100.x.x.x
```

**Passo 4. Garantir a rede do Windows como Privada e liberar as portas** *(PowerShell como administrador, uma
única vez)*. O Tailscale costuma dispensar isso, mas se algo falhar, estes dois comandos eliminam o firewall como
suspeito:
```powershell
New-NetFirewallRule -DisplayName "Chamada Facil" -Direction Inbound -Protocol TCP -LocalPort 8081,8080,9099,9199 -Action Allow
```
Para trocar uma rede Pública por Privada: `Set-NetConnectionProfile -InterfaceAlias "Wi-Fi" -NetworkCategory Private`.

**Passo 5. Subir (ou recriar) os serviços.** O Metro **embute** as variáveis `EXPO_PUBLIC_*` ao iniciar, então
depois de editar o `.env` é obrigatório recriar:
```bash
docker compose up -d emuladores
docker compose up -d --force-recreate app
```
Para ver o log do Metro: `docker compose logs -f app`.

**Passo 6. Testar no navegador do celular** (Tailscale ligado; dados móveis podem ficar ligados):
```
http://100.x.x.x:8081/status
```
Deve aparecer **`packager-status:running`**. Se não aparecer, o problema é de rede/Tailscale (seção 8). **Não**
adianta abrir o app antes de isso funcionar.

**Passo 7. Abrir o app Chamada Fácil.** Vai aparecer a tela vermelha **"Unable to load script"**, e é o esperado
neste momento: o app ainda procura `localhost:8081`. Toque em **DISMISS**.

**Passo 8. Informar o endereço do Metro no menu de desenvolvedor do app:**
1. **Chacoalhe o celular** para abrir o menu de desenvolvedor.
2. Toque em **Settings** (ou *Dev Settings*) → **Debug server host & port for device**.
3. Digite `100.x.x.x:8081` e confirme.
4. Abra o menu de novo (chacoalhe) e toque em **Reload**.

O app carrega e passa a falar com os emuladores pelo mesmo IP. Pronto. O endereço fica gravado no app: não é
preciso repetir a cada abertura, só se o IP mudar. O IP do Tailscale **não muda**, e funciona também fora de casa.

> Se o menu não abrir ao chacoalhar: em Xiaomi/POCO, *Configurações → Aplicativos → Chamada Fácil → Outras
> permissões → Exibir sobre outros apps* precisa estar permitido. Se ainda assim não abrir, a alternativa
> definitiva é adicionar o `expo-dev-client` e gerar um APK novo (seção 6.4).

## 6. Outras formas sem cabo

### 6.1 Wi-Fi direto (sem Tailscale)

Funciona só se o celular e o computador estiverem na **mesma rede** e o roteador **não** isolar os aparelhos.

1. IP do computador: `ipconfig` (Windows), `hostname -I | cut -d' ' -f1` (Linux), `ipconfig getifaddr en0` (macOS).
2. Ponha-o em `EXPO_PUBLIC_EMULADOR_HOST` no `.env` e recrie o Metro (`docker compose up -d --force-recreate app`).
3. No Windows, rede **Privada** e regra de firewall do passo 4 da seção 5.
4. Teste no navegador do celular: `http://IP:8081/status` (celular no Wi-Fi, dados móveis desligados).
5. Se funcionar, siga o passo 8 da seção 5 usando esse IP.

Se o PC responde localmente em `http://IP:8081/status` mas o celular dá *"não foi possível acessar esse site"*,
o roteador isola os aparelhos (*Isolamento de AP / de clientes* / rede de convidados) ou o celular está em outra
sub-rede (confira se o IP do celular começa igual ao do PC). Desligue o isolamento no painel do roteador (em geral
`192.168.0.1`) ou use o Tailscale.

### 6.2 WSL2 com Docker Engine dentro do WSL

Aqui as portas ficam no IP interno do WSL, não no do Windows. Escolha **um**:

- **Tailscale dentro do WSL** *(não testado)*: o Docker publica as portas em todas as interfaces do WSL,
  inclusive a do Tailscale. Requer systemd no WSL (`/etc/wsl.conf` com `[boot]` e `systemd=true`):
  ```bash
  curl -fsSL https://tailscale.com/install.sh | sh
  sudo tailscale up
  tailscale ip -4
  ```
  Use esse IP no `.env`. (Não use também o Tailscale do Windows na mesma conta com o mesmo nome de máquina.)
- **Modo espelhado** *(Windows 11 22H2+)*: em `%UserProfile%\.wslconfig` ponha `[wsl2]` e
  `networkingMode=mirrored`, rode `wsl --shutdown` no PowerShell e suba tudo de novo. As portas passam a existir
  no IP do Windows (e do Tailscale do Windows). Libere o firewall como na seção 5, passo 4, e:
  ```powershell
  Set-NetFirewallHyperVVMSetting -Name '{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}' -DefaultInboundAction Allow
  ```
- **Ponte de portas** *(sem reiniciar o WSL)*. No PowerShell de administrador, `wsl hostname -I` e use **somente o
  PRIMEIRO número** (o `eth0`, ex.: `172.17.x.x`). Depois, para cada porta de `8081 8080 9099 9199`:
  ```powershell
  netsh interface portproxy add v4tov4 listenport=8081 listenaddress=0.0.0.0 connectport=8081 connectaddress=IP_DO_WSL
  ```
  O IP do WSL **muda a cada reinício**: refaça. Para limpar: `netsh interface portproxy reset`.

### 6.3 Depuração sem fio do Android 11+ *(não testado)*

Mantém o `adb reverse` do modo cabo, mas sobre a rede. Sofre do mesmo bloqueio de roteador do item 6.1.
No celular: *Opções do desenvolvedor → Depuração por Wi-Fi → Parear dispositivo com código*. No computador:
`adb pair IP:PORTA_DE_PAREAMENTO` (digite o código) e `adb connect IP:PORTA`. Depois rode o `adb reverse` da seção 4
e deixe o `.env` com `localhost`. Se o cabo também estiver ligado, o adb vê dois aparelhos: use `adb disconnect`.

### 6.4 Tornar a conexão mais simples (melhoria futura)

Adicionar o `expo-dev-client` ao projeto e gerar um APK novo daria ao app uma tela de *"Enter URL manually"* e
leitura de QR code, dispensando o menu de desenvolvedor. Custo: um rebuild do APK (~5 a 20 min) e reinstalar no
celular.

### 6.5 Usar o app sem o computador ligado

Exige um build de *release* (JavaScript embutido no APK) apontando para um **Firebase real**, já que os
emuladores só existem no computador. Isso não está implementado neste projeto. Para o Firebase real, veja o
README, seção 6.

## 7. Rotina do dia a dia

Com Tailscale (ligado no PC e no celular), depois da configuração da seção 5:

```bash
docker compose up -d emuladores     # Firebase local
docker compose up app               # Metro (deixe aberto)
# no celular: Tailscale ligado -> abrir o app Chamada Fácil
```

Com cabo:

```bash
docker compose up -d emuladores
docker compose up app
sh scripts/conectar-usb.sh          # com o cabo ligado (e .env com localhost)
```

Parar: `docker compose down` (mantém os dados dos emuladores) ou `docker compose down -v` (apaga tudo).
Testes: `docker compose run --rm testes`.

## 8. Problemas que já aconteceram

| Sintoma | Causa e solução |
|---------|-----------------|
| Celular: *"não foi possível acessar esse site"* em `http://IP:8081/status` | O celular não alcança o PC. Confira primeiro no próprio PC: `http://IP:8081/status` deve responder `packager-status:running`. Se responde no PC, o problema é a rede (isolamento do roteador, celular em outra sub-rede, VPN/DNS privado no celular). Use o **Tailscale** (seção 5). Digite `http://` explicitamente, o Chrome pode tentar `https`. |
| `tailscale status` mostra `NeedsLogin` / `Logged out` | O programa do Tailscale no PC não fez login. Ícone da bandeja → **Log in**. Estar logado no navegador não basta. |
| Tela vermelha **"Unable to load script"** (`loadJSBundleFromAssets`) | O app não achou o Metro: está procurando `localhost:8081`. Sem cabo, informe o endereço no menu de desenvolvedor (seção 5, passo 8) e **Reload**. |
| Não existe *"Enter URL manually"* / QR code não funciona | Esperado: o APK não é um dev client do Expo (seção 1). Use o menu de desenvolvedor (chacoalhar). |
| O app abre mas o login falha com `auth/network-request-failed` | O app alcança o Metro mas não os emuladores. Confira `EXPO_PUBLIC_EMULADOR_HOST` no `.env`, **recrie o Metro** (`docker compose up -d --force-recreate app`) e veja se as portas 9099, 8080 e 9199 respondem no mesmo IP. |
| Mudei o `.env` e nada mudou | O Metro embute as variáveis ao iniciar. `docker compose up -d --force-recreate app` e, no celular, **Reload**. |
| `docker: failed to connect to the docker API` / `dockerDesktopLinuxEngine` | O Docker Desktop está fechado. Abra-o e espere o ícone ficar verde. |
| Rede do Windows como **Pública** bloqueia conexões de entrada | `Set-NetConnectionProfile -InterfaceAlias "Wi-Fi" -NetworkCategory Private` (administrador). |
| `netsh ... connectaddress=172.18.0.1` não funciona | IP errado do `wsl hostname -I`. Só o **primeiro** número vale (`eth0`). |
| Script: `unauthorized` | Falta aceitar **"Permitir depuração USB?"** no celular. Se não aparecer: *Revogar autorizações de depuração USB* e reconectar. |
| Script: `adb não encontrado` | Instale o adb (seção 2) ou defina `ADB=/caminho/do/adb.exe`. |
| Script: nenhum aparelho / `more than one device` | Cabo só de carga, depuração desligada, ou aparelho USB **e** sem fio conectados ao mesmo tempo. |
| `Gradle build daemon disappeared unexpectedly` (APK) | Falta de memória. Libere ≥ 6 GB ao Docker (`.wslconfig`) ou use `docker compose --profile apk run --rm -e NUCLEOS=2 apk`. |
| `Unable to find package 'platforms;android-37'` | O pacote se chama `platforms;android-37.0` (já corrigido no `docker/apk.Dockerfile`). |
| `firebase-tools no longer supports Java version before 21` | Imagem antiga: `docker compose build --no-cache`. |
| `Refused to load personal environment variables ... REACT_NATIVE_PACKAGER_HOSTNAME` | Essa variável não pode ficar no `.env`; o `docker-compose.yml` já a define. |
| Arquivos (`app.json`, `android/`, `build/`) pertencem ao `root` | Rodou `expo prebuild` ou o APK dentro do Docker com a pasta montada. `sudo chown -R $USER .`. **Não** rode `expo prebuild` no serviço `app`: use o serviço `apk`. |
| `permission-denied` ao salvar | Regras mudaram e os emuladores não reiniciaram: `docker compose restart emuladores`. |
| Check-in: *"Localização simulada detectada"* | App de GPS falso ativo no Android. Desative-o nas Opções do desenvolvedor. |
