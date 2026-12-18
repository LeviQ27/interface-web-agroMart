import { API_BASE_URL } from './api';
// Fetch streaming supports Bearer authentication; EventSource cannot set Authorization headers.
export function watchAgromart(onChange) {
  const abort = new AbortController();
  let retry;
  let retryDelay = 3000;
  async function listen() {
    try {
      const token = localStorage.getItem('agromart_token');
      if (!token) return;
      const response = await fetch(`${API_BASE_URL}/agromart-events`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'text/event-stream' }, signal: abort.signal,
      });
      if (response.status === 401 || response.status === 403) {
        console.warn(`Eventos em tempo real sem autorização (${response.status}). Faça login novamente ou revise as permissões.`);
        return; // Não repetir a cada 3 segundos quando o servidor nega acesso.
      }
      if (!response.ok || !response.body) throw new Error(`SSE indisponível (${response.status})`);
      retryDelay = 3000;
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (!abort.signal.aborted) {
        const {value, done} = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, {stream:true});
        const parts = buffer.split('\n\n'); buffer = parts.pop() || '';
        parts.forEach(part => {
          const line = part.split('\n').find(row => row.startsWith('data: '));
          if (part.includes('event: change') && line) {
            try { onChange(JSON.parse(line.slice(6))); } catch (_) { /* malformed event */ }
          }
        });
      }
    } catch (error) {
      if (!abort.signal.aborted) console.warn('Conexão de eventos interrompida:', error.message);
    }
    if (!abort.signal.aborted) {
      retry = setTimeout(listen, retryDelay);
      retryDelay = Math.min(retryDelay * 2, 30000);
    }
  }
  listen();
  return () => { abort.abort(); clearTimeout(retry); };
}
