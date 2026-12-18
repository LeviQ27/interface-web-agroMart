// Resolve arquivos do Strapi em desktop e também quando a interface é aberta
// pelo IP local no celular. Aceita relações Strapi v4, objetos planos e listas.
const configuredApi = process.env.VUE_APP_STRAPI_API_URL || 'http://localhost:1337/api';

export const mediaBaseUrl = () => {
  const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  const apiUrl = host && !['localhost', '127.0.0.1'].includes(host)
    ? configuredApi.replace(/(localhost|127\.0\.0\.1)(?=:\d+|\/|$)/, host)
    : configuredApi;
  return apiUrl.replace(/\/api\/?$/, '').replace(/\/$/, '');
};

export const resolveMediaUrl = (media) => {
  const data = media?.data ?? media;
  const entry = Array.isArray(data) ? data[0] : data;
  const attrs = entry?.attributes || entry;
  const rawUrl = attrs?.url || attrs?.formats?.medium?.url || attrs?.formats?.small?.url || attrs?.formats?.thumbnail?.url;
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const root = mediaBaseUrl();
  if (/^https?:\/\//i.test(rawUrl)) {
    try {
      const parsed = new URL(rawUrl);
      // Arquivos salvos com localhost também devem funcionar no telefone.
      if (['localhost', '127.0.0.1'].includes(parsed.hostname) && typeof window !== 'undefined'
          && !['localhost', '127.0.0.1'].includes(window.location.hostname)) {
        const rootUrl = new URL(root);
        parsed.hostname = rootUrl.hostname;
        parsed.port = rootUrl.port;
        parsed.protocol = rootUrl.protocol;
      }
      return parsed.href;
    } catch (error) { return rawUrl; }
  }
  return `${root}/${rawUrl.replace(/^\//, '')}`;
};
