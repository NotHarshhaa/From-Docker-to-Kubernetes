<template>
  <div v-if="open" class="bg-primary text-primary-foreground relative z-50">
    <div class="mx-auto flex min-h-10 max-w-screen-2xl items-center gap-2 px-4 md:px-8">
      <component
        :is="to ? NuxtLinkLocale : 'p'"
        v-bind="to ? { to, target: target ?? '_self' } : {}"
        class="group flex flex-1 items-center justify-center gap-2 py-2 text-center text-sm font-medium"
      >
        <span :class="to && 'underline-offset-4 group-hover:underline'">{{ content }}</span>
        <Icon v-if="to" name="lucide:arrow-right" class="hidden size-4 shrink-0 sm:block" />
      </component>
      <button
        v-if="showClose"
        type="button"
        aria-label="Dismiss announcement"
        class="flex size-8 shrink-0 items-center justify-center rounded-md hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-current"
        @click="dismissed = content"
      >
        <Icon name="lucide:x" class="size-4" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { NuxtLinkLocale } from '#components';

const { showClose, content, to, target } = useConfig().value.banner;

// Remember which announcement was dismissed, so the next release shows again.
const dismissed = useCookie<string>('banner-dismissed', { default: () => '', maxAge: 60 * 60 * 24 * 365 });
const open = computed(() => dismissed.value !== content);
</script>
