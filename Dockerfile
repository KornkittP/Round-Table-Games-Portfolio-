FROM oven/bun:1.4.5 AS bun

FROM node:22-bookworm-slim AS workspace
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app
COPY package.json bun.lock tsconfig.base.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/database/package.json packages/database/package.json
RUN bun install --frozen-lockfile
COPY packages/database packages/database
COPY apps/api apps/api

FROM workspace AS api
ENV NODE_ENV=production PORT=8080
USER node
CMD ["bun", "apps/api/src/index.ts"]

FROM workspace AS web
COPY --chown=node:node apps/web apps/web
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
ENV NODE_ENV=production PORT=8080 NEXT_TELEMETRY_DISABLED=1
WORKDIR /app/apps/web
RUN bun run build
RUN chown -R node:node .next
USER node
CMD ["bun", "run", "start", "--hostname", "0.0.0.0"]
