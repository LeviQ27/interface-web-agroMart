<template>
  <DefaultLayout>
    <div class="payments-page">
      <div class="d-flex flex-wrap align-start justify-space-between ga-3 mb-4">
        <div>
          <h1 class="text-h5 font-weight-bold mb-1">
            Pagamentos Pix
          </h1>
          <p class="text-body-2 text-grey-darken-1 mb-0">
            Gere cobranças Pix com ou sem pedido vinculado, acompanhe comprovantes e valide pagamentos.
          </p>
        </div>
        <v-btn
          color="primary"
          prepend-icon="mdi-plus"
          @click="openPixDialog"
        >
          Criar nova cobrança
        </v-btn>
      </div>

      <agro-alert
        v-if="paymentStore.error"
        type="warning"
        variant="tonal"
        class="mb-4"
      >
        {{ paymentStore.error }}
      </agro-alert>

      <v-row class="mb-4">
        <v-col
          cols="12"
          md="3"
        >
          <v-card elevation="1">
            <v-card-text>
              <div class="text-caption text-grey-darken-1">
                Pendentes
              </div>
              <div class="text-h5 font-weight-bold">
                {{ summary.pending }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col
          cols="12"
          md="3"
        >
          <v-card elevation="1">
            <v-card-text>
              <div class="text-caption text-grey-darken-1">
                Com comprovante
              </div>
              <div class="text-h5 font-weight-bold">
                {{ summary.receipts }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col
          cols="12"
          md="3"
        >
          <v-card elevation="1">
            <v-card-text>
              <div class="text-caption text-grey-darken-1">
                Aprovados
              </div>
              <div class="text-h5 font-weight-bold">
                {{ summary.approved }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col
          cols="12"
          md="3"
        >
          <v-card elevation="1">
            <v-card-text>
              <div class="text-caption text-grey-darken-1">
                Rejeitados
              </div>
              <div class="text-h5 font-weight-bold">
                {{ summary.rejected }}
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <v-dialog
        v-model="manualPixDialog"
        max-width="520"
      >
        <v-card
          v-if="manualPix"
          class="pa-3"
        >
          <v-card-title>Pix gerado sem pedido</v-card-title>
          <v-card-text class="text-center">
            <p class="mb-3">
              Valor: R$ {{ formatPrice(manualPix.valor) }}
            </p>
            <img
              v-if="manualPix.qr_code_url"
              :src="manualPix.qr_code_url"
              alt="QR Code Pix"
              class="manual-pix-qr"
            >
            <v-textarea
              :model-value="manualPix.pix_copia_cola"
              readonly
              label="Pix Copia e Cola"
              rows="4"
              class="mt-3"
            />
            <v-btn
              color="primary"
              :disabled="!manualPix.pix_copia_cola"
              @click="navigatorClipboardCopy(manualPix.pix_copia_cola)"
            >
              Copiar Pix
            </v-btn>
          </v-card-text>
          <v-card-actions>
            <v-spacer /><v-btn @click="manualPixDialog = false">
              Fechar
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <v-dialog
        v-model="pixDialog"
        max-width="880"
        scrollable
      >
        <v-card>
          <v-card-title class="d-flex align-center justify-space-between">
            <span>Nova cobrança Pix</span>
            <v-btn
              icon="mdi-close"
              variant="text"
              aria-label="Fechar formulário de cobrança"
              :disabled="paymentStore.loading"
              @click="pixDialog = false"
            />
          </v-card-title>
          <v-card-text>
            <v-row>
              <v-col
                cols="12"
                md="5"
              >
                <v-select
                  v-model="selectedOrderId"
                  :items="orderOptions"
                  :loading="paymentStore.ordersLoading"
                  label="Pedido existente (opcional)"
                  variant="outlined"
                  density="comfortable"
                  clearable
                  item-title="title"
                  item-value="value"
                  @update:model-value="fillFromOrder"
                />
              </v-col>
              <v-col
                cols="12"
                md="3"
              >
                <v-text-field
                  v-model="form.referencia_pedido"
                  label="Referência (opcional)"
                  variant="outlined"
                  density="comfortable"
                />
              </v-col>
              <v-col
                cols="12"
                md="2"
              >
                <v-text-field
                  v-model.number="form.valor"
                  label="Valor"
                  prefix="R$"
                  type="number"
                  variant="outlined"
                  density="comfortable"
                />
              </v-col>
              <v-col
                cols="12"
                md="2"
              >
                <v-btn
                  block
                  variant="outlined"
                  :loading="paymentStore.ordersLoading"
                  @click="paymentStore.fetchOrders()"
                >
                  <v-icon class="mr-1">
                    mdi-refresh
                  </v-icon>
                  Pedidos
                </v-btn>
              </v-col>
              <v-col
                cols="12"
                md="4"
              >
                <v-text-field
                  v-model="form.chave_pix"
                  label="Chave Pix da CSA"
                  readonly
                  hint="Configurada em Minha Loja"
                  persistent-hint
                  variant="outlined"
                  density="comfortable"
                />
              </v-col>
              <v-col
                cols="12"
                md="4"
              >
                <v-text-field
                  v-model="form.nome_recebedor"
                  readonly
                  label="Recebedor"
                  variant="outlined"
                  density="comfortable"
                />
              </v-col>
              <v-col
                cols="12"
                md="4"
              >
                <v-text-field
                  v-model="form.cidade_recebedor"
                  label="Cidade"
                  variant="outlined"
                  density="comfortable"
                />
              </v-col>
            </v-row>
          </v-card-text>
          <v-card-actions class="px-4 pb-4 flex-wrap">
            <v-btn
              color="primary"
              :loading="paymentStore.loading"
              @click="generatePayment"
            >
              <v-icon class="mr-1">
                mdi-qrcode
              </v-icon>
              Gerar Pix
            </v-btn>
            <v-btn
              variant="text"
              @click="resetForm"
            >
              Limpar
            </v-btn>
            <v-spacer />
            <v-btn
              variant="text"
              :disabled="paymentStore.loading"
              @click="pixDialog = false"
            >
              Cancelar
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <v-card
        class="mb-4"
        elevation="1"
      >
        <v-card-text>
          <v-row align="center">
            <v-col
              cols="12"
              md="6"
            >
              <v-text-field
                v-model="search"
                label="Buscar por pedido, TXID, recebedor ou status"
                prepend-inner-icon="mdi-magnify"
                variant="outlined"
                density="comfortable"
                hide-details
                clearable
              />
            </v-col>
            <v-col
              cols="12"
              md="4"
            >
              <v-select
                v-model="statusFilter"
                :items="statusOptions"
                label="Status"
                variant="outlined"
                density="comfortable"
                hide-details
              />
            </v-col>
            <v-col
              cols="12"
              md="2"
            >
              <v-btn
                block
                variant="outlined"
                :loading="paymentStore.loading"
                @click="reload"
              >
                <v-icon class="mr-1">
                  mdi-refresh
                </v-icon>
                Atualizar
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>

      <div v-if="paymentStore.loading">
        <v-skeleton-loader
          v-for="n in 3"
          :key="n"
          type="card"
          class="mb-4"
        />
      </div>

      <EmptyState
        v-else-if="filteredPayments.length === 0"
        icon="mdi-cash-clock"
        title="Nenhum pagamento encontrado"
        description="Confira se a API está rodando em http://localhost:1337 e gere uma cobrança Pix vinculada a um pedido."
        :action-text="null"
      />

      <v-card
        v-for="payment in filteredPayments"
        :key="payment.id"
        class="mb-4"
        elevation="2"
      >
        <v-card-text>
          <div class="d-flex align-center justify-space-between mb-3">
            <div>
              <h3 class="text-h6 font-weight-bold">
                {{ payment.referencia_pedido || `Pagamento #${payment.id}` }}
              </h3>
              <p class="text-body-2 text-grey-darken-1 mb-0">
                TXID: {{ payment.txid || 'Não informado' }}
              </p>
              <p class="text-body-2 text-grey-darken-1 mb-0">
                ID API: {{ payment.id }}
              </p>
            </div>
            <div class="d-flex align-center gap-2">
              <v-chip
                v-if="isPaymentFinal(payment)"
                size="small"
                color="grey"
                variant="tonal"
              >
                Decisão final
              </v-chip>
              <v-chip
                :color="statusColor(payment.status)"
                variant="tonal"
              >
                {{ statusText(payment.status) }}
              </v-chip>
            </div>
          </div>

          <div class="mb-3">
            <div class="text-subtitle-1 font-weight-bold mb-1">
              R$ {{ formatPrice(payment.valor) }}
            </div>
            <div class="text-body-2 text-grey-darken-1 mb-2">
              Recebedor: {{ payment.nome_recebedor || payment.loja?.nome_recebedor_pix || payment.loja?.attributes?.nome_recebedor_pix || '-' }} • Chave: {{ payment.chave_pix || '-' }}
            </div>
            <div class="text-body-2 text-grey-darken-1 mb-2">
              Pedido/Extrato vinculado: {{ relatedOrderLabel(payment) }}
            </div>
            <div class="text-body-2 text-grey-darken-1 mb-2">
              Comprovante: {{ receiptLabel(payment) }}
            </div>
            <v-btn
              v-if="payment.ocr_resultado"
              color="primary"
              variant="tonal"
              size="small"
              prepend-icon="mdi-text-box-check-outline"
              class="mt-2"
              @click="openOcrDialog(payment)"
            >
              Ver análise do comprovante
            </v-btn>
            <agro-alert
              type="info"
              variant="tonal"
              density="compact"
              class="mt-2"
            >
              Para cobranças vinculadas a pedidos, o Pix Copia e Cola e o QR Code ficam disponíveis no aplicativo mobile do cliente.
              Cobranças avulsas exibem esses dados ao serem geradas na interface web.
            </agro-alert>
          </div>

          <v-divider class="my-3" />

          <div class="d-flex flex-wrap gap-2">
            <v-btn
              color="success"
              variant="outlined"
              size="small"
              :loading="actionLoading === `approve-${payment.id}`"
              :disabled="isPaymentFinal(payment)"
              @click="approve(payment.id)"
            >
              <v-icon class="mr-1">
                mdi-check-circle
              </v-icon>
              Aprovar
            </v-btn>
            <v-btn
              color="error"
              variant="outlined"
              size="small"
              :loading="actionLoading === `reject-${payment.id}`"
              :disabled="isPaymentFinal(payment)"
              @click="reject(payment.id)"
            >
              <v-icon class="mr-1">
                mdi-close-circle
              </v-icon>
              Rejeitar
            </v-btn>
            <v-btn
              color="info"
              variant="outlined"
              size="small"
              :disabled="!hasReceipt(payment)"
              @click="downloadReceipt(payment)"
            >
              <v-icon class="mr-1">
                mdi-download
              </v-icon>
              Baixar comprovante
            </v-btn>
            <v-btn
              color="grey-darken-1"
              variant="outlined"
              size="small"
              :loading="actionLoading === `delete-${payment.id}`"
              @click="deletePayment(payment.id)"
            >
              <v-icon class="mr-1">
                mdi-delete
              </v-icon>
              Apagar
            </v-btn>
          </div>
        </v-card-text>
      </v-card>
      <v-dialog
        v-model="ocrDialog"
        max-width="840"
        scrollable
      >
        <v-card>
          <v-card-title class="d-flex align-center justify-space-between bg-green text-white">
            <span>Verificação do comprovante</span>
            <v-btn
              icon="mdi-close"
              variant="text"
              color="white"
              aria-label="Fechar análise"
              @click="ocrDialog = false"
            />
          </v-card-title>
          <v-card-text
            v-if="ocrPayment?.ocr_resultado"
            class="pa-4"
          >
            <v-card
              variant="outlined"
              class="mb-3"
              rounded="lg"
            >
              <v-card-text class="ocr-notice-wrap d-flex flex-wrap justify-space-between align-center ga-2">
                <div
                  class="font-weight-bold"
                  style="min-width:0;overflow-wrap:anywhere;flex:1 1 180px;"
                >
                  {{ ocrPayment.referencia_pedido || `Pagamento #${ocrPayment.id}` }}
                </div>
                <v-chip
                  style="max-width:100%;height:auto;white-space:normal;overflow-wrap:anywhere;"
                  :color="ocrPayment.ocr_resultado.campos_divergentes ? 'warning' : 'info'"
                >
                  {{ ocrStatusText(ocrPayment.ocr_resultado) }}
                </v-chip>
              </v-card-text>
            </v-card>
            <v-card
              variant="outlined"
              rounded="lg"
              class="mb-3"
            >
              <v-card-text>
                <div class="text-subtitle-1 font-weight-bold mb-2">
                  Comparação dos dados
                </div>
                <v-table density="comfortable">
                  <thead><tr><th>Informação</th><th>Esperado</th><th>Identificado</th><th>Verificação</th></tr></thead>
                  <tbody>
                    <tr
                      v-for="(check, index) in ocrPayment.ocr_resultado.verificacoes || []"
                      :key="index"
                    >
                      <td>{{ check.campo }}</td>
                      <td>{{ ocrValue(check.esperado, check.campo) }}</td>
                      <td>{{ ocrValue(check.encontrado, check.campo) }}</td>
                      <td>{{ ocrCheckLabel(check.resultado) }}</td>
                    </tr>
                  </tbody>
                </v-table>
              </v-card-text>
            </v-card>
            <v-card
              variant="outlined"
              rounded="lg"
              class="mb-3"
            >
              <v-card-text>
                <v-row
                  dense
                  class="mb-2"
                >
                  <v-col
                    cols="12"
                    sm="4"
                  >
                    <v-sheet
                      rounded="lg"
                      color="green-lighten-5"
                      class="pa-3 text-center h-100"
                    >
                      <div class="text-caption">
                        Campos conferidos
                      </div>
                      <div class="text-h6 font-weight-bold">
                        {{ ocrPayment.ocr_resultado.campos_identificados ?? 0 }}/{{ ocrPayment.ocr_resultado.campos_esperados ?? 0 }}
                      </div>
                    </v-sheet>
                  </v-col>
                  <v-col
                    cols="12"
                    sm="4"
                  >
                    <v-sheet
                      rounded="lg"
                      color="green-lighten-5"
                      class="pa-3 text-center h-100"
                    >
                      <div class="text-caption">
                        Cobertura
                      </div>
                      <div class="text-h6 font-weight-bold">
                        {{ ocrPayment.ocr_resultado.cobertura_verificacao ?? 0 }}%
                      </div>
                    </v-sheet>
                  </v-col>
                  <v-col
                    cols="12"
                    sm="4"
                  >
                    <v-sheet
                      rounded="lg"
                      color="green-lighten-5"
                      class="pa-3 text-center h-100"
                    >
                      <div class="text-caption">
                        Divergências
                      </div>
                      <div class="text-h6 font-weight-bold">
                        {{ ocrPayment.ocr_resultado.campos_divergentes ?? 0 }}
                      </div>
                    </v-sheet>
                  </v-col>
                </v-row>
                <v-card
                  v-if="ocrPayment.ocr_resultado.confianca_ocr != null"
                  variant="tonal"
                  color="green"
                  rounded="lg"
                >
                  <v-card-text class="d-flex justify-space-between align-center flex-wrap ga-2">
                    <span class="font-weight-medium">Qualidade da leitura OCR</span>
                    <span class="text-h6 font-weight-bold">{{ ocrPayment.ocr_resultado.confianca_ocr }}%</span>
                  </v-card-text>
                </v-card>
              </v-card-text>
            </v-card>
            <agro-alert
              type="info"
              variant="tonal"
              density="comfortable"
              class="mb-3"
            >
              A confiança da leitura OCR indica a qualidade da extração de texto, não a autenticidade do comprovante nem a confirmação bancária.
            </agro-alert>
            <agro-alert
              :type="ocrPayment.ocr_resultado.campos_divergentes ? 'warning' : 'info'"
              variant="tonal"
              density="comfortable"
              class="mb-3"
            >
              Resultado documental: {{ ocrPayment.ocr_resultado.mensagem || ocrStatusText(ocrPayment.ocr_resultado) }}. A aprovação permanece manual.
            </agro-alert>
            <agro-alert
              v-for="(aviso, i) in ocrPayment.ocr_resultado.avisos || []"
              :key="i"
              type="warning"
              variant="tonal"
              density="comfortable"
              class="mb-2"
            >
              {{ aviso }}
            </agro-alert>
            <v-card
              variant="outlined"
              rounded="lg"
            >
              <v-card-text>
                <details>
                  <summary
                    class="ocr-text-link"
                    role="button"
                  >
                    Consultar texto reconhecido
                  </summary>
                  <pre class="ocr-raw-text mt-3">{{ ocrPayment.ocr_resultado.texto_extraido || 'Texto indisponível' }}</pre>
                </details>
              </v-card-text>
            </v-card>
          </v-card-text>
          <v-card-actions>
            <v-spacer /><v-btn
              variant="text"
              @click="ocrDialog = false"
            >
              Fechar
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>
  </DefaultLayout>
</template>

<script>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';
import DefaultLayout from '../layouts/DefaultLayout.vue';
import EmptyState from '../components/EmptyState.vue';
import { useAppStore } from '../store/app';
import { usePaymentStore } from '../store/payments';
import { apiService, API_BASE_URL } from '../services/api';
import { watchAgromart } from '../services/liveChanges';

export default {
  name: 'PaymentsPage',
  components: { DefaultLayout, EmptyState },
  setup() {
    const appStore = useAppStore();
    const paymentStore = usePaymentStore();
    const search = ref('');
    const statusFilter = ref('TODOS');
    const selectedOrderId = ref(null);
    const pixDialog = ref(false);
    const openPixDialog = async () => {
      pixDialog.value = true;
      try {
        const response = await apiService.getMyStores();
        const items = response.data?.data || response.data || [];
        myStores.value = (Array.isArray(items) ? items : []).map(item => ({ id: item.id, ...(item.attributes || item) }));
        if (!myStores.value.some(item => Number(item.id) === Number(form.loja))) {
          form.loja = myStores.value.length === 1 ? myStores.value[0].id : null;
        }
        syncReceiver(form.loja);
      } catch (error) { console.warn('Falha ao atualizar configuração Pix da loja:', error); }
      try { await paymentStore.fetchOrders(); } catch (error) { console.warn('Falha ao carregar pedidos:', error); }
    };
    const actionLoading = ref(null);
    const myStores = ref([]);
    const manualPix = ref(null);
    const manualPixDialog = ref(false);
    const navigatorClipboardCopy = async code => {
      try { await navigator.clipboard.writeText(code); appStore.showSnackbar('Pix copiado.', 'success'); }
      catch (_) { appStore.showSnackbar('Não foi possível copiar. Selecione o código acima.', 'warning'); }
    };
    const ocrDialog = ref(false);
    const ocrPayment = ref(null);
    const openOcrDialog = payment => { ocrPayment.value = payment; ocrDialog.value = true; };
    const ocrCheckLabel = status => ({ COMPATIVEL: 'Compatível', DIVERGENTE: 'Divergente', NAO_IDENTIFICADO: 'Não identificado', INFORMATIVO: 'Informativo' }[status] || status || '-');
    const ocrValue = (value, field) => value == null || value === '' ? '-' : (field === 'Valor' ? `R$ ${Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : value);

    const storeName = (id) => myStores.value.find(store => Number(store.id) === Number(id))?.nome || '';
    const syncReceiver = (id) => {
      const store = myStores.value.find(item => Number(item.id) === Number(id));
      form.nome_recebedor = store?.nome_recebedor_pix || '';
      form.chave_pix = store?.chave_pix || '';
      form.cidade_recebedor = store?.cidade_recebedor_pix || 'BRASILIA';
    };

    const form = reactive({
      extrato: null,
      pedido: null,
      referencia_pedido: '',
      valor: 0,
      chave_pix: '',
      nome_recebedor: '',
      cidade_recebedor: 'BRASILIA',
      loja: null,
      consumidor: null,
    });


    const statusOptions = [
      { title: 'Todos', value: 'TODOS' },
      { title: 'Pendente', value: 'PENDENTE' },
      { title: 'Com comprovante', value: 'COMPROVANTE_ENVIADO' },
      { title: 'Aprovado', value: 'APROVADO' },
      { title: 'Rejeitado', value: 'REJEITADO' },
      { title: 'Expirado', value: 'EXPIRADO' },
    ];

    const orderOptions = computed(() => paymentStore.orders.map(order => ({
      title: order.label,
      value: order.id,
    })));

    const summary = computed(() => ({
      pending: paymentStore.payments.filter(item => item.status === 'PENDENTE').length,
      receipts: paymentStore.payments.filter(item => item.status === 'COMPROVANTE_ENVIADO').length,
      approved: paymentStore.payments.filter(item => item.status === 'APROVADO').length,
      rejected: paymentStore.payments.filter(item => item.status === 'REJEITADO').length,
    }));

    const filteredPayments = computed(() => {
      const term = search.value?.toLowerCase() || '';
      return paymentStore.payments.filter((payment) => {
        const matchesStatus = statusFilter.value === 'TODOS' || payment.status === statusFilter.value;
        const matchesSearch = !term || [
          payment.referencia_pedido,
          payment.txid,
          payment.nome_recebedor,
          payment.status,
          payment.id,
        ].some(value => String(value || '').toLowerCase().includes(term));
        return matchesStatus && matchesSearch;
      });
    });

    const isPaymentFinal = (payment) => ['APROVADO', 'REJEITADO'].includes(payment?.status);

    const fillFromOrder = () => {
      const order = paymentStore.orders.find(item => String(item.id) === String(selectedOrderId.value));
      if (!order) {
        form.extrato = null;
        form.pedido = null;
        return;
      }
      form.extrato = null;
      form.pedido = order.id;
      form.referencia_pedido = `Pedido #${order.id}`;
      form.valor = Number(order.total || 0);
      form.loja = order.loja?.id || null;
      syncReceiver(form.loja);
      form.consumidor = order.cliente?.id || order.user?.id || null;
    };

    const generatePayment = async () => {
      if (selectedOrderId.value && !form.pedido) fillFromOrder();
      syncReceiver(form.loja);
      if (!form.valor || !form.chave_pix || !form.nome_recebedor || !form.loja) {
        appStore.showSnackbar('Informe loja, valor, chave Pix e recebedor.', 'warning');
        return;
      }

      try {
        const withoutOrder = !form.pedido && !form.extrato;
        const result = await paymentStore.generatePixPayment({ ...form });
        appStore.showSnackbar('Cobrança Pix gerada com sucesso.', 'success');
        if (withoutOrder) {
          const generated = result?.data?.data?.attributes || result?.data?.data || result?.data?.attributes || result?.data || result;
          manualPix.value = generated || null;
          manualPixDialog.value = Boolean(generated?.pix_copia_cola);
        }
        resetForm();
        pixDialog.value = false;
      } catch (error) {
        appStore.showSnackbar(error.response?.data?.error?.message || 'Erro ao gerar cobrança Pix.', 'error');
      }
    };

    const resetForm = () => {
      selectedOrderId.value = null;
      form.extrato = null;
      form.pedido = null;
      form.referencia_pedido = '';
      form.valor = 0;
      form.chave_pix = '';
      form.nome_recebedor = '';
      if (myStores.value.length === 1) { form.loja = myStores.value[0].id; syncReceiver(form.loja); }
      form.cidade_recebedor = 'BRASILIA';
      form.loja = null;
      form.consumidor = null;
      if (myStores.value.length === 1) { form.loja = myStores.value[0].id; syncReceiver(form.loja); }
    };

    const withAction = async (key, callback, successMessage) => {
      actionLoading.value = key;
      try {
        await callback();
        appStore.showSnackbar(successMessage, 'success');
      } catch (error) {
        appStore.showSnackbar(error.response?.data?.error?.message || error.message || 'Erro ao executar ação no pagamento.', 'error');
      } finally {
        actionLoading.value = null;
      }
    };

    const approve = (id) => withAction(`approve-${id}`, async () => {
      await paymentStore.approvePayment(id, 'Aprovado pela interface web');
      await paymentStore.fetchPayments();
    }, 'Pagamento aprovado definitivamente.');
    const reject = (id) => withAction(`reject-${id}`, async () => {
      await paymentStore.rejectPayment(id, 'Comprovante inválido ou divergente');
      await paymentStore.fetchPayments();
    }, 'Pagamento rejeitado definitivamente.');
    const STRAPI_ROOT_URL = API_BASE_URL.replace(/\/api\/?$/, '');

    const resolveReceiptUrl = (payment) => {
      const file = payment?.comprovante;
      if (!file) return '';

      const url = file.url
        || file.previewUrl
        || file.formats?.large?.url
        || file.formats?.medium?.url
        || file.formats?.small?.url
        || file.formats?.thumbnail?.url
        || '';

      if (!url) return '';
      if (/^https?:\/\//i.test(url)) return url.replace(/(localhost|127\.0\.0\.1)(?=:\d+)/, window.location.hostname);
      return `${STRAPI_ROOT_URL}${url.startsWith('/') ? url : `/${url}`}`;
    };

    const hasReceipt = (payment) => Boolean(resolveReceiptUrl(payment));

    const downloadReceipt = (payment) => {
      const url = resolveReceiptUrl(payment);
      if (!url) {
        appStore.showSnackbar('Este pagamento ainda não possui comprovante disponível para download.', 'warning');
        return;
      }

      const file = payment.comprovante || {};
      const filename = file.name || file.filename || `comprovante-pagamento-${payment.id}`;
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    const deletePayment = (id) => withAction(`delete-${id}`, () => paymentStore.deletePayment(id), 'Pagamento apagado.');


    const reload = async () => {
      await Promise.all([paymentStore.fetchPayments(), paymentStore.fetchOrders()]);
    };


    const relatedOrderLabel = (payment) => {
      const orderId = payment.extrato?.id || payment.extrato;
      if (orderId) return `Pedido/Extrato #${orderId}`;
      return payment.referencia_pedido || 'Não vinculado';
    };

    const receiptLabel = (payment) => {
      if (!payment.comprovante) return 'Não enviado';
      return payment.comprovante.name || payment.comprovante.filename || payment.comprovante.alternativeText || `Arquivo #${payment.comprovante.id || '-'}`;
    };

    const ocrStatusText = (resultado) => ({
      CONFERENCIA_MANUAL_RECOMENDADA: 'Valor compatível; conferência humana necessária',
      DIVERGENCIA_VALOR: 'Possível divergência entre comprovante e cobrança',
      DIVERGENCIA_DOCUMENTAL: 'Possível divergência documental; confira antes de decidir',
      DADOS_INSUFICIENTES: 'Texto insuficiente para comparação',
      OCR_INDISPONIVEL: 'OCR indisponível; análise manual necessária',
    }[resultado?.situacao] || resultado?.situacao || 'Análise pendente');

    const formatPrice = (price) => Number(price || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const statusText = (status) => ({
      PENDENTE: 'Pendente',
      COMPROVANTE_ENVIADO: 'Com comprovante',
      APROVADO: 'Aprovado',
      REJEITADO: 'Rejeitado',
      EXPIRADO: 'Expirado',
    }[status] || status || 'Pendente');

    const statusColor = (status) => ({
      PENDENTE: 'warning',
      COMPROVANTE_ENVIADO: 'info',
      APROVADO: 'success',
      REJEITADO: 'error',
      EXPIRADO: 'grey',
    }[status] || 'grey');

    let stopLive;
    onUnmounted(() => stopLive?.());
    onMounted(async () => {
      try {
        const response = await apiService.getMyStores();
        const items = response.data?.data || response.data || [];
        myStores.value = (Array.isArray(items) ? items : []).map(item => ({ id: item.id, ...(item.attributes || item) }));
        if (myStores.value.length === 1) { form.loja = myStores.value[0].id; syncReceiver(form.loja); }
      } catch (e) { console.warn('Falha ao consultar lojas:', e.message); }
      await reload();
      stopLive = watchAgromart(event => {
        if (['api::pagamento.pagamento','api::pedido.pedido'].includes(event.model)) reload();
      });
    });

    return {
      paymentStore,
      manualPix, manualPixDialog, navigatorClipboardCopy,
      ocrDialog, ocrPayment, openOcrDialog, ocrCheckLabel, ocrValue,
      pixDialog, openPixDialog,
      form, myStores, storeName, syncReceiver,
      search,
      statusFilter,
      statusOptions,
      selectedOrderId,
      orderOptions,
      actionLoading,
      summary,
      filteredPayments,
      isPaymentFinal,
      hasReceipt,
      downloadReceipt,
      fillFromOrder,
      generatePayment,
      resetForm,
      approve,
      reject,
      deletePayment,
      reload,
      relatedOrderLabel,
      receiptLabel,
      ocrStatusText,
      formatPrice,
      statusText,
      statusColor,
    };
  },
};
</script>

<style scoped>
.payments-page {
  max-width: 1200px;
  margin: 0 auto;
  padding-bottom: 88px;
}

.ocr-text-link { color: #176b43; text-decoration: underline; cursor: pointer; font-weight: 600; }
.ocr-raw-text { white-space: pre-wrap; overflow-wrap: anywhere; max-height: 220px; overflow-y: auto; font-size: 12px; }
.gap-2 {
  gap: 8px;
}
</style>

<style scoped>
.manual-pix-qr { display:block; width:min(220px,100%); height:auto; margin:0 auto; }
</style>

<style>
.ocr-notice-wrap, .ocr-notice-wrap * { min-width: 0; max-width: 100%; overflow-wrap: anywhere; word-break: break-word; white-space: normal; }
</style>
