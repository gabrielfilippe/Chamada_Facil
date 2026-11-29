#!/bin/sh
# Conecta o celular ao computador pelo cabo USB, sem depender do Wi-Fi ou do roteador.
#
# O `adb reverse` faz o "localhost" do celular apontar para o "localhost" do computador.
# Assim o app instalado acessa o Metro (8081) e os emuladores do Firebase (8080, 9099, 9199)
# como se estivessem rodando no próprio celular. Precisa ser executado de novo sempre que o
# cabo for desconectado ou o celular reiniciar.
#
# Uso: sh scripts/conectar-usb.sh
set -e

PORTAS="8081 8080 9099 9199"

# No WSL o cabo USB só é visível para o Windows, então usamos o adb.exe instalado lá.
encontrar_adb() {
  if [ -n "$ADB" ]; then
    echo "$ADB"
    return
  fi
  if command -v adb >/dev/null 2>&1; then
    echo "adb"
    return
  fi
  usuario_windows="$(powershell.exe -NoProfile -Command '$env:USERNAME' 2>/dev/null | tr -d '\r')"
  caminho_windows="/mnt/c/Users/$usuario_windows/android-platform-tools/platform-tools/adb.exe"
  if [ -x "$caminho_windows" ]; then
    echo "$caminho_windows"
    return
  fi
  echo ""
}

ADB_ENCONTRADO="$(encontrar_adb)"
if [ -z "$ADB_ENCONTRADO" ]; then
  echo "adb não encontrado. Siga a seção 'Conectar pelo cabo USB' do README para instalar."
  exit 1
fi

ESTADO="$("$ADB_ENCONTRADO" get-state 2>/dev/null | tr -d '\r' || true)"
if [ "$ESTADO" != "device" ]; then
  echo "Nenhum celular autorizado. Confira o cabo, a Depuração USB e aceite o aviso"
  echo "'Permitir depuração USB?' na tela do celular. Depois rode este script de novo."
  "$ADB_ENCONTRADO" devices
  exit 1
fi

for porta in $PORTAS; do
  "$ADB_ENCONTRADO" reverse "tcp:$porta" "tcp:$porta" >/dev/null
done

echo "Celular conectado pelo cabo. Portas liberadas: $PORTAS"
echo "Agora abra o app Chamada Fácil no celular e entre em: http://localhost:8081"
