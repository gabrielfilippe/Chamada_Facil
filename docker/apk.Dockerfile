# Gera o APK do "development build" (cliente de desenvolvimento do Expo) sem precisar instalar
# Android Studio. O resultado é um APK que você instala no celular e que se conecta ao Metro.
FROM node:22-trixie-slim

ENV ANDROID_HOME=/opt/android-sdk
ENV ANDROID_SDK_ROOT=/opt/android-sdk
ENV PATH=$PATH:/opt/android-sdk/cmdline-tools/latest/bin:/opt/android-sdk/platform-tools

RUN apt-get update \
    && apt-get install -y --no-install-recommends openjdk-21-jdk-headless unzip curl ca-certificates git \
    && rm -rf /var/lib/apt/lists/*

# Ferramentas de linha de comando do Android SDK + as versões que o React Native 0.88 pede.
RUN mkdir -p $ANDROID_HOME/cmdline-tools \
    && curl -fsSL -o /tmp/cmdline-tools.zip https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip \
    && unzip -q /tmp/cmdline-tools.zip -d $ANDROID_HOME/cmdline-tools \
    && mv $ANDROID_HOME/cmdline-tools/cmdline-tools $ANDROID_HOME/cmdline-tools/latest \
    && rm /tmp/cmdline-tools.zip \
    && yes | sdkmanager --licenses >/dev/null \
    && sdkmanager "platform-tools" "platforms;android-37.0" "build-tools;37.0.0" "ndk;27.1.12297006"

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .

# Por padrão compila só para celulares ARM (a maioria dos aparelhos reais), o que reduz muito o
# tempo de build. Para emulador x86_64 use: ARQUITETURAS=arm64-v8a,x86_64
ENV ARQUITETURAS=arm64-v8a

CMD ["sh", "docker/gerar-apk.sh"]
