# syntax=docker/dockerfile:1

# Node comes from the version in .nvmrc, so the image can't drift from it. A
# FROM line can't read a file, so this stage installs the official binaries.
FROM debian:trixie-slim AS node
ARG TARGETARCH
ARG DEBIAN_FRONTEND=noninteractive
RUN apt-get update \
  && apt-get install --yes --no-install-recommends ca-certificates curl xz-utils \
  && rm -rf /var/lib/apt/lists/*
COPY .nvmrc /tmp/.nvmrc
RUN set -eu; \
  version="v$(tr -d '[:space:]' < /tmp/.nvmrc)"; \
  case "$TARGETARCH" in \
    amd64) arch=x64 ;; \
    arm64) arch=arm64 ;; \
    *) echo "Unsupported architecture: $TARGETARCH" >&2; exit 1 ;; \
  esac; \
  file="node-$version-linux-$arch.tar.xz"; \
  cd /tmp; \
  curl --fail --silent --show-error --location --remote-name "https://nodejs.org/dist/$version/$file"; \
  curl --fail --silent --show-error --location --remote-name "https://nodejs.org/dist/$version/SHASUMS256.txt"; \
  grep " $file\$" SHASUMS256.txt | sha256sum --check -; \
  mkdir /opt/node; \
  tar --extract --xz --file "$file" --directory /opt/node --strip-components=1 --no-same-owner; \
  rm -r "$file" SHASUMS256.txt /opt/node/include /opt/node/share /opt/node/*.md

FROM debian:trixie-slim AS base
ARG DEBIAN_FRONTEND=noninteractive
RUN apt-get update \
  && apt-get install --yes --no-install-recommends libatomic1 \
  && rm -rf /var/lib/apt/lists/*
COPY --from=node /opt/node /opt/node
ENV PATH=/opt/node/bin:$PATH
WORKDIR /app

FROM base AS build
# The Prisma CLI's schema engine needs OpenSSL to run migrations.
RUN apt-get update \
  && apt-get install --yes --no-install-recommends ca-certificates openssl \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci
COPY . .
ARG DB_CONNECTION_STRING
RUN npx prisma migrate deploy && npm run build
RUN npm prune --omit=dev && rm -rf .next/cache

FROM base AS runtime
ENV NODE_ENV=production
RUN useradd --system --create-home --uid 1001 nextjs
COPY --from=build --chown=nextjs:nextjs /app/package.json /app/next.config.js ./
COPY --from=build --chown=nextjs:nextjs /app/public ./public
COPY --from=build --chown=nextjs:nextjs /app/node_modules ./node_modules
COPY --from=build --chown=nextjs:nextjs /app/.next ./.next
USER nextjs
EXPOSE 3000
CMD ["npm", "start"]
