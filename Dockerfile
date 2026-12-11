FROM node:20-bookworm-slim AS builder
WORKDIR /app

# Prisma needs OpenSSL in the build image; Debian avoids Alpine's musl/openssl
# mismatch with the generated Prisma engine.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# This repository's npm lockfile currently omits non-host SWC optional packages.
# The Linux SWC binary is present; prevent Next.js 14.2.35 from attempting an
# unnecessary registry lookup and mutating the lockfile during the container build.
ENV NEXT_IGNORE_INCORRECT_LOCKFILE=1
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
# The package's postinstall runs prisma generate, so the schema must exist first.
COPY prisma ./prisma
RUN npm ci --include=optional --no-audit --no-fund

COPY . .
RUN npx prisma generate && npm run build

FROM node:20-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["npm", "start"]
