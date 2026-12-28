<template>
  <UiTabs v-model="active">
    <div class="-mx-4 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
      <UiTabsList>
        <UiTabsTrigger v-for="track in tracks" :key="track.label" :value="track.label">
          {{ track.label }}
        </UiTabsTrigger>
      </UiTabsList>
    </div>
    <UiTabsContent v-for="track in tracks" :key="track.label" :value="track.label" class="mt-5">
      <ul class="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="topic in track.topics" :key="topic.to" class="border-t">
          <NuxtLinkLocale :to="topic.to" class="focus-ring group flex h-full gap-3.5 rounded-md py-5">
            <Icon :name="topic.icon" class="text-primary mt-0.5 size-5 shrink-0" />
            <span>
              <span class="group-hover:text-primary block font-medium transition-colors">{{ topic.title }}</span>
              <span class="text-muted-foreground mt-1 block text-sm">{{ topic.description }}</span>
            </span>
          </NuxtLinkLocale>
        </li>
      </ul>
    </UiTabsContent>
  </UiTabs>
</template>

<script setup lang="ts">
const tracks = [
  {
    label: 'Docker',
    topics: [
      { title: 'Containers & Lifecycle', icon: 'lucide:box', to: '/learn-docker/docker/containers', description: 'Container isolation, states, exec, logging, and namespace/cgroup mechanics.' },
      { title: 'Images & Multi-Stage Builds', icon: 'lucide:copy', to: '/learn-docker/docker/images', description: 'Dockerfile optimization, layer caching, distroless images, and slim footprints.' },
      { title: 'Networking Models', icon: 'lucide:network', to: '/learn-docker/docker/networking', description: 'Bridge, host, overlay networks, DNS resolution, and inter-container communication.' },
      { title: 'Volumes & Storage Drivers', icon: 'lucide:database', to: '/learn-docker/docker/volumes', description: 'Bind mounts, named volumes, tmpfs, backup workflows, and storage driver performance.' },
      { title: 'Docker Compose Stacks', icon: 'lucide:layers', to: '/learn-docker/docker/docker-compose', description: 'Multi-container orchestration, compose v2 specs, healthchecks, and secrets.' },
      { title: 'Hardened Container Security', icon: 'lucide:shield', to: '/learn-docker/docker/security', description: 'Rootless mode, vulnerability scanning with Trivy, seccomp, and user namespaces.' },
      { title: 'Registry & Distribution', icon: 'lucide:share-2', to: '/learn-docker/docker/registry-distribution', description: 'Self-hosted registries, authentication, image tagging conventions, and push/pull mirrors.' },
      { title: 'CI/CD & Multi-Arch Buildx', icon: 'lucide:cpu', to: '/learn-docker/docker/cicd-integration', description: 'Automated image building in pipelines with Buildx and multi-architecture targets.' },
      { title: 'AI/ML & GPU Acceleration', icon: 'lucide:sparkles', to: '/learn-docker/docker/docker-for-ai-ml', description: 'NVIDIA Container Toolkit, CUDA environments, and LLM inference containerization.' },
    ],
  },
  {
    label: 'Kubernetes core',
    topics: [
      { title: 'Cluster Architecture', icon: 'lucide:cpu', to: '/learn-kubernetes/kubernetes/architecture', description: 'Control plane (API Server, etcd, scheduler, controllers) and kubelet worker node design.' },
      { title: 'Pods & Workload Controllers', icon: 'lucide:box-select', to: '/learn-kubernetes/kubernetes/workloads', description: 'Deployments, ReplicaSets, Jobs, CronJobs, restart policies, and rollout strategies.' },
      { title: 'Services, Ingress & CNI', icon: 'lucide:webhook', to: '/learn-kubernetes/kubernetes/networking', description: 'ClusterIP, NodePort, LoadBalancer, Ingress controllers, and CNI networking plugins.' },
      { title: 'Persistent Storage & CSI', icon: 'lucide:hard-drive', to: '/learn-kubernetes/kubernetes/storage', description: 'StorageClasses, PVs, PVCs, dynamic volume provisioning, and reclaim policies.' },
      { title: 'ConfigMaps & Secrets', icon: 'lucide:key', to: '/learn-kubernetes/kubernetes/config-secrets', description: 'Decoupled application configuration, secret encryption at rest, and Vault integration.' },
      { title: 'StatefulSets & DaemonSets', icon: 'lucide:database', to: '/learn-kubernetes/kubernetes/statefulsets-daemonsets', description: 'Stable network identities, ordered rollouts, and node-level background agents.' },
      { title: 'Service Mesh & Ingress', icon: 'lucide:waypoints', to: '/learn-kubernetes/kubernetes/service-mesh-ingress', description: 'API gateways, mutual TLS, traffic shaping, and distributed tracing.' },
    ],
  },
  {
    label: 'Advanced',
    topics: [
      { title: 'GitOps with ArgoCD & Flux', icon: 'lucide:git-merge', to: '/learn-kubernetes/kubernetes/gitops', description: 'Declarative continuous delivery, automated drift detection, and canary rollouts.' },
      { title: 'Gateway API & Service Mesh', icon: 'lucide:route', to: '/learn-kubernetes/kubernetes/gateway-api', description: 'Next-gen Kubernetes Gateway API, Istio mutual TLS, traffic shifting, and observability.' },
      { title: 'KEDA Event-Driven Autoscaling', icon: 'lucide:activity', to: '/learn-kubernetes/kubernetes/kubernetes-event-driven-autoscaling', description: 'Scale to zero and scale out based on Kafka topics, RabbitMQ queues, and cloud metrics.' },
      { title: 'Operators & CRDs', icon: 'lucide:blocks', to: '/learn-kubernetes/kubernetes/operators-crds', description: 'Extending the Kubernetes API with custom controllers, reconciliation loops, and SDKs.' },
      { title: 'Cloud-Native Security & RBAC', icon: 'lucide:shield-alert', to: '/learn-kubernetes/kubernetes/cloud-native-security', description: 'Role-based access control, security contexts, admission webhooks, and runtime audit.' },
      { title: 'FinOps & Cost Optimization', icon: 'lucide:wallet', to: '/learn-kubernetes/kubernetes/cost-optimization-finops', description: 'Right-sizing resource requests, Spot instance strategies, Kubecost, and cluster efficiency.' },
      { title: 'AI/ML Workloads', icon: 'lucide:cpu', to: '/learn-kubernetes/kubernetes/kubernetes-ai-ml-workloads', description: 'GPU node pools, batch training jobs, and autoscaled LLM inference services.' },
    ],
  },
  {
    label: 'Operations',
    topics: [
      { title: 'Pod Security Standards', icon: 'lucide:shield-check', to: '/learn-kubernetes/kubernetes/kubernetes-pod-security-standards', description: 'Privileged, baseline, and restricted policy levels enforced at namespace boundaries.' },
      { title: 'Monitoring & Logging', icon: 'lucide:gauge', to: '/learn-kubernetes/kubernetes/monitoring-logging', description: 'Prometheus metrics, Grafana dashboards, Fluentbit, and OpenTelemetry instrumentation.' },
      { title: 'Backup & Disaster Recovery', icon: 'lucide:rotate-ccw', to: '/learn-kubernetes/kubernetes/backup-disaster-recovery', description: 'Velero backups, etcd snapshots, volume replication, and cross-region recovery.' },
      { title: 'Multi-Cluster Management', icon: 'lucide:globe', to: '/learn-kubernetes/kubernetes/multi-cluster-management', description: 'Cluster API, fleet management, centralized policies, and global service meshes.' },
      { title: 'Resource Requests & Limits', icon: 'lucide:sliders', to: '/learn-kubernetes/kubernetes/kubernetes-resource-requests-limits', description: 'CPU/Memory request-to-limit ratios, QoS classes (Guaranteed, Burstable), and OOM prevention.' },
      { title: 'Topology Spread Constraints', icon: 'lucide:split', to: '/learn-kubernetes/kubernetes/kubernetes-topology-spread-constraints', description: 'Distribute pods evenly across availability zones, nodes, and regions for high availability.' },
    ],
  },
];

const active = ref(tracks[0]!.label);
</script>
