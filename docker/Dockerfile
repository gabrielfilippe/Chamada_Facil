# Imagem única de desenvolvimento: Node (Expo/Metro e testes) + Java (21+, exigido pelos emuladores
# do Firebase) + Firebase CLI. Assim ninguém precisa instalar nada além do Docker.
FROM node:22-trixie-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends openjdk-21-jre-headless ca-certificates git \
    && rm -rf /var/lib/apt/lists/*

RUN npm install -g firebase-tools@latest

WORKDIR /app

# Copiamos só os manifestos antes do código para o Docker reaproveitar o cache das dependências.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# 8081 Metro (Expo) | 4000 painel dos emuladores | 8080 Firestore | 9099 Auth | 9199 Storage
EXPOSE 8081 4000 8080 9099 9199
