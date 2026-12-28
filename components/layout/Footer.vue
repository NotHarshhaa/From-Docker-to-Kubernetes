<template>
  <footer class="border-t px-4 md:px-8">
    <div class="mx-auto max-w-6xl py-12">
      <div class="grid grid-cols-2 gap-8 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <div class="col-span-2 md:col-span-1">
          <LayoutHeaderLogo />
          <p class="text-muted-foreground mt-3 max-w-xs text-sm">
            A free, open-source path from your first container to production Kubernetes.
          </p>
        </div>
        <nav v-for="group in groups" :key="group.title" :aria-label="group.title">
          <h2 class="text-sm font-semibold">
            {{ group.title }}
          </h2>
          <ul class="mt-3 space-y-2.5">
            <li v-for="link in group.links" :key="link.to">
              <NuxtLinkLocale :to="link.to" :target="link.target" class="focus-ring text-muted-foreground hover:text-foreground rounded-sm text-sm">
                {{ link.title }}
              </NuxtLinkLocale>
            </li>
          </ul>
        </nav>
      </div>
      <p v-if="footer.showCredits ?? true" class="text-muted-foreground mt-10 border-t pt-6 text-sm">
        {{ footer.credits }}
      </p>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { footer } = useConfig().value;

const groups = computed(() => [
  {
    title: 'Learn',
    links: [
      { title: 'Getting started', to: '/getting-started/introduction', target: undefined },
      { title: 'Docker', to: '/learn-docker/docker/containers', target: undefined },
      { title: 'Kubernetes', to: '/learn-kubernetes/kubernetes/architecture', target: undefined },
      { title: 'Blog', to: '/blog', target: undefined },
    ],
  },
  {
    title: 'Tools',
    links: [
      { title: 'Dockerfile generator', to: '/tools/dockerfile-generator', target: undefined },
      { title: 'CLI cheat sheet', to: '/tools/cheat-sheet', target: undefined },
    ],
  },
  {
    title: 'Connect',
    // Managed in app.config.ts
    links: footer.links.filter((link: any) => link.to.startsWith('http')),
  },
]);
</script>
