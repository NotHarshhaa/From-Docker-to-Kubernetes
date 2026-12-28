---
title: Home
navigation: false
---

::home-hero
::

::home-section
---
title: Learn in the order you'll use it
description: Each phase builds on the last. Jump ahead if you already know the basics.
---
  ::home-roadmap
  ::
::

::home-section
---
title: The same app, three ways
description: See how one service is described as an image, as a Compose stack, and as a Kubernetes Deployment.
---
  ::code-group
```dockerfile [Dockerfile]
# Stage 1: install, build, then drop devDependencies
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# Stage 2: distroless runtime, no shell and no root user
FROM gcr.io/distroless/nodejs22-debian12
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
USER nonroot
EXPOSE 3000
CMD ["dist/server.js"]
```

```yaml [docker-compose.yml]
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_HOST=db
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: app
      POSTGRES_USER: user
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d app"]
      interval: 5s
      timeout: 5s
      retries: 5
volumes:
  pgdata:
secrets:
  db_password:
    file: ./db_password.txt
```

```yaml [deployment.yaml]
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-application
  labels:
    app.kubernetes.io/name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - name: web
        image: registry.example.com/app:v2.4.0
        ports:
        - containerPort: 3000
        resources:
          requests:
            cpu: 100m
            memory: 128Mi
          limits:
            cpu: 500m
            memory: 512Mi
        readinessProbe:
          httpGet:
            path: /healthz
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 10
```
  ::
::

::home-section
---
title: Find a topic
description: The most useful guides from each track. Every guide is in the docs sidebar.
---
  ::home-curriculum
  ::
::

::home-section
---
title: Tools for the day job
description: Both run entirely in your browser.
---
  ::card-group{:cols="2"}
    ::card{icon="lucide:file-cog" title="Dockerfile generator" to="/tools/dockerfile-generator"}
    Pick a language and base image to get a multi-stage Dockerfile, a Compose file, and a matching .dockerignore.
    ::

    ::card{icon="lucide:terminal" title="CLI cheat sheet" to="/tools/cheat-sheet"}
    Search kubectl, Docker, and Compose commands. Enter your own names once and copy commands ready to run.
    ::
  ::
::

::home-section
---
title: Built in the open
description: Maintained by Harshhaa Vardhan Reddy, a DevOps and cloud engineer, with help from the community.
---
  ::card-group{:cols="3"}
    ::card{icon="lucide:github" title="Contribute on GitHub" to="https://github.com/NotHarshhaa/from-docker-to-kubernetes" target="_blank"}
    Fix a typo, open an issue, or suggest a new guide.
    ::

    ::card{icon="lucide:message-circle" title="Join the Telegram channel" to="https://t.me/NotHarshhaa" target="_blank"}
    Ask questions and hear about new guides first.
    ::

    ::card{icon="lucide:coffee" title="Support on Ko-fi" to="https://ko-fi.com/NotHarshhaa" target="_blank"}
    Help cover hosting and keep the curriculum free.
    ::
  ::
::

::cta-banner
::
