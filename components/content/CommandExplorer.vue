<template>
  <section class="@container bg-card text-card-foreground my-8 rounded-xl border" aria-label="Command explorer">
    <div class="space-y-5 border-b p-5">
      <div class="flex flex-wrap items-center gap-2">
        <div class="bg-muted flex flex-wrap gap-1 rounded-lg p-1" role="group" aria-label="Tool">
          <button
            v-for="tool in tools"
            :key="tool.id"
            type="button"
            class="focus-ring inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
            :class="activeTool === tool.id ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'"
            :aria-pressed="activeTool === tool.id"
            @click="selectTool(tool.id)"
          >
            <Icon :name="tool.icon" class="size-4" />
            {{ tool.name }}
          </button>
        </div>
        <button type="button" class="text-muted-foreground hover:text-foreground focus-ring ml-auto inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm" @click="reset">
          <Icon name="lucide:rotate-ccw" class="size-3.5" />
          Reset
        </button>
      </div>

      <div class="relative">
        <Icon name="lucide:search" class="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
        <input
          v-model="search"
          type="search"
          aria-label="Search commands"
          placeholder="Search by task or flag, e.g. logs, port-forward, prune"
          class="border-input bg-background placeholder:text-muted-foreground focus-ring h-10 w-full rounded-lg border pl-9 pr-3 text-sm"
        >
      </div>

      <div class="flex flex-wrap gap-1.5" role="group" aria-label="Category">
        <button
          v-for="cat in categories"
          :key="cat.name"
          type="button"
          class="focus-ring rounded-full border px-3 py-1 text-xs font-medium transition-colors"
          :class="category === cat.name ? 'border-primary bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'"
          :aria-pressed="category === cat.name"
          @click="category = cat.name"
        >
          {{ cat.name }} <span class="opacity-70">{{ cat.count }}</span>
        </button>
      </div>

      <fieldset>
        <legend class="mb-2 text-sm font-medium">
          Your values
          <span class="text-muted-foreground font-normal">fill in every command below</span>
        </legend>
        <div class="grid grid-cols-2 gap-3 @xl:grid-cols-3 @4xl:grid-cols-5">
          <div v-for="key in activeVariables" :key="key" class="min-w-0">
            <label :for="`${uid}-${key}`" class="text-muted-foreground mb-1 block text-xs">{{ labelFor(key) }}</label>
            <input
              :id="`${uid}-${key}`"
              v-model="variables[key]"
              type="text"
              spellcheck="false"
              autocapitalize="off"
              :placeholder="DEFAULT_VARIABLES[key]"
              class="border-input bg-background focus-ring h-8 w-full rounded-md border px-2.5 font-mono text-xs"
            >
          </div>
        </div>
      </fieldset>
    </div>

    <div class="text-muted-foreground flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b px-5 py-2.5 text-xs">
      <span aria-live="polite">{{ results.length }} of {{ toolCommands.length }} commands</span>
      <span class="flex flex-wrap gap-x-4 gap-y-1">
        <span v-for="(level, key) in safetyLevels" :key="key" class="inline-flex items-center gap-1.5">
          <span class="size-2 rounded-full" :class="level.dot" />{{ level.label }}
        </span>
      </span>
    </div>

    <ul v-if="results.length" class="divide-y">
      <li v-for="cmd in results" :key="cmd.id" class="p-5">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 class="text-sm font-semibold">
            {{ cmd.title }}
          </h3>
          <span class="inline-flex items-center gap-1.5 text-xs font-medium" :class="safetyLevels[cmd.safety].text">
            <span class="size-2 rounded-full" :class="safetyLevels[cmd.safety].dot" />{{ safetyLevels[cmd.safety].label }}
          </span>
        </div>
        <p class="text-muted-foreground mt-1 max-w-prose text-sm">
          {{ cmd.description }}
        </p>

        <div class="mt-3 flex items-center gap-2 rounded-lg bg-zinc-950 py-1.5 pl-4 pr-1.5 text-zinc-100">
          <code class="min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-1.5 font-mono text-[13px]" tabindex="0"><span class="select-none text-zinc-500">$ </span>{{ fillCommand(cmd.command, variables) }}</code>
          <button
            type="button"
            class="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white"
            :aria-label="`Copy command: ${cmd.title}`"
            @click="copyCommand(cmd)"
          >
            <Icon :name="copiedKey === cmd.id ? 'lucide:check' : 'lucide:copy'" class="size-3.5" :class="copiedKey === cmd.id && 'text-emerald-400'" />
            <span aria-live="polite">{{ copiedKey === cmd.id ? 'Copied' : copyFailed && lastCopy === cmd.id ? 'Failed' : 'Copy' }}</span>
          </button>
        </div>

        <dl v-if="cmd.flags?.length" class="mt-3 grid gap-x-6 gap-y-1.5 text-xs @xl:grid-cols-2">
          <div v-for="flag in cmd.flags" :key="flag.name" class="flex gap-2">
            <dt class="text-foreground shrink-0 font-mono font-medium">
              {{ flag.name }}
            </dt>
            <dd class="text-muted-foreground">
              {{ flag.desc }}
            </dd>
          </div>
        </dl>
      </li>
    </ul>

    <div v-else class="px-5 py-14 text-center">
      <p class="font-medium">
        No commands match “{{ search }}”
      </p>
      <p class="text-muted-foreground mt-1 text-sm">
        Try a shorter word, or search every category.
      </p>
      <UiButton variant="outline" size="sm" class="mt-4" @click="clearFilters">
        Clear search
      </UiButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { CommandItem } from '~/utils/commands';
import { COMMANDS, DEFAULT_VARIABLES, fillCommand, variablesIn } from '~/utils/commands';

type Tool = CommandItem['tool'];

const ALL = 'All';
const uid = useId();

const tools: { id: Tool; name: string; icon: string }[] = [
  { id: 'kubectl', name: 'kubectl', icon: 'lucide:ship-wheel' },
  { id: 'docker', name: 'Docker', icon: 'lucide:container' },
  { id: 'compose', name: 'Compose', icon: 'lucide:layers' },
];

const safetyLevels: Record<CommandItem['safety'], { label: string; dot: string; text: string }> = {
  'read-only': { label: 'Read-only', dot: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-400' },
  'modifies': { label: 'Changes state', dot: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-400' },
  'danger': { label: 'Destructive', dot: 'bg-red-500', text: 'text-red-700 dark:text-red-400' },
};

const activeTool = ref<Tool>('kubectl');
const category = ref(ALL);
const search = ref('');
const variables = reactive<Record<string, string>>({ ...DEFAULT_VARIABLES });

const toolCommands = computed(() => COMMANDS.filter(c => c.tool === activeTool.value));

const categories = computed(() => {
  const counts = new Map<string, number>([[ALL, toolCommands.value.length]]);
  for (const c of toolCommands.value)
    counts.set(c.category, (counts.get(c.category) ?? 0) + 1);
  return Array.from(counts, ([name, count]) => ({ name, count }));
});

// Derived from the commands themselves, so every placeholder stays editable.
const activeVariables = computed(() => [...new Set(toolCommands.value.flatMap(c => variablesIn(c.command)))]);

const results = computed(() => {
  const terms = search.value.toLowerCase().split(/\s+/).filter(Boolean);
  return toolCommands.value.filter((c) => {
    if (category.value !== ALL && c.category !== category.value)
      return false;
    const text = [
      c.title,
      c.description,
      c.category,
      fillCommand(c.command, variables),
      ...c.tags,
      ...(c.flags ?? []).flatMap(f => [f.name, f.desc]),
    ].join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  });
});

const { copy, copiedKey, copyFailed } = useCopy();
const lastCopy = ref('');

function copyCommand(cmd: CommandItem) {
  lastCopy.value = cmd.id;
  copy(fillCommand(cmd.command, variables), cmd.id);
}

function labelFor(key: string) {
  const label = key.toLowerCase().replaceAll('_', ' ');
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function selectTool(tool: Tool) {
  activeTool.value = tool;
  category.value = ALL;
}

function clearFilters() {
  search.value = '';
  category.value = ALL;
}

function reset() {
  clearFilters();
  Object.assign(variables, DEFAULT_VARIABLES);
}
</script>
