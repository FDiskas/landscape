# syntax=docker/dockerfile:1
FROM oven/bun:1.4-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

FROM oven/bun:1.4-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    DATA_DIR=/data

RUN apk add --no-cache tini
# Shared scenes, their VR pictures and uploaded previews live here; mount a persistent volume at /data.
RUN mkdir -p /data && chown bun:bun /data

COPY --from=deps /app/node_modules ./node_modules
COPY package.json tsconfig.json bunfig.toml bun-env.d.ts ./
COPY src ./src

# The server bundles the page when it starts. Bundle it here once as well, so that a broken page
# stops the deployment instead of the site.
RUN bun build src/index.html --outdir=/tmp/page-check --target=browser && rm -rf /tmp/page-check

# BUN_PUBLIC_* vars are inlined into the client bundle at startup,
# so they must be present at runtime (set them in Dokploy's Environment tab).

USER bun
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:${PORT}/ || exit 1

# As PID 1, bun ignores SIGTERM and each stop or redeploy waits 10 s for SIGKILL. tini passes the signal on.
ENTRYPOINT ["/sbin/tini", "--"]
# `bun src/index.ts` bundles the HTML/TSX entry on boot (production mode) and serves it.
CMD ["bun", "src/index.ts"]
