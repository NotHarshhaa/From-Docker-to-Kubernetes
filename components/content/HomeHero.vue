<template>
  <section class="mx-auto grid max-w-6xl items-center gap-10 py-8 md:py-14 lg:grid-cols-2 lg:gap-14">
    <div>
      <h1 class="text-balance text-4xl font-semibold tracking-tight sm:text-5xl xl:text-6xl">
        Go from your first container to a running cluster
      </h1>
      <p class="text-muted-foreground mt-5 max-w-xl text-lg">
        {{ guideCount }} free, hands-on guides to Docker and Kubernetes. Start with a single Dockerfile and finish with GitOps, autoscaling, and cluster security.
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <UiButton as-child size="lg">
          <NuxtLinkLocale to="/getting-started/introduction">
            Start learning
            <Icon name="lucide:arrow-right" />
          </NuxtLinkLocale>
        </UiButton>
        <UiButton as-child size="lg" variant="outline">
          <NuxtLinkLocale to="/tools/dockerfile-generator">
            Generate a Dockerfile
          </NuxtLinkLocale>
        </UiButton>
      </div>
    </div>

    <!-- One app, followed through the four stages the curriculum teaches -->
    <UiTabs v-model="active" class="min-w-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-200">
      <UiTabsList class="grid h-auto w-full grid-cols-4 rounded-none border-b border-zinc-800 bg-transparent p-0">
        <UiTabsTrigger
          v-for="stage in stages"
          :key="stage.id"
          :value="stage.id"
          class="focus-ring rounded-none border-b-2 border-transparent px-1 py-3 text-sm text-zinc-400 shadow-none hover:text-white data-[state=active]:border-sky-400 data-[state=active]:bg-transparent data-[state=active]:text-white data-[state=active]:shadow-none"
        >
          {{ stage.label }}
        </UiTabsTrigger>
      </UiTabsList>

      <UiTabsContent v-for="stage in stages" :key="stage.id" :value="stage.id" class="focus-ring mt-0">
        <div class="flex h-36 items-center justify-center border-b border-zinc-800 px-5" role="img" :aria-label="stage.alt">
          <!-- Image layers -->
          <div v-if="stage.id === 'build'" class="w-56 space-y-1.5 font-mono text-xs">
            <div v-for="layer in ['CMD node dist/index.js', 'COPY dist', 'RUN npm ci', 'FROM node:22-alpine']" :key="layer" class="rounded border border-sky-400/40 bg-sky-400/10 px-2.5 py-0.5 text-sky-200">
              {{ layer }}
            </div>
          </div>
          <!-- Containers, services and pods -->
          <div v-else class="flex items-center gap-3 rounded-lg p-4" :class="stage.boundary && 'border border-dashed border-zinc-600'">
            <span v-if="stage.boundary" class="mr-1 max-w-16 text-xs text-zinc-400">{{ stage.boundary }}</span>
            <div v-for="(box, i) in stage.boxes" :key="i" class="flex flex-col items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-400/10 px-3.5 py-2.5 font-mono text-xs text-sky-200">
              <Icon :name="box.icon" class="size-5" />
              {{ box.name }}
            </div>
          </div>
        </div>
        <pre class="h-64 overflow-auto p-5 font-mono text-[13px] leading-6"><code><span
          v-for="(line, i) in stage.lines"
          :key="i"
          class="block min-h-6"
          :class="line.startsWith('$') ? 'text-white' : 'text-zinc-400'"
        >{{ line }}</span></code></pre>
      </UiTabsContent>
    </UiTabs>
  </section>
</template>

<script setup lang="ts">
const { navigation } = useI18nDocs();

function countPages(path: string) {
  const count = (items: any[]): number => items.reduce((n, item) => n + (item.children ? count(item.children) : 1), 0);
  return count((navigation.value ?? []).filter((item: any) => item._path === path));
}

const guideCount = computed(() => countPages('/learn-docker') + countPages('/learn-kubernetes'));

const active = ref('build');

const stages: {
  id: string;
  label: string;
  alt: string;
  boundary?: string;
  boxes?: { name: string; icon: string }[];
  lines: string[];
}[] = [
  {
    id: 'build',
    label: 'Build',
    alt: 'An image made of four stacked layers',
    lines: [
      '$ docker build -t shop:1.0 .',
      '[builder 3/5] RUN npm ci',
      '[builder 5/5] RUN npm run build',
      '[runner  3/3] COPY --from=builder /app/dist',
      'naming to docker.io/library/shop:1.0',
      '',
      '$ docker images shop',
      'REPOSITORY   TAG   SIZE',
      'shop         1.0   168MB',
    ],
  },
  {
    id: 'run',
    label: 'Run',
    alt: 'One running container',
    boxes: [{ name: 'shop', icon: 'lucide:box' }],
    lines: [
      '$ docker run -d --name shop -p 3000:3000 shop:1.0',
      '7f3c1a9be204',
      '',
      '$ curl localhost:3000/healthz',
      'ok',
      '',
      '$ docker ps --format "{{.Names}}  {{.Status}}"',
      'shop  Up 12 seconds (healthy)',
    ],
  },
  {
    id: 'compose',
    label: 'Compose',
    alt: 'A web container and a database container on one network',
    boundary: 'network',
    boxes: [
      { name: 'web', icon: 'lucide:box' },
      { name: 'postgres', icon: 'lucide:database' },
    ],
    lines: [
      '$ docker compose up -d --wait',
      'Network shop_default       Created',
      'Container shop-postgres-1  Healthy',
      'Container shop-web-1       Healthy',
      '',
      '$ docker compose ps --services',
      'postgres',
      'web',
    ],
  },
  {
    id: 'deploy',
    label: 'Deploy',
    alt: 'Three replica pods inside a cluster',
    boundary: 'cluster',
    boxes: [
      { name: 'pod', icon: 'lucide:box' },
      { name: 'pod', icon: 'lucide:box' },
      { name: 'pod', icon: 'lucide:box' },
    ],
    lines: [
      '$ kubectl apply -f deployment.yaml',
      'deployment.apps/shop created',
      '',
      '$ kubectl get pods -l app=shop',
      'NAME                   READY   STATUS',
      'shop-6d5f8c7b9-2xkqp   1/1     Running',
      'shop-6d5f8c7b9-8wvzn   1/1     Running',
      'shop-6d5f8c7b9-mt4rj   1/1     Running',
    ],
  },
];
</script>
