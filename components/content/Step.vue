<!-- A single numbered step, used as `::step{number="1"}` inside a list of steps. -->
<template>
  <div class="relative border-l pb-8 pl-8 last:border-l-transparent last:pb-0">
    <span class="bg-primary text-primary-foreground absolute -left-3.5 top-0 flex size-7 items-center justify-center rounded-full font-mono text-sm font-medium">
      {{ number }}
    </span>
    <div class="[&>*:first-child]:mt-0">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ number?: number | string }>();
</script>
