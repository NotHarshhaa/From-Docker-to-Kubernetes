<template>
  <header class="bg-background/90 sticky top-0 z-40 border-b backdrop-blur-lg">
    <div class="mx-auto flex h-14 max-w-screen-2xl items-center gap-2 px-4 md:px-8">
      <LayoutMobileNav />
      <LayoutHeaderLogo class="shrink-0" />
      <LayoutHeaderNav class="ml-4 hidden lg:flex" />

      <div class="ml-auto flex items-center gap-1">
        <div v-if="!config.search.inAside" class="mr-1 max-sm:[&_kbd]:hidden [&>button]:w-24 sm:[&>button]:w-40 lg:[&>button]:w-32 xl:[&>button]:w-56">
          <LayoutSearchButton />
        </div>
        <LangSwitcher v-if="i18nEnabled" />
        <div v-if="config.theme.customizable" class="hidden sm:block">
          <ThemePopover />
        </div>
        <DarkModeToggle v-if="config.header.darkModeToggle" />
        <NuxtLinkLocale
          v-for="(link, i) in config.header.links"
          :key="i"
          :to="localePath(link?.to)"
          :target="link?.target"
          :aria-label="link?.title ?? 'Support this project on Ko-fi'"
          class="focus-ring hover:bg-accent hidden size-10 items-center justify-center rounded-md xl:flex"
        >
          <SmartIcon v-if="link?.icon" :name="link.icon" :size="18" />
        </NuxtLinkLocale>
        <a
          href="https://github.com/NotHarshhaa/from-docker-to-kubernetes"
          target="_blank"
          rel="noopener noreferrer"
          class="focus-ring hover:bg-accent ml-1 hidden h-8 items-center gap-1.5 rounded-md border px-3 text-sm font-medium sm:inline-flex"
        >
          <Icon name="lucide:github" class="size-4" />
          Star
        </a>
      </div>
    </div>
    <div v-if="showToc" class="border-t lg:hidden">
      <LayoutToc is-small />
    </div>
  </header>
</template>

<script setup lang="ts">
const config = useConfig();
const { i18nEnabled, localePath } = useI18nDocs();
const { page, toc } = useContent();
const route = useRoute();

const showToc = computed(() => {
  const { enable, enableInMobile, enableInHomepage } = config.value.toc;
  return enable
    && enableInMobile
    && Boolean(toc.value?.links?.length)
    && !page.value?.fullpage
    && (route.path !== '/' || enableInHomepage);
});
</script>
