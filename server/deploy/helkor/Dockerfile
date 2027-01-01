FROM node:26-alpine AS base

# Keep in sync with "packageManager" in the root package.json
ARG PNPM_VERSION=12.15.0
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN npm install -g pnpm@${PNPM_VERSION}

FROM base AS build

WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY patches ./patches
COPY core ./core
COPY server ./server

RUN pnpm install --frozen-lockfile --filter concordia-server...

# The Prisma client is generated into core, so core has to be built after it and before deploying
RUN pnpm --filter concordia-server exec prisma generate --no-hints \
	&& pnpm --filter @concordia/core build

RUN pnpm deploy --filter concordia-server --frozen-lockfile /app \
	&& chmod -R a+rX /app

FROM base

LABEL org.opencontainers.image.source=https://github.com/reitechorg/Concordia

RUN         apk add --update --no-cache ca-certificates curl ffmpeg git openssl sqlite tar tzdata \
	&& adduser -D -h /home/container container

ENV FILE_PATH=/home/container

COPY --from=build /app /app
COPY ./server/deploy/helkor/entrypoint.sh /entrypoint.sh

WORKDIR /app

USER        container
ENV         USER=container HOME=/home/container DISABLE_AUTO_UPDATE=true


CMD [ "/bin/ash", "/entrypoint.sh" ]
