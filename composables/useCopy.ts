/** Clipboard helper that reports success and failure for a short time. */
export function useCopy(resetAfter = 2000) {
  const copiedKey = ref<string | null>(null);
  const copyFailed = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function copy(text: string, key = 'default') {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(text);
      copiedKey.value = key;
      copyFailed.value = false;
    } catch {
      copiedKey.value = null;
      copyFailed.value = true;
    }
    timer = setTimeout(() => {
      copiedKey.value = null;
      copyFailed.value = false;
    }, resetAfter);
  }

  onBeforeUnmount(() => clearTimeout(timer));

  return { copy, copiedKey, copied: computed(() => copiedKey.value !== null), copyFailed };
}
