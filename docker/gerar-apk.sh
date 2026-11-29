#!/bin/sh
# Gera o APK de desenvolvimento. Limitamos os núcleos usados porque a compilação C++ (CMake/Ninja)
# abre um processo por núcleo e, em máquinas com pouca memória, o Linux mata o Gradle (OOM).
# O Kotlin roda dentro do processo do Gradle (in-process) para termos uma JVM só em vez de duas.
# Recomendado: pelo menos 6 GB de RAM livres para o Docker.
# Ajuste com: docker compose --profile apk run --rm -e NUCLEOS=8 apk
set -e

NUCLEOS="${NUCLEOS:-3}"
TOTAL="$(nproc)"
if [ "$NUCLEOS" -gt "$TOTAL" ]; then
  NUCLEOS="$TOTAL"
fi
LIMITE=$((NUCLEOS - 1))

npx expo prebuild --platform android --clean --no-install

cd android
taskset -c "0-$LIMITE" ./gradlew assembleDebug \
  -PreactNativeArchitectures="$ARQUITETURAS" \
  --no-daemon --max-workers="$NUCLEOS" \
  -Dorg.gradle.jvmargs="-Xmx2560m -XX:MaxMetaspaceSize=512m" \
  -Pkotlin.compiler.execution.strategy=in-process

mkdir -p /saida
cp app/build/outputs/apk/debug/app-debug.apk /saida/chamada-facil-dev.apk
echo "APK gerado em build/chamada-facil-dev.apk"
