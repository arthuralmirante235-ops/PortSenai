const BASE = import.meta.env.VITE_API_URL || '';
const CHAVE = 'portsenai_token';

export const obterToken = () => localStorage.getItem(CHAVE);
export const guardarToken = (t) => (t ? localStorage.setItem(CHAVE, t) : localStorage.removeItem(CHAVE));
export const urlImagem = (nome) => (nome ? `${BASE}/uploads/${nome}` : null);

async function requisitar(metodo, url, corpo) {
  const cabecalhos = {};
  const token = obterToken();
  if (token) cabecalhos.Authorization = `Bearer ${token}`;
  let body;
  if (corpo instanceof FormData) body = corpo; // o navegador define o multipart sozinho
  else if (corpo !== undefined) {
    cabecalhos['Content-Type'] = 'application/json';
    body = JSON.stringify(corpo);
  }

  let resposta;
  try {
    resposta = await fetch(`${BASE}/api${url}`, { method: metodo, headers: cabecalhos, body });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
  }
  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    if (resposta.status === 401 && token && !url.startsWith('/auth/login')) {
      window.dispatchEvent(new Event('sessao-expirada'));
    }
    throw new Error(dados.erro || 'Algo deu errado. Tente novamente.');
  }
  return dados;
}

export const api = {
  get: (url) => requisitar('GET', url),
  post: (url, corpo) => requisitar('POST', url, corpo),
  put: (url, corpo) => requisitar('PUT', url, corpo),
  patch: (url, corpo) => requisitar('PATCH', url, corpo),
  del: (url) => requisitar('DELETE', url),
};
