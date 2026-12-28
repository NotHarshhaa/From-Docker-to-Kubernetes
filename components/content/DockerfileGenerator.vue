<template>
  <section class="@container bg-card text-card-foreground my-8 overflow-hidden rounded-xl border" aria-label="Dockerfile and Compose generator">
    <div class="grid grid-cols-1 @3xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <!-- Options -->
      <div class="space-y-6 border-b p-5 @3xl:border-b-0 @3xl:border-r">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-semibold">
            Configure your stack
          </h2>
          <button type="button" class="text-muted-foreground hover:text-foreground focus-ring inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm" @click="reset">
            <Icon name="lucide:rotate-ccw" class="size-3.5" />
            Reset
          </button>
        </div>

        <fieldset>
          <legend class="mb-2 text-sm font-medium">
            Language
          </legend>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="lang in languages"
              :key="lang.id"
              type="button"
              class="focus-ring flex min-w-0 flex-col items-center gap-1.5 rounded-lg border px-1 py-2.5 text-xs font-medium transition-colors"
              :class="optionClass(options.lang === lang.id)"
              :aria-pressed="options.lang === lang.id"
              @click="selectLanguage(lang.id)"
            >
              <span class="flex h-5 items-center"><Icon :name="lang.icon" class="size-5" :class="lang.id === 'rust' && 'dark:invert'" /></span>
              <span class="truncate">{{ lang.name }}</span>
            </button>
          </div>
        </fieldset>

        <fieldset v-if="usesNode">
          <legend class="mb-2 text-sm font-medium">
            Package manager
          </legend>
          <div class="grid grid-cols-4 gap-2">
            <button
              v-for="pm in packageManagers"
              :key="pm"
              type="button"
              class="focus-ring rounded-lg border py-1.5 text-xs font-medium transition-colors"
              :class="optionClass(options.pm === pm)"
              :aria-pressed="options.pm === pm"
              @click="options.pm = pm"
            >
              {{ pm }}
            </button>
          </div>
        </fieldset>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label :for="`${uid}-port`" class="mb-2 block text-sm font-medium">Port</label>
            <input
              :id="`${uid}-port`"
              v-model.number="options.port"
              type="number"
              inputmode="numeric"
              min="1"
              max="65535"
              :aria-invalid="!portIsValid"
              :aria-describedby="portIsValid ? undefined : `${uid}-port-error`"
              class="border-input bg-background focus-ring h-9 w-full rounded-lg border px-3 text-sm aria-[invalid=true]:border-red-500"
            >
          </div>
          <div>
            <label :for="`${uid}-flavor`" class="mb-2 block text-sm font-medium">Base image</label>
            <select :id="`${uid}-flavor`" v-model="options.flavor" class="border-input bg-background focus-ring h-9 w-full rounded-lg border px-2.5 text-sm">
              <option v-for="flavor in availableFlavors" :key="flavor" :value="flavor">
                {{ flavorNames[flavor] }}
              </option>
            </select>
          </div>
          <p v-if="!portIsValid" :id="`${uid}-port-error`" class="col-span-2 text-xs text-red-600 dark:text-red-400">
            Enter a port from 1 to 65535. Using 3000 until then.
          </p>
        </div>

        <fieldset>
          <legend class="mb-2 text-sm font-medium">
            Database in Compose
          </legend>
          <div class="grid grid-cols-4 gap-2">
            <button
              v-for="db in databases"
              :key="db.id"
              type="button"
              class="focus-ring flex min-w-0 flex-col items-center gap-1.5 rounded-lg border px-1 py-2 text-xs font-medium transition-colors"
              :class="optionClass(options.db === db.id)"
              :aria-pressed="options.db === db.id"
              @click="options.db = db.id"
            >
              <Icon :name="db.icon" class="size-4" />
              <span>{{ db.name }}</span>
            </button>
          </div>
        </fieldset>

        <fieldset>
          <legend class="mb-1 text-sm font-medium">
            Hardening and speed
          </legend>
          <label
            v-for="toggle in toggles"
            :key="toggle.key"
            class="flex items-start justify-between gap-3 border-b py-2.5 last:border-b-0 last:pb-0"
            :class="toggle.locked ? 'cursor-not-allowed' : 'cursor-pointer'"
          >
            <span>
              <span class="block text-sm">{{ toggle.label }}</span>
              <span class="text-muted-foreground block text-xs">{{ toggle.locked || toggle.hint }}</span>
            </span>
            <input
              type="checkbox"
              class="accent-primary focus-ring mt-0.5 size-4 shrink-0 rounded"
              :checked="Boolean(toggle.locked) || options[toggle.key]"
              :disabled="Boolean(toggle.locked)"
              @change="options[toggle.key] = ($event.target as HTMLInputElement).checked"
            >
          </label>
        </fieldset>
      </div>

      <!-- Output -->
      <div class="flex min-w-0 flex-col bg-zinc-950 text-zinc-200">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 px-3 py-2">
          <div class="flex flex-wrap gap-1" role="group" aria-label="Generated file">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              type="button"
              class="focus-ring whitespace-nowrap rounded-md px-2.5 py-1.5 font-mono text-xs transition-colors"
              :class="activeTab === tab.id ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'"
              :aria-pressed="activeTab === tab.id"
              @click="activeTab = tab.id"
            >
              {{ tab.filename }}
            </button>
          </div>
          <div class="ml-auto flex gap-1">
            <button type="button" class="focus-ring inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white" @click="copy(code)">
              <Icon :name="copied ? 'lucide:check' : 'lucide:copy'" class="size-3.5" :class="copied && 'text-emerald-400'" />
              <span aria-live="polite">{{ copyFailed ? 'Copy failed' : copied ? 'Copied' : 'Copy' }}</span>
            </button>
            <button type="button" class="focus-ring inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white" @click="download">
              <Icon name="lucide:download" class="size-3.5" />
              Download
            </button>
          </div>
        </div>
        <pre class="max-h-[44rem] min-h-80 flex-1 overflow-auto p-4 font-mono text-[13px] leading-6" tabindex="0"><code><span
          v-for="(line, i) in codeLines"
          :key="i"
          class="block min-h-6"
          :class="line.comment && 'text-zinc-500'"
        ><span v-if="line.keyword" class="text-sky-400">{{ line.keyword }}</span>{{ line.rest }}</span></code></pre>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Database, Flavor, GeneratorOptions, Language, PackageManager } from '~/utils/dockerfile';
import {
  FLAVORS_BY_LANGUAGE,
  generateCompose,
  generateDockerfile,
  generateDockerignore,
} from '~/utils/dockerfile';

type TabId = 'dockerfile' | 'compose' | 'dockerignore';
type ToggleKey = 'multiStage' | 'nonRoot' | 'healthcheck' | 'layerCache';

const uid = useId();

function defaults(): GeneratorOptions {
  return {
    lang: 'node',
    port: 3000,
    flavor: 'alpine',
    pm: 'npm',
    db: 'postgres',
    multiStage: true,
    nonRoot: true,
    healthcheck: true,
    layerCache: true,
  };
}

const options = reactive<GeneratorOptions>(defaults());
const activeTab = ref<TabId>('dockerfile');

const languages: { id: Language; name: string; icon: string }[] = [
  { id: 'node', name: 'Node.js', icon: 'logos:nodejs-icon' },
  { id: 'python', name: 'Python', icon: 'logos:python' },
  { id: 'go', name: 'Go', icon: 'logos:go' },
  { id: 'rust', name: 'Rust', icon: 'logos:rust' },
  { id: 'java', name: 'Java', icon: 'logos:java' },
  { id: 'static', name: 'Static site', icon: 'logos:nginx' },
];

const databases: { id: Database; name: string; icon: string }[] = [
  { id: 'none', name: 'None', icon: 'lucide:ban' },
  { id: 'postgres', name: 'Postgres', icon: 'logos:postgresql' },
  { id: 'mysql', name: 'MySQL', icon: 'logos:mysql-icon' },
  { id: 'redis', name: 'Redis', icon: 'logos:redis' },
];

const packageManagers: PackageManager[] = ['npm', 'pnpm', 'yarn', 'bun'];
const flavorNames: Record<Flavor, string> = { alpine: 'Alpine', slim: 'Debian slim', distroless: 'Distroless' };

const tabs: { id: TabId; filename: string }[] = [
  { id: 'dockerfile', filename: 'Dockerfile' },
  { id: 'compose', filename: 'docker-compose.yml' },
  { id: 'dockerignore', filename: '.dockerignore' },
];

const usesNode = computed(() => options.lang === 'node' || options.lang === 'static');
const availableFlavors = computed(() => FLAVORS_BY_LANGUAGE[options.lang]);
const portIsValid = computed(() => Number.isInteger(options.port) && options.port >= 1 && options.port <= 65535);

const toggles = computed<{ key: ToggleKey; label: string; hint: string; locked?: string }[]>(() => [
  {
    key: 'multiStage',
    label: 'Multi-stage build',
    hint: 'Leaves compilers out of the final image',
    locked: options.flavor === 'distroless'
      ? 'Required for distroless images'
      : options.lang === 'static' ? 'Required to serve built files' : undefined,
  },
  { key: 'nonRoot', label: 'Non-root user', hint: 'Runs the app without root privileges' },
  { key: 'healthcheck', label: 'Health check', hint: 'Lets Docker detect an unresponsive app' },
  { key: 'layerCache', label: 'Dependency caching', hint: 'Reuses installs between builds' },
]);

const code = computed(() => {
  switch (activeTab.value) {
    case 'compose': return generateCompose(options);
    case 'dockerignore': return generateDockerignore(options);
    default: return generateDockerfile(options);
  }
});

const keywordPattern = computed(() => activeTab.value === 'dockerfile'
  ? /^(?:FROM|WORKDIR|COPY|RUN|ENV|ARG|USER|EXPOSE|HEALTHCHECK|CMD|ENTRYPOINT)\b/
  : activeTab.value === 'compose' ? /^\s*[\w-]+:/ : null);

const codeLines = computed(() => code.value.trimEnd().split('\n').map((line) => {
  const keyword = keywordPattern.value?.exec(line)?.[0] ?? '';
  return { keyword, rest: line.slice(keyword.length), comment: line.startsWith('#') };
}));

const { copy, copied, copyFailed } = useCopy();

function optionClass(selected: boolean) {
  return selected
    ? 'border-primary bg-primary/10 text-foreground ring-1 ring-primary'
    : 'text-muted-foreground hover:bg-muted hover:text-foreground';
}

function selectLanguage(lang: Language) {
  options.lang = lang;
  if (!FLAVORS_BY_LANGUAGE[lang].includes(options.flavor))
    options.flavor = 'alpine';
}

function reset() {
  Object.assign(options, defaults());
  activeTab.value = 'dockerfile';
}

function download() {
  const filename = tabs.find(tab => tab.id === activeTab.value)!.filename;
  const url = URL.createObjectURL(new Blob([code.value], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  // Revoking synchronously can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
</script>
