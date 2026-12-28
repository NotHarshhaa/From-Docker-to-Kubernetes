/**
 * Pure generators behind the Dockerfile & Compose tool.
 * Kept free of Vue so the output can be linted and tested on its own.
 */

export type Language = 'node' | 'python' | 'go' | 'rust' | 'java' | 'static';
export type Flavor = 'alpine' | 'slim' | 'distroless';
export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';
export type Database = 'none' | 'postgres' | 'mysql' | 'redis';

export interface GeneratorOptions {
  lang: Language;
  port: number;
  flavor: Flavor;
  pm: PackageManager;
  db: Database;
  multiStage: boolean;
  nonRoot: boolean;
  healthcheck: boolean;
  layerCache: boolean;
}

/** Base images that actually exist (and work) for each stack. */
export const FLAVORS_BY_LANGUAGE: Record<Language, Flavor[]> = {
  node: ['alpine', 'slim', 'distroless'],
  python: ['alpine', 'slim'],
  go: ['alpine', 'slim', 'distroless'],
  rust: ['alpine', 'slim', 'distroless'],
  java: ['alpine', 'slim', 'distroless'],
  static: ['alpine', 'slim'],
};

const HEALTH_FLAGS = '--interval=30s --timeout=3s --start-period=10s --retries=3';

type Line = string | false | undefined;

/** Joins the lines of one block, dropping disabled ones. */
function block(...lines: Line[]): string {
  return lines.filter(Boolean).join('\n');
}

/** Joins blocks with exactly one blank line between them. */
function file(...blocks: Line[]): string {
  return `${blocks.filter(Boolean).join('\n\n')}\n`;
}

export function normalizePort(value: unknown): number {
  const port = Number(value);
  return Number.isInteger(port) && port >= 1 && port <= 65535 ? port : 3000;
}

/** Resolves combinations that cannot work, e.g. distroless without a build stage. */
export function normalizeOptions(options: GeneratorOptions): GeneratorOptions {
  const flavor = FLAVORS_BY_LANGUAGE[options.lang].includes(options.flavor) ? options.flavor : 'alpine';
  return {
    ...options,
    flavor,
    port: normalizePort(options.port),
    // Distroless has no shell or package manager, and a static site has no
    // toolchain at runtime, so both always need a separate build stage.
    multiStage: options.multiStage || flavor === 'distroless' || options.lang === 'static',
  };
}

function createUser(flavor: Flavor): string {
  return flavor === 'alpine'
    ? 'RUN addgroup -S app && adduser -S app -G app'
    : 'RUN groupadd --system app && useradd --system --gid app --create-home app';
}

function shellHealthcheck(flavor: Flavor, port: number, path: string): string {
  const probe = flavor === 'alpine'
    ? `wget -q --spider http://127.0.0.1:${port}${path}`
    : `curl -fsS -o /dev/null http://127.0.0.1:${port}${path}`;
  return `HEALTHCHECK ${HEALTH_FLAGS} \\\n  CMD ${probe} || exit 1`;
}

const DISTROLESS_HEALTH_NOTE = block(
  '# Distroless ships no shell or HTTP client, so HEALTHCHECK is omitted.',
  '# Probe the app from the orchestrator instead (e.g. a Kubernetes livenessProbe).',
);

// --- Node.js (shared by the API and static-site stacks) ---------------------

const NODE_PM = {
  npm: {
    manifests: 'package.json package-lock.json',
    cache: '/root/.npm',
    install: 'npm ci',
    build: 'npm run build --if-present',
    prune: 'npm prune --omit=dev',
  },
  pnpm: {
    manifests: 'package.json pnpm-lock.yaml',
    cache: '/pnpm/store',
    install: 'pnpm install --frozen-lockfile',
    build: 'pnpm run --if-present build',
    prune: 'pnpm prune --prod',
  },
  yarn: {
    // The glob keeps the COPY valid for Yarn 1 projects, which have no .yarnrc.yml.
    manifests: 'package.json yarn.lock .yarnrc.yml*',
    cache: '/yarn',
    install: 'yarn install --frozen-lockfile',
    build: 'yarn run build',
    // Yarn 4 rejects `install --production`; Yarn 1 has no `workspaces focus`.
    prune: [
      'case "$(yarn --version)" in \\',
      '    1.*) yarn install --frozen-lockfile --production --ignore-scripts --prefer-offline ;; \\',
      '    *) yarn workspaces focus -A --production ;; \\',
      '  esac',
    ].join('\n'),
  },
  bun: {
    manifests: 'package.json bun.lock',
    cache: '/root/.bun/install/cache',
    install: 'bun install --frozen-lockfile',
    build: 'bun run build',
    prune: 'rm -rf node_modules && bun install --frozen-lockfile --production',
  },
} satisfies Record<PackageManager, Record<string, string>>;

function nodeImage(pm: PackageManager, flavor: Flavor): string {
  const variant = flavor === 'alpine' ? 'alpine' : 'slim';
  return pm === 'bun' ? `oven/bun:1-${variant}` : `node:22-${variant}`;
}

function nodeBuildSteps(o: GeneratorOptions): string[] {
  const pm = NODE_PM[o.pm];
  const setup = (o.pm === 'pnpm' && block(
    'ENV PNPM_HOME=/pnpm CI=true',
    'RUN corepack enable',
  )) || (o.pm === 'yarn' && block(
    '# Corepack runs the Yarn version set by "packageManager" in package.json.',
    '# Yarn 4 also needs the node-modules linker, because it defaults to Plug\'n\'Play.',
    'ENV YARN_NODE_LINKER=node-modules YARN_IGNORE_PATH=1 \\',
    '  YARN_CACHE_FOLDER=/yarn/v1 YARN_GLOBAL_FOLDER=/yarn/berry',
    'RUN corepack enable',
  ));
  const install = o.layerCache
    ? block(
        '# Install dependencies first so this layer is reused until the lockfile changes',
        `COPY ${pm.manifests} ./`,
        `RUN --mount=type=cache,target=${pm.cache} \\\n  ${pm.install}`,
        'COPY . .',
      )
    : block('COPY . .', `RUN ${pm.install}`);

  return [setup, install, `RUN ${pm.build}`].filter(Boolean) as string[];
}

function nodeDockerfile(o: GeneratorOptions): string {
  const bun = o.pm === 'bun';
  const distroless = o.flavor === 'distroless';
  const probe = `fetch('http://127.0.0.1:${o.port}/healthz').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))`;
  const runtimeBinary = distroless ? (bun ? '/usr/local/bin/bun' : '/nodejs/bin/node') : (bun ? 'bun' : 'node');

  const env = block('ENV NODE_ENV=production', `ENV PORT=${o.port}`);
  // Official images already ship an unprivileged user.
  const user = o.nonRoot && (distroless ? 'USER 65532' : `USER ${bun ? 'bun' : 'node'}`);
  const health = o.healthcheck
    && `HEALTHCHECK ${HEALTH_FLAGS} \\\n  CMD ["${runtimeBinary}", "-e", "${probe}"]`;
  const cmd = distroless ? 'CMD ["dist/index.js"]' : `CMD ["${runtimeBinary}", "dist/index.js"]`;
  const prune = block('# Drop devDependencies', `RUN ${NODE_PM[o.pm].prune}`);

  if (!o.multiStage) {
    return file(
      '# syntax=docker/dockerfile:1',
      block(`FROM ${nodeImage(o.pm, o.flavor)}`, 'WORKDIR /app'),
      ...nodeBuildSteps(o),
      prune,
      env,
      user,
      `EXPOSE ${o.port}`,
      health,
      cmd,
    );
  }

  const runtimeImage = distroless
    ? (bun ? 'oven/bun:1-distroless' : 'gcr.io/distroless/nodejs22-debian12')
    : nodeImage(o.pm, o.flavor);

  return file(
    '# syntax=docker/dockerfile:1',
    block('# ---- Build ----', `FROM ${nodeImage(o.pm, o.flavor)} AS builder`, 'WORKDIR /app'),
    ...nodeBuildSteps(o),
    prune,
    block('# ---- Runtime ----', `FROM ${runtimeImage} AS runner`, 'WORKDIR /app', env),
    block(
      'COPY --from=builder /app/package.json ./',
      'COPY --from=builder /app/node_modules ./node_modules',
      'COPY --from=builder /app/dist ./dist',
    ),
    user,
    `EXPOSE ${o.port}`,
    health,
    cmd,
  );
}

// --- Static site served by nginx --------------------------------------------

function staticDockerfile(o: GeneratorOptions): string {
  const repo = o.nonRoot ? 'nginxinc/nginx-unprivileged' : 'nginx';
  return file(
    '# syntax=docker/dockerfile:1',
    block('# ---- Build ----', `FROM ${nodeImage(o.pm, o.flavor)} AS builder`, 'WORKDIR /app'),
    ...nodeBuildSteps(o),
    block('# ---- Runtime ----', `FROM ${repo}:${o.flavor === 'alpine' ? 'stable-alpine' : 'stable'} AS runner`),
    block(
      '# Unknown paths fall back to index.html so client-side routes work on refresh',
      'COPY <<"EOF" /etc/nginx/conf.d/default.conf',
      'server {',
      `  listen ${o.port};`,
      '  root /usr/share/nginx/html;',
      '  location / {',
      '    try_files $uri $uri/ /index.html;',
      '  }',
      '}',
      'EOF',
    ),
    'COPY --from=builder /app/dist /usr/share/nginx/html',
    `EXPOSE ${o.port}`,
    o.healthcheck && shellHealthcheck(o.flavor, o.port, '/'),
    'CMD ["nginx", "-g", "daemon off;"]',
  );
}

// --- Python -----------------------------------------------------------------

function pythonDockerfile(o: GeneratorOptions): string {
  const image = `python:3.13-${o.flavor}`;
  const env = block('ENV PYTHONDONTWRITEBYTECODE=1 \\', '    PYTHONUNBUFFERED=1 \\', '    PATH=/opt/venv/bin:$PATH');
  const install = block(
    'RUN python -m venv /opt/venv',
    o.layerCache ? 'COPY requirements.txt ./' : 'COPY . .',
    o.layerCache
      ? 'RUN --mount=type=cache,target=/root/.cache/pip \\\n  pip install -r requirements.txt'
      : 'RUN pip install --no-cache-dir -r requirements.txt',
  );
  const runtime = [
    o.nonRoot && block(createUser(o.flavor), 'USER app'),
    `EXPOSE ${o.port}`,
    o.healthcheck && `HEALTHCHECK ${HEALTH_FLAGS} \\\n  CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:${o.port}/healthz', timeout=2)"]`,
    `CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "${o.port}"]`,
  ];

  if (!o.multiStage) {
    return file(
      '# syntax=docker/dockerfile:1',
      block(`FROM ${image}`, 'WORKDIR /app', env),
      install,
      o.layerCache && 'COPY . .',
      ...runtime,
    );
  }

  return file(
    '# syntax=docker/dockerfile:1',
    block('# ---- Build ----', `FROM ${image} AS builder`, 'WORKDIR /app', env),
    install,
    block('# ---- Runtime ----', `FROM ${image} AS runner`, 'WORKDIR /app', env),
    block('COPY --from=builder /opt/venv /opt/venv', 'COPY . .'),
    ...runtime,
  );
}

// --- Compiled languages -----------------------------------------------------

/** Shared runtime stage for a single static or dynamically linked binary. */
function binaryRuntime(o: GeneratorOptions): string[] {
  const distroless = o.flavor === 'distroless';
  const image = distroless
    ? `gcr.io/distroless/static-debian12${o.nonRoot ? ':nonroot' : ''}`
    : o.flavor === 'alpine' ? 'alpine:3.22' : 'debian:bookworm-slim';

  return [
    block('# ---- Runtime ----', `FROM ${image} AS runner`, 'WORKDIR /app'),
    o.flavor === 'alpine' && 'RUN apk add --no-cache ca-certificates tzdata',
    o.flavor === 'slim' && aptInstall('ca-certificates', 'curl', 'tzdata'),
    'COPY --from=builder /out/server /usr/local/bin/server',
    ...binaryStart(o),
  ].filter(Boolean) as string[];
}

function binaryStart(o: GeneratorOptions): string[] {
  const distroless = o.flavor === 'distroless';
  return [
    o.nonRoot && !distroless && block(createUser(o.flavor), 'USER app'),
    block(`ENV PORT=${o.port}`, `EXPOSE ${o.port}`),
    o.healthcheck && (distroless ? DISTROLESS_HEALTH_NOTE : shellHealthcheck(o.flavor, o.port, '/healthz')),
    distroless || o.multiStage ? 'ENTRYPOINT ["/usr/local/bin/server"]' : 'ENTRYPOINT ["/out/server"]',
  ].filter(Boolean) as string[];
}

function aptInstall(...packages: string[]): string {
  return `RUN apt-get update \\\n  && apt-get install -y --no-install-recommends ${packages.join(' ')} \\\n  && rm -rf /var/lib/apt/lists/*`;
}

function goDockerfile(o: GeneratorOptions): string {
  const image = o.flavor === 'slim' ? 'golang:1.25-bookworm' : 'golang:1.25-alpine';
  const compile = 'CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/server .';
  const steps = o.layerCache
    ? [
        block(
          '# Download modules first so this layer is reused until go.mod changes',
          'COPY go.mod go.sum* ./',
          'RUN --mount=type=cache,target=/go/pkg/mod go mod download',
        ),
        block(
          'COPY . .',
          `RUN --mount=type=cache,target=/go/pkg/mod \\\n  --mount=type=cache,target=/root/.cache/go-build \\\n  ${compile}`,
        ),
      ]
    : [block('COPY . .', `RUN ${compile}`)];

  return file(
    '# syntax=docker/dockerfile:1',
    block(o.multiStage && '# ---- Build ----', `FROM ${image}${o.multiStage ? ' AS builder' : ''}`, 'WORKDIR /src'),
    ...steps,
    ...(o.multiStage ? binaryRuntime(o) : binaryStart(o)),
  );
}

function rustDockerfile(o: GeneratorOptions): string {
  // The alpine toolchain links against musl, which yields a fully static binary.
  const musl = o.flavor !== 'slim';
  const compile = 'cargo build --release --locked && mkdir -p /out && cp "target/release/${APP_NAME}" /out/server';

  return file(
    '# syntax=docker/dockerfile:1',
    block(
      o.multiStage && '# ---- Build ----',
      `FROM ${musl ? 'rust:1-alpine' : 'rust:1-slim-bookworm'}${o.multiStage ? ' AS builder' : ''}`,
      'WORKDIR /src',
      '# Must match the package name in Cargo.toml',
      'ARG APP_NAME=app',
    ),
    musl && 'RUN apk add --no-cache musl-dev',
    !musl && !o.multiStage && o.healthcheck && aptInstall('ca-certificates', 'curl'),
    block(
      'COPY . .',
      o.layerCache
        ? `RUN --mount=type=cache,target=/usr/local/cargo/registry \\\n  --mount=type=cache,target=/src/target \\\n  ${compile}`
        : `RUN ${compile}`,
    ),
    ...(o.multiStage ? binaryRuntime(o) : binaryStart(o)),
  );
}

// --- Java -------------------------------------------------------------------

function javaDockerfile(o: GeneratorOptions): string {
  const distroless = o.flavor === 'distroless';
  const suffix = o.flavor === 'slim' ? 'jammy' : 'alpine';
  const cache = o.layerCache ? '--mount=type=cache,target=/root/.m2 ' : '';
  const build = block(
    o.layerCache && '# Resolve dependencies first so this layer is reused until pom.xml changes',
    o.layerCache && 'COPY .mvn/ .mvn/',
    o.layerCache && 'COPY mvnw pom.xml ./',
    o.layerCache && `RUN ${cache}chmod +x mvnw && ./mvnw -B dependency:go-offline`,
    'COPY . .',
    `RUN ${cache}chmod +x mvnw && ./mvnw -B clean package -DskipTests && cp target/*.jar /app.jar`,
  );
  const env = block(`ENV SERVER_PORT=${o.port}`, `EXPOSE ${o.port}`);
  const start = [
    o.flavor === 'slim' && o.healthcheck && aptInstall('curl'),
    o.nonRoot && !distroless && block(createUser(o.flavor), 'USER app'),
    env,
    o.healthcheck && (distroless ? DISTROLESS_HEALTH_NOTE : shellHealthcheck(o.flavor, o.port, '/actuator/health')),
  ];

  if (!o.multiStage) {
    return file(
      '# syntax=docker/dockerfile:1',
      block(`FROM eclipse-temurin:21-jdk-${suffix}`, 'WORKDIR /src'),
      build,
      ...start,
      'ENTRYPOINT ["java", "-jar", "/app.jar"]',
    );
  }

  const runtimeImage = distroless
    ? `gcr.io/distroless/java21-debian12${o.nonRoot ? ':nonroot' : ''}`
    : `eclipse-temurin:21-jre-${suffix}`;

  return file(
    '# syntax=docker/dockerfile:1',
    block('# ---- Build ----', `FROM eclipse-temurin:21-jdk-${suffix} AS builder`, 'WORKDIR /src'),
    build,
    block('# ---- Runtime ----', `FROM ${runtimeImage} AS runner`, 'WORKDIR /app'),
    'COPY --from=builder /app.jar /app/app.jar',
    ...start,
    // The distroless Java image already uses `java -jar` as its entrypoint.
    distroless ? 'CMD ["/app/app.jar"]' : 'ENTRYPOINT ["java", "-jar", "/app/app.jar"]',
  );
}

export function generateDockerfile(options: GeneratorOptions): string {
  const o = normalizeOptions(options);
  switch (o.lang) {
    case 'node': return nodeDockerfile(o);
    case 'static': return staticDockerfile(o);
    case 'python': return pythonDockerfile(o);
    case 'go': return goDockerfile(o);
    case 'rust': return rustDockerfile(o);
    case 'java': return javaDockerfile(o);
  }
}

// --- Compose ----------------------------------------------------------------

const DB_PASSWORD = '${DB_PASSWORD:?set DB_PASSWORD in .env}';

const DATABASES = {
  postgres: {
    volume: 'pgdata',
    url: `postgres://app:${DB_PASSWORD}@postgres:5432/app_db`,
    jdbc: 'jdbc:postgresql://postgres:5432/app_db',
    service: `  postgres:
    image: postgres:17-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: app_db
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d app_db"]
      interval: 5s
      timeout: 5s
      retries: 10
    networks:
      - app_network`,
  },
  mysql: {
    volume: 'mysqldata',
    url: `mysql://app:${DB_PASSWORD}@mysql:3306/app_db`,
    jdbc: 'jdbc:mysql://mysql:3306/app_db',
    service: `  mysql:
    image: mysql:8.4
    restart: unless-stopped
    environment:
      MYSQL_DATABASE: app_db
      MYSQL_USER: app
      MYSQL_PASSWORD: ${DB_PASSWORD}
      MYSQL_RANDOM_ROOT_PASSWORD: "yes"
    volumes:
      - mysqldata:/var/lib/mysql
    healthcheck:
      test: ["CMD-SHELL", "mysqladmin ping -h 127.0.0.1 -u app -p$$MYSQL_PASSWORD --silent"]
      interval: 5s
      timeout: 5s
      start_period: 30s
      retries: 10
    networks:
      - app_network`,
  },
  redis: {
    volume: 'redisdata',
    url: 'redis://redis:6379',
    jdbc: '',
    service: `  redis:
    image: redis:7-alpine
    restart: unless-stopped
    command: ["redis-server", "--appendonly", "yes"]
    volumes:
      - redisdata:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 10
    networks:
      - app_network`,
  },
};

function composeEnvironment(o: GeneratorOptions): string[] {
  // Static files are served by nginx, which reads no application config.
  if (o.lang === 'static')
    return [];

  const env = [
    o.lang === 'node' && 'NODE_ENV: production',
    o.lang === 'java' ? `SERVER_PORT: "${o.port}"` : `PORT: "${o.port}"`,
  ];

  if (o.db !== 'none') {
    const db = DATABASES[o.db];
    if (o.db === 'redis') {
      env.push(o.lang === 'java' ? `SPRING_DATA_REDIS_URL: ${db.url}` : `REDIS_URL: ${db.url}`);
    } else if (o.lang === 'java') {
      env.push(
        `SPRING_DATASOURCE_URL: ${db.jdbc}`,
        'SPRING_DATASOURCE_USERNAME: app',
        `SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD}`,
      );
    } else {
      env.push(`DATABASE_URL: ${db.url}`);
    }
  }

  return env.filter(Boolean) as string[];
}

export function generateCompose(options: GeneratorOptions): string {
  const o = normalizeOptions(options);
  const db = o.db === 'none' ? undefined : DATABASES[o.db];
  const env = composeEnvironment(o);

  const web = block(
    'services:',
    '  web:',
    '    build:',
    '      context: .',
    '      dockerfile: Dockerfile',
    '    restart: unless-stopped',
    '    ports:',
    `      - "${o.port}:${o.port}"`,
    env.length > 0 && '    environment:',
    ...env.map(line => `      ${line}`),
    db && `    depends_on:\n      ${o.db}:\n        condition: service_healthy`,
    '    networks:',
    '      - app_network',
  );

  return file(
    web,
    db?.service,
    'networks:\n  app_network:\n    driver: bridge',
    db && `volumes:\n  ${db.volume}:`,
  );
}

// --- .dockerignore ----------------------------------------------------------

const LANGUAGE_IGNORES: Record<Language, string[]> = {
  node: ['node_modules/', 'dist/', 'coverage/', 'npm-debug.log*', 'yarn-debug.log*'],
  static: ['node_modules/', 'dist/', 'coverage/', 'npm-debug.log*', 'yarn-debug.log*'],
  python: ['__pycache__/', '**/*.pyc', '.venv/', 'venv/', '.pytest_cache/', '.mypy_cache/'],
  go: ['bin/', '**/*.test', 'coverage.out'],
  rust: ['target/'],
  java: ['target/', '**/*.class'],
};

export function generateDockerignore(options: GeneratorOptions): string {
  return file(
    block('# Git & editor', '.git', '.gitignore', '.vscode/', '.idea/', '.DS_Store'),
    block('# Dependencies & build output', ...LANGUAGE_IGNORES[options.lang]),
    block('# Secrets & local config', '.env', '.env.*', '!.env.example', '**/*.pem', '**/*.key'),
    block('# Not needed inside the image', 'Dockerfile*', 'docker-compose*.yml', '.dockerignore', '*.log'),
  );
}
