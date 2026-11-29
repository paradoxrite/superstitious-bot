# Stage 1: Build the TypeScript Discord bot
FROM node:26-bookworm-slim AS bot-builder

WORKDIR /build

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN if ! node -e "const p=require('./package.json'); process.exit(((p.dependencies||{})['better-sqlite3'])?0:1)"; then \
      npm install better-sqlite3; \
    fi && \
    npm ci

COPY tsconfig.json ./
COPY app ./app
RUN npm run build
RUN npm prune --omit=dev

# Stage 2: Final runtime image for /bot
FROM node:26-bookworm-slim AS runtime

WORKDIR /bot
RUN mkdir -p /bot/data

COPY --from=bot-builder /build/package*.json ./
COPY --from=bot-builder /build/node_modules ./node_modules
COPY --from=bot-builder /build/dist ./dist

CMD ["node", "/bot/dist/app/src/index.js"]