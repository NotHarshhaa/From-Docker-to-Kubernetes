<template>
  <NuxtLinkLocale
    v-if="prevNext?._path"
    :to="prevNext._path"
    class="focus-ring hover:border-primary/50 hover:bg-muted/40 mb-4 flex min-w-0 items-center gap-3 rounded-xl border p-4 transition-colors lg:basis-[calc(50%-0.5rem)]"
    :class="side === 'right' && 'justify-end text-right'"
  >
    <Icon v-if="side === 'left'" name="lucide:arrow-left" class="text-muted-foreground size-5 shrink-0" />
    <span class="min-w-0">
      <span class="text-muted-foreground block text-sm">{{ side === 'left' ? 'Previous' : 'Next' }}</span>
      <span class="block font-medium">{{ prevNext.title }}</span>
    </span>
    <Icon v-if="side === 'right'" name="lucide:arrow-right" class="text-muted-foreground size-5 shrink-0" />
  </NuxtLinkLocale>
</template>

<script setup lang="ts">
defineProps<{
  prevNext: any;
  side: 'left' | 'right';
}>();
</script>
