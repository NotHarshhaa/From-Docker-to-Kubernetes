<!-- `::card-grid` is used across the blog posts; the theme only ships CardGroup. -->
<template>
  <CardGroup :cols="Number(cols) as 2">
    <slot />
  </CardGroup>
</template>

<script setup lang="ts">
const { cols = 2 } = defineProps<{ cols?: number | string }>();
</script>
