<!-- Overrides the theme component, which passed the URL as the link `target`. -->
<template>
  <UiCollapsible v-if="item.links" v-model:open="isOpen">
    <UiCollapsibleTrigger class="focus-ring flex w-full items-center justify-between rounded-md p-2 text-left font-medium">
      {{ $t(item.title) }}
      <Icon name="lucide:chevron-down" class="text-muted-foreground size-4 transition-transform" :class="isOpen && 'rotate-180'" />
    </UiCollapsibleTrigger>
    <UiCollapsibleContent>
      <ul class="pb-2 pl-1">
        <li v-for="link in item.links" :key="link.title">
          <NuxtLinkLocale :to="localePath(link.to)" :target="link.target" class="focus-ring hover:bg-muted flex items-center gap-2.5 rounded-md px-2 py-2">
            <SmartIcon v-if="link.icon" :name="link.icon" :size="16" class="text-muted-foreground shrink-0" />
            {{ $t(link.title) }}
          </NuxtLinkLocale>
        </li>
      </ul>
    </UiCollapsibleContent>
  </UiCollapsible>
  <NuxtLinkLocale v-else :to="localePath(item.to)" :target="item.target" class="focus-ring hover:bg-muted flex rounded-md p-2 font-medium">
    {{ $t(item.title) }}
  </NuxtLinkLocale>
</template>

<script setup lang="ts">
const props = defineProps<{
  item: any;
  index: number;
}>();
const { localePath } = useI18nDocs();

const collapsed = useCollapsedMap();
const key = `mobile-header-nav${props.index}`;
const isOpen = ref(collapsed.value.get(key) ?? false);
watch(isOpen, open => collapsed.value.set(key, open));
</script>
