<!--
  Overrides the theme card. The original renders a fragment-like wrapper that
  drops `class`, and offsets every card but the first inside plain grids.
-->
<template>
  <component
    :is="to ? NuxtLinkLocale : 'div'"
    v-bind="to ? { to, target } : {}"
    class="docs-card group/card focus-ring block h-full rounded-xl"
  >
    <UiCard
      :class="[
        'relative flex h-full flex-col overflow-hidden rounded-xl shadow-none transition-colors',
        to && 'group-hover/card:border-primary/50 group-hover/card:bg-muted/40',
        inStack && 'mb-0 rounded-none border-none',
        $attrs.class,
      ]"
    >
      <NuxtImg v-if="img" :src="img" :alt="title ?? ''" class="w-full border-b" loading="lazy" />
      <div v-if="hasHeader" class="flex gap-3 p-5" :class="[!horizontal && 'flex-col', hasContent && 'pb-0']">
        <SmartIcon v-if="icon" :name="icon" :size="iconSize" class="text-primary shrink-0" />
        <div class="min-w-0 space-y-1.5">
          <h3 v-if="title || $slots.title" class="text-base font-semibold leading-snug" :class="to && !img && 'pr-6'">
            <ContentSlot :use="$slots.title" unwrap="p" />
            {{ title }}
          </h3>
          <div v-if="description || $slots.description" class="text-muted-foreground text-sm leading-relaxed">
            <ContentSlot :use="$slots.description" unwrap="p" />
            {{ description }}
          </div>
        </div>
      </div>
      <div v-if="hasContent" class="p-5 text-sm leading-relaxed" :class="hasHeader && 'pt-3'">
        <ContentSlot :use="$slots.content" unwrap="p" />
        <ContentSlot unwrap="p" />
        {{ content }}
      </div>
      <div v-if="footer || $slots.footer" class="text-muted-foreground mt-auto px-5 pb-5 text-sm">
        <ContentSlot :use="$slots.footer" unwrap="p" />
        {{ footer }}
      </div>
      <SmartIcon
        v-if="to && showLinkIcon && !img"
        :name="target === '_blank' ? 'lucide:arrow-up-right' : 'lucide:arrow-right'"
        :size="16"
        class="text-muted-foreground group-hover/card:text-primary absolute right-5 top-5 transition-transform group-hover/card:translate-x-0.5"
      />
    </UiCard>
  </component>
</template>

<script setup lang="ts">
import { NuxtLinkLocale } from '#components';

defineOptions({ inheritAttrs: false });

const {
  title,
  description,
  content,
  icon,
  showLinkIcon = true,
  horizontal = false,
  iconSize = 22,
} = defineProps<{
  title?: string;
  description?: string;
  footer?: string;
  content?: string;
  to?: string;
  target?: '_blank' | '_parent' | '_self' | '_top';
  icon?: string;
  iconSize?: number;
  inStack?: boolean;
  img?: string;
  showLinkIcon?: boolean;
  horizontal?: boolean;
}>();

const slots = defineSlots<Record<'default' | 'title' | 'description' | 'content' | 'footer', () => any>>();

const hasHeader = computed(() => Boolean(icon || title || slots.title || description || slots.description));
const hasContent = computed(() => Boolean(content || slots.content || slots.default));
</script>
