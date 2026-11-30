# Stage 1: Build the TypeScript Discord bot
FROM node:26-bookworm-slim AS bot-builder

WORKDIR /build

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
COPY tsconfig.json ./
COPY app ./app

# Compile directly into /build/dist without an app/src subdirectory
COPY package*.json ./
RUN if ! node -e "const p=require('./package.json'); process.exit(((p.dependencies||{})['better-sqlite3'])?0:1)"; then \
      npm install better-sqlite3; \
    fi && \
    npm ci && \
    npm install --no-save @types/node @types/better-sqlite3

COPY tsconfig.json ./
COPY app/src ./src
RUN node -e 'const fs = require("fs"); \
    const base = fs.existsSync("./tsconfig.json") ? JSON.parse(fs.readFileSync("./tsconfig.json", "utf8")) : {}; \
    const cfg = { \
      extends: "./tsconfig.json", \
      compilerOptions: { \
        ...(base.compilerOptions || {}), \
        rootDir: "./src", \
        outDir: "./dist", \
        skipLibCheck: true \
      }, \
      include: ["src/**/*"], \
      exclude: ["node_modules", "dist", "app"] \
    }; \
    fs.writeFileSync("tsconfig.build.json", JSON.stringify(cfg, null, 2));' && \
    if [ -x ./node_modules/.bin/tsc ]; then \
      ./node_modules/.bin/tsc -p tsconfig.build.json; \
    else \
      npx --yes -p typescript tsc -p tsconfig.build.json; \
    fi

# Point package.json main/start entries to index.js inside dist
RUN node -e 'const fs = require("fs"); \
    const pkg = JSON.parse(fs.readFileSync("package.json", "utf8")); \
    pkg.type = "module"; \
    pkg.main = "index.js"; \
    if (pkg.scripts && pkg.scripts.start) { pkg.scripts.start = "node index.js"; } \
    fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");'

# Append ".js" to relative imports / exports.
RUN node -e 'const fs = require("fs"), path = require("path"); \
    function walk(dir) { \
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) { \
        const full = path.join(dir, entry.name); \
        if (entry.isDirectory()) walk(full); \
        else if (entry.name.endsWith(".js")) { \
          let src = fs.readFileSync(full, "utf8"); \
          src = src.replace(/(from\s+|import\()\s*["'\''](\.[^"'\'']+)["'\'']/g, (m, pre, rel) => { \
            if (/\.(js|mjs|cjs|json)$/.test(rel)) return m; \
            const resolvedFile = path.resolve(path.dirname(full), rel + ".js"); \
            const resolvedIndex = path.resolve(path.dirname(full), rel, "index.js"); \
            const target = fs.existsSync(resolvedFile) ? rel + ".js" : fs.existsSync(resolvedIndex) ? rel + "/index.js" : rel; \
            return `${pre}"${target}"`; \
          }); \
          fs.writeFileSync(full, src, "utf8"); \
        } \
      } \
    } \
    walk("/build/dist");'

# Dedicated step to install node_modules anew and keep production modules inside /build/dist/node_modules
RUN if ! node -e "const p=require('./package.json'); process.exit(((p.dependencies||{})['better-sqlite3'])?0:1)"; then \
      npm install better-sqlite3; \
    fi && \
    npm ci && \
    npm prune --omit=dev && \
    cp -r /build/node_modules /build/dist/node_modules

# Stage 2: Final runtime image for /bot
FROM node:26-bookworm-slim AS runtime

WORKDIR /bot
RUN mkdir -p /bot/data

COPY --from=bot-builder /build/package*.json ./
COPY --from=bot-builder /build/dist ./dist
RUN cp -r /bot/dist/node_modules /bot/node_modules && cp /bot/package.json /bot/dist/package.json

WORKDIR /bot/dist
CMD ["node", "/bot/dist/index.js"]