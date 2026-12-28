<template>
  <UiScrollArea orientation="vertical" class="relative h-full overflow-hidden py-6 pr-5 text-sm md:pr-4" type="hover">
    <LayoutHeaderNavMobile v-if="isMobile" class="mb-5 border-b pb-3" />
    <LayoutSearchButton v-if="config.search.inAside" class="mb-3" />

    <!-- Top-level track navigation (Docker / Kubernetes / Getting Started) -->
    <div v-if="config.aside.useLevel" class="mb-4 space-y-1 border-b border-border/60 pb-4">
      <div class="px-2 pb-1.5 text-xs font-semibold text-muted-foreground">
        Sections
      </div>
      <NuxtLinkLocale
        v-for="link in navigation"
        :aria-current="isInSection(link._path) ? 'true' : undefined"
        :key="link.id"
        :to="link.redirect ?? link._path"
        class="group flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-all duration-150"
        :class="[
          isInSection(link._path)
            ? 'bg-primary/10 text-primary'
            : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
        ]"
      >
        <SmartIcon
          v-if="link.icon"
          :name="link.icon"
          class="shrink-0 "
          :size="16"
        />
        <span class="truncate">{{ link.title }}</span>

        <span v-for="(badge, i) in link.navBadges" :key="i" class="ml-auto">
          <Badge :variant="badge.variant" :type="badge.type" :size="badge.size ?? 'sm'">
            {{ badge.value }}
          </Badge>
        </span>
      </NuxtLinkLocale>
    </div>

    <!-- Tree Navigation -->
    <LayoutAsideTree
      :links="tree"
      :level="0"
      :class="[config.aside.useLevel ? 'pt-2' : 'pt-1']"
    />
  </UiScrollArea>
</template>

<script setup lang="ts">
defineProps<{ isMobile: boolean }>();

const { navDirFromPath } = useContentHelpers();
const config = useConfig();
const { locale, defaultLocale, navigation } = useI18nDocs();

const route = useRoute();
const path = computed(() => route.path);

const tree = computed(() => {
  const path = route.path.split('/');
  if (config.value.aside.useLevel) {
    const leveledPath = path.splice(0, locale.value === defaultLocale ? 2 : 3).join('/');

    const dir = navDirFromPath(leveledPath, navigation.value);
    return dir ?? [];
  }

  return navigation.value;
});

// Compare whole segments so `/learn` never matches `/learn-docker`.
function isInSection(base: string) {
  return path.value === base || path.value.startsWith(`${base}/`);
}
</script>
