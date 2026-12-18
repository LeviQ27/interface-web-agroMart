<template>
  <v-app>
    <!-- Indicador de conexão -->
    <div 
      v-if="!appStore.isOnline" 
      class="connection-indicator"
    >
      <v-icon
        small
        class="mr-1"
      >
        mdi-wifi-off
      </v-icon>
      Sem conexão com a internet
    </div>

    <!-- Loading global -->
    <div
      v-if="appStore.isLoading"
      class="loading-overlay"
    >
      <v-progress-circular
        indeterminate
        size="64"
        color="primary"
      />
    </div>

    <!-- Layout principal -->
    <v-main :class="{ 'has-bottom-nav': showNavigation }">
      <router-view />
    </v-main>

    <!-- Menu responsivo: no celular, parte do próximo item indica rolagem horizontal. -->
    <nav
      v-if="showNavigation"
      class="mobile-nav"
      aria-label="Navegação principal"
    >
      <div class="nav-scroll">
        <v-btn
          v-for="route in mainRoutes"
          :key="route.name"
          :title="route.meta.title"
          :class="['nav-item', { 'nav-item-active': currentRoute === route.name }]"
          variant="text"
          stacked
          @click="$router.push({ name: route.name })"
        >
          <span
            v-if="route.name === 'Assinaturas'"
            aria-hidden="true"
            style="font-size: 23px; line-height: 1"
          >📅</span>
          <v-icon
            v-else
            :icon="route.meta.icon"
            size="23"
          />
          <span class="nav-label">{{ route.meta.title }}</span>
        </v-btn>
      </div>
    </nav>

    <!-- Snackbar para mensagens -->
    <v-snackbar
      v-model="appStore.snackbar.show"
      :color="appStore.snackbar.color"
      :timeout="appStore.snackbar.timeout"
      location="top"
    >
      {{ appStore.snackbar.message }}
      
      <template #actions>
        <v-btn
          variant="text"
          @click="appStore.hideSnackbar()"
        >
          Fechar
        </v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script>
import { computed, onMounted, nextTick, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useAppStore } from './store/app';
import { useAuthStore } from './store/auth';

export default {
  name: 'App',
  setup() {
    const route = useRoute();
    const appStore = useAppStore();
    const authStore = useAuthStore();

    // Rotas principais para navegação inferior
    const mainRoutes = [
      { name: 'Home', meta: { title: 'Início', icon: 'mdi-home' } },
      { name: 'Produtos', meta: { title: 'Produtos', icon: 'mdi-package-variant' } },
      { name: 'Cestas', meta: { title: 'Cestas', icon: 'mdi-basket' } },
      { name: 'Assinaturas', meta: { title: 'Planos', icon: 'mdi-calendar-repeat' } },
      { name: 'Pedidos', meta: { title: 'Pedidos', icon: 'mdi-clipboard-list' } },
      { name: 'Pagamentos', meta: { title: 'Pagamentos', icon: 'mdi-cash-multiple' } },
      { name: 'Perfil', meta: { title: 'Perfil', icon: 'mdi-account' } },
    ];

    const currentRoute = computed({
      get: () => route.name,
      set: () => {}, // Navegação é feita pelo click do botão
    });

    // Mostrar navegação apenas se estiver autenticado e não estiver na página de login
    const showNavigation = computed(() => {
      return authStore.isAuthenticated && route.name !== 'Login';
    });

    watch(() => route.fullPath, async () => {
      await nextTick();
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.querySelector('.v-main')?.scrollTo?.({ top: 0, left: 0, behavior: 'instant' });
    });

    onMounted(() => {
      // Inicializar store da aplicação
      appStore.init();
    });

    return {
      appStore,
      mainRoutes,
      currentRoute,
      showNavigation,
    };
  },
};
</script>

<style scoped>
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.connection-indicator {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background-color: #FF9800;
  color: white;
  text-align: center;
  padding: 8px;
  font-size: 0.875rem;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.has-bottom-nav { padding-bottom: 100px !important; }

/* Conteúdo não cobre o rodapé fixo. */
.mobile-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 110;
  background: rgb(var(--v-theme-surface, 255, 255, 255));
  border-top: 1px solid #e0e0e0;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.06);
}

.nav-scroll {
  display: flex;
  align-items: stretch;
  justify-content: flex-start;
  gap: 4px;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 2px 10px env(safe-area-inset-bottom, 0px);
  scroll-padding-left: 10px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.nav-scroll::-webkit-scrollbar { display: none; }

.nav-item {
  flex: 0 0 90px;
  min-width: 90px !important;
  max-width: 90px !important;
  height: 62px !important;
  padding: 5px 4px !important;
  opacity: 0.75;
}

.nav-item-active {
  opacity: 1;
  color: rgb(var(--v-theme-primary)) !important;
  border-bottom: 3px solid rgb(var(--v-theme-primary));
}

.nav-item :deep(.v-btn__content) {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 3px;
}

.nav-label {
  display: block;
  max-width: 100%;
  font-size: 11px;
  line-height: 1.2;
  white-space: nowrap;
  text-align: center;
}

@media (max-width: 767px) {
  .mobile-nav::after {
    content: '';
    position: absolute;
    right: 0;
    bottom: 0;
    height: 62px;
    width: 22px;
    pointer-events: none;
    background: linear-gradient(to right, transparent, rgba(255,255,255,0.94));
  }
  /* Itens com largura calculada para mostrar 3 itens inteiros e parte do quarto.
     O teto evita botões excessivamente largos nos celulares maiores. */
  .nav-item {
    flex: 0 0 clamp(80px, calc((100vw - 40px) / 3.5), 110px);
    width: clamp(80px, calc((100vw - 40px) / 3.5), 110px) !important;
    min-width: clamp(80px, calc((100vw - 40px) / 3.5), 110px) !important;
    max-width: clamp(80px, calc((100vw - 40px) / 3.5), 110px) !important;
  }
}

/* Telas largas: itens centralizados, sem vazio assimétrico no rodapé. */
@media (min-width: 768px) {
  .nav-scroll { justify-content: center; }
}
</style>
