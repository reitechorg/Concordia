FROM --platform=$TARGETOS/$TARGETARCH node:24-alpine

LABEL org.opencontainers.image.source=https://github.com/reitechorg/Concordia

RUN         apk add --update --no-cache ca-certificates curl ffmpeg git openssl sqlite tar tzdata \
	&& adduser -D -h /home/container container

RUN corepack disable

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN npm install -g pnpm

ENV FILE_PATH=/home/container

COPY . /app
COPY ./deploy/helkor/entrypoint.sh /entrypoint.sh

WORKDIR /app
RUN rm -rf .env node_modules
RUN pnpm install --frozen-lockfile
RUN pnpm prisma generate

USER        container
ENV         USER=container HOME=/home/container DISABLE_AUTO_UPDATE=true


CMD [ "/bin/ash", "/entrypoint.sh" ]
