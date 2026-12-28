<template>
  <div>
    <NuxtLinkLocale
      v-if="logo.light && logo.dark"
      :to="localePath('/')"
      class="focus-ring flex items-center gap-2.5 rounded-md"
      :aria-label="`${title} home`"
    >
      <img :src="logo.light" width="28" height="28" class="size-7 shrink-0 dark:hidden" alt="">
      <img :src="logo.dark" width="28" height="28" class="hidden size-7 shrink-0 dark:block" alt="">
      <span v-if="showTitle && title" class="whitespace-nowrap text-sm font-semibold sm:text-base">
        <span class="sm:hidden">Docker to K8s</span>
        <span class="hidden sm:inline">{{ $t(title) }}</span>
      </span>
    </NuxtLinkLocale>
  </div>
</template>

<script setup lang="ts">
const { logo, title, showTitle } = useConfig().value.header;
const { localePath } = useI18nDocs();
</script>
