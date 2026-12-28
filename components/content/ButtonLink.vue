<!-- Extends the theme button with the `icon` and `text` shorthands used in the docs. -->
<template>
  <UiButton as-child :variant :size>
    <NuxtLinkLocale :to="to || href" :target="blank ? '_blank' : target">
      <SmartIcon v-if="leftIcon || icon" :name="(leftIcon || icon)!" />
      <template v-if="text">{{ text }}</template>
      <ContentSlot v-else unwrap="p" />
      <SmartIcon v-if="rightIcon" :name="rightIcon" />
    </NuxtLinkLocale>
  </UiButton>
</template>

<script setup lang="ts">
defineProps<{
  variant?: 'default' | 'link' | 'destructive' | 'outline' | 'secondary' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  icon?: string;
  text?: string;
  leftIcon?: string;
  rightIcon?: string;
  to?: string;
  href?: string;
  target?: '_blank' | '_parent' | '_self' | '_top';
  blank?: boolean;
}>();
</script>
