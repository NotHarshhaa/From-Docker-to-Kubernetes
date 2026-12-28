<template>
  <ol class="grid gap-8 md:grid-cols-3 md:gap-6">
    <li v-for="(step, i) in steps" :key="step.to" class="relative">
      <!-- Connector to the next phase -->
      <span v-if="i < steps.length - 1" class="bg-border absolute left-12 right-0 top-5 hidden h-px md:block" aria-hidden="true" />
      <span class="border-primary text-primary bg-background relative flex size-10 items-center justify-center rounded-full border-2 font-semibold">{{ i + 1 }}</span>
      <h3 class="mt-4 text-lg font-semibold">
        {{ step.title }}
      </h3>
      <p class="text-muted-foreground mt-1.5">
        {{ step.description }}
      </p>
      <NuxtLinkLocale :to="step.to" class="focus-ring text-primary mt-3 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium underline-offset-4 hover:underline">
        {{ step.cta }}
        <Icon name="lucide:arrow-right" class="size-4" />
      </NuxtLinkLocale>
    </li>
  </ol>
</template>

<script setup lang="ts">
const steps = [
  {
    title: 'Package one app',
    description: 'Learn containers, images, volumes, and networking, then write lean multi-stage Dockerfiles.',
    to: '/learn-docker/docker/containers',
    cta: 'Start with containers',
  },
  {
    title: 'Run several together',
    description: 'Describe services, databases, and health checks in one Compose file and start them with one command.',
    to: '/learn-docker/docker/docker-compose',
    cta: 'Continue to Compose',
  },
  {
    title: 'Operate a cluster',
    description: 'Deploy to Kubernetes with rolling updates, ingress, autoscaling, and GitOps.',
    to: '/learn-kubernetes/kubernetes/architecture',
    cta: 'Move to Kubernetes',
  },
];
</script>
