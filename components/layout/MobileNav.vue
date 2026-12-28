<!-- Visible until `lg`, where the header navigation takes over. -->
<template>
  <UiSheet v-model:open="open">
    <UiSheetTrigger as-child>
      <UiButton variant="ghost" size="icon" class="-ml-2 lg:hidden" aria-label="Open navigation">
        <Icon name="lucide:menu" size="18" />
      </UiButton>
    </UiSheetTrigger>
    <UiSheetContent side="left" class="pr-0">
      <UiDialogTitle class="sr-only">
        Navigation
      </UiDialogTitle>
      <UiDialogDescription class="sr-only">
        Site sections and guides
      </UiDialogDescription>
      <LayoutHeaderLogo />
      <LayoutAside is-mobile />
    </UiSheetContent>
  </UiSheet>
</template>

<script setup lang="ts">
const open = ref(false);
const route = useRoute();

watch(() => route.path, () => {
  open.value = false;
});
</script>
