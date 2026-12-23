FROM node:24-bookworm-slim AS base

WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/*

FROM base AS package-manager
RUN npm install --global pnpm@12.23.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

FROM package-manager AS dependencies
RUN pnpm install --frozen-lockfile

FROM dependencies AS migration
COPY prisma ./prisma
COPY prisma7.config.ts ./
USER node
CMD ["pnpm", "db:migrate"]

FROM dependencies AS build
COPY nest-cli.json tsconfig.json tsconfig.build.json prisma7.config.ts ./
COPY prisma ./prisma
COPY src ./src
RUN pnpm db:generate && pnpm build

FROM package-manager AS production-dependencies
RUN pnpm install --prod --frozen-lockfile

FROM base AS runtime
ENV NODE_ENV=production
ENV APPLICATION_API_PORT=8000

COPY --from=production-dependencies /app/package.json ./
COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

USER node
EXPOSE 8000
CMD ["node", "dist/main.js"]
