<template>
  <DefaultLayout>
    <div class="orders-page">
      <h1 class="text-h5 font-weight-bold mb-1">Meus Pedidos</h1>
      <p class="text-body-2 text-grey-darken-1 mb-4">
        Consulte registros de pedidos e pagamentos vinculados à sua loja.
      </p>
      <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
      <v-card class="mb-4" variant="outlined">
        <v-card-text>
          <v-row align="center">
            <v-col cols="12" md="9">
              <v-text-field v-model="searchQuery" label="Buscar por número do registro"
                prepend-inner-icon="mdi-magnify" variant="outlined" hide-details clearable />
            </v-col>
            <v-col cols="12" md="3">
              <v-btn block color="primary" :loading="loading" @click="loadOrders">Atualizar</v-btn>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
      <v-progress-linear v-if="loading" indeterminate class="mb-4" />
      <EmptyState v-else-if="!error && !filteredOrders.length"
        icon="mdi-clipboard-list-outline" title="Nenhum pedido encontrado"
        description="Não há registros para esta loja ou para a busca realizada." />
      <v-row v-else>
        <v-col v-for="order in filteredOrders" :key="order.id" cols="12">
          <v-card variant="outlined">
            <v-card-title>Registro #{{ order.id }}</v-card-title>
            <v-card-text>
              <div class="mb-2">Cliente: #{{ order.cliente_id || 'Não identificado' }}</div>
              <div class="mb-2">Entrega: {{ order.tipo_de_entrega || 'Não informada' }}</div>
              <div class="mb-2">Situação: {{ order.entregue ? 'Entregue' : 'A entregar' }}</div>
              <v-chip :color="order.pagamento_realizado ? 'success' : 'warning'" size="small" class="mb-3">
                Pagamento {{ order.pagamento_realizado ? 'registrado' : 'pendente' }}
              </v-chip>
              <v-divider class="mb-3" />
              <div v-for="item in order.itens" :key="item.id" class="mb-1">
                Item #{{ item.id }} — {{ item.quantidade || 0 }} un. — R$ {{ formatPrice(item.valor) }}
              </div>
              <div class="font-weight-bold mt-2">
                Soma dos itens: R$ {{ formatPrice(total(order.itens)) }}
              </div>
              <p class="text-caption mt-2 mb-0">
                O sistema original registra pagamento como sim/não. Detalhes Pix e comprovantes
                serão incorporados nas próximas histórias.
              </p>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </div>
  </DefaultLayout>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import DefaultLayout from '../layouts/DefaultLayout.vue'
import EmptyState from '../components/EmptyState.vue'
import { apiService } from '../services/api'

export default {
  name: 'OrdersPage',
  components: { DefaultLayout, EmptyState },
  setup() {
    const orders = ref([])
    const loading = ref(false)
    const error = ref('')
    const searchQuery = ref('')
    const filteredOrders = computed(() => orders.value.filter(order =>
      String(order.id).includes((searchQuery.value || '').trim())
    ))

    const loadOrders = async () => {
      loading.value = true
      error.value = ''
      try {
        const response = await apiService.getFarmerOrders()
        orders.value = Array.isArray(response.data?.data) ? response.data.data : []
      } catch (err) {
        orders.value = []
        if (err.response?.status === 401) error.value = 'Faça login para consultar os pedidos.'
        else if (err.response?.status === 403) error.value = 'Sua conta não possui uma loja autorizada.'
        else error.value = 'Não foi possível carregar os registros desta loja.'
      } finally {
        loading.value = false
      }
    }
    const total = (items = []) => items.reduce((sum, item) =>
      sum + Number(item.valor || 0) * Number(item.quantidade || 0), 0
    )
    const formatPrice = (value) => Number(value || 0).toLocaleString('pt-BR', {
      minimumFractionDigits: 2, maximumFractionDigits: 2,
    })
    onMounted(loadOrders)
    return { orders, loading, error, searchQuery, filteredOrders, loadOrders, total, formatPrice }
  },
}
</script>

<style scoped>
.orders-page { max-width: 1200px; margin: 0 auto; }
</style>
