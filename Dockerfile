# syntax=docker/dockerfile:1.7

# Build context is the repository root (see docker-compose.prod.yml) so the hoisted
# Bun workspace lockfile and @talora/tokens package are available.

FROM oven/bun:1-alpine AS base
WORKDIR /app

# ---------------------------------------------------------------------------
# Dependencies
# ---------------------------------------------------------------------------
FROM base AS deps
COPY package.json bun.lock bunfig.toml ./
COPY web/package.json ./web/package.json
COPY api/package.json ./api/package.json
COPY packages ./packages
RUN bun install --frozen-lockfile --filter @talora/web

# ---------------------------------------------------------------------------
# Build: Next.js standalone output
#
# NEXT_PUBLIC_SITE_URL and API_URL are read while next.config.ts is evaluated, so
# they are build arguments. API_URL only affects the compiled rewrite rule; the
# runtime server-side proxy uses API_INTERNAL_URL, supplied by compose.
# ---------------------------------------------------------------------------
FROM deps AS build
COPY web ./web
WORKDIR /app/web

ARG NEXT_PUBLIC_SITE_URL=https://talora.community
ARG API_URL=http://api:4000
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    API_URL=$API_URL \
    NEXT_TELEMETRY_DISABLED=1

RUN bun run build

# ---------------------------------------------------------------------------
# Runtime
# ---------------------------------------------------------------------------
FROM node:22-alpine AS runner
WORKDIR /app

RUN apk add --no-cache dumb-init \
  && addgroup -S -g 1001 nodejs \
  && adduser -S -u 1001 -G nodejs nextjs

ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1

# outputFileTracingRoot is the workspace root, so standalone contains
# web/server.js plus the traced node_modules and workspace packages.
COPY --from=build --chown=nextjs:nodejs /app/web/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/web/.next/static ./web/.next/static
COPY --from=build --chown=nextjs:nodejs /app/web/public ./web/public

# ISR/route cache needs a writable directory when running as the non-root user.
RUN mkdir -p /app/web/.next/cache \
  && chown -R nextjs:nodejs /app/web

USER nextjs
EXPOSE 3000

# Static public asset: proves the Node server is accepting requests without
# depending on the API or triggering a page render.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/brand/hero-gateway.png').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "web/server.js"]
