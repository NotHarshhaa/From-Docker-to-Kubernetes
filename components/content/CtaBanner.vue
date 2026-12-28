<template>
  <section class="bg-primary text-primary-foreground mx-auto my-10 flex max-w-6xl flex-col items-start justify-between gap-6 rounded-2xl p-8 md:flex-row md:items-center md:p-12">
    <div>
      <h2 class="text-balance text-2xl font-semibold tracking-tight md:text-3xl">
        {{ title }}
      </h2>
      <p class="mt-2 max-w-xl opacity-90">
        {{ description }}
      </p>
    </div>
    <NuxtLinkLocale
      :to="to"
      class="bg-background text-foreground inline-flex h-11 shrink-0 items-center gap-2 rounded-md px-6 font-medium transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
    >
      {{ action }}
      <Icon name="lucide:arrow-right" class="size-4" />
    </NuxtLinkLocale>
  </section>
</template>

<script setup lang="ts">
const {
  title = 'Ready to run your first container?',
  description = 'Install Docker, then follow the first guide. It takes one command to get going.',
  action = 'Set up your environment',
  to = '/getting-started/installation',
} = defineProps<{
  title?: string;
  description?: string;
  action?: string;
  to?: string;
}>();
</script>
