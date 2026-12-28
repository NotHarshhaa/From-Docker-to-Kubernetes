<template>
  <section class="mx-auto max-w-6xl border-t py-14 md:py-20">
    <h2 class="text-balance text-3xl font-semibold tracking-tight">
      {{ title }}
    </h2>
    <p v-if="description" class="text-muted-foreground mt-3 max-w-2xl text-lg">
      {{ description }}
    </p>
    <div class="mt-8">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ title: string; description?: string }>();
</script>
