<template>
  <v-alert
    v-if="!hidden"
    v-bind="$attrs"
    class="agromart-dismissible-alert"
  >
    <slot />
    <template #append>
      <v-btn
        icon="mdi-close"
        size="x-small"
        variant="text"
        aria-label="Ocultar este aviso"
        @click="dismiss"
      />
    </template>
  </v-alert>
</template>
<script setup>
import { computed, ref, onMounted, onUnmounted, useSlots } from 'vue';
import { useRoute } from 'vue-router';
const route = useRoute();
const slots = useSlots();
const hidden = ref(false);
const contentText = vnode => {
  if (Array.isArray(vnode)) return vnode.map(contentText).join('');
  if (!vnode || typeof vnode === 'boolean') return '';
  if (typeof vnode === 'string' || typeof vnode === 'number') return String(vnode);
  return contentText(vnode.children);
};
// The source location and message define one preference per notice.
const key = computed(() => `agromart:notice:${route.path}:${contentText(slots.default?.() || []).trim().slice(0, 180)}`);
const sync = () => { hidden.value = localStorage.getItem(key.value) === 'hidden'; };
const dismiss = () => { localStorage.setItem(key.value, 'hidden'); hidden.value = true; };
onMounted(() => { sync(); window.addEventListener('agromart:restore-notices', sync); });
onUnmounted(() => window.removeEventListener('agromart:restore-notices', sync));
</script>
<style scoped>
.agromart-dismissible-alert { min-width:0; max-width:100%; overflow-wrap:anywhere; word-break:break-word; white-space:normal; }
</style>
