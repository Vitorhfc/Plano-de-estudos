// Login Google (Google Identity Services). O token fica só em memória.
import { lerConfig } from './local.js';

const URL_GIS = 'https://accounts.google.com/gsi/client';
const ESCOPO = 'https://www.googleapis.com/auth/drive.file';
const FOLGA_MS = 60000;

let token = null;
let expiraEm = 0;
let scriptCarregando = null;
let loginEmAndamento = null;

function carregarGIS() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  scriptCarregando ??= new Promise((resolver, rejeitar) => {
    const script = document.createElement('script');
    script.src = URL_GIS;
    script.async = true;
    script.onload = () => resolver();
    script.onerror = () => {
      script.remove();
      scriptCarregando = null;
      rejeitar(new Error('Não foi possível carregar o login do Google. Verifique a internet.'));
    };
    document.head.append(script);
  });
  return scriptCarregando;
}

async function pedirToken() {
  const { clientId } = lerConfig();
  if (!clientId) throw new Error('Informe o Client ID do Google nas configurações.');
  await carregarGIS();
  return new Promise((resolver, rejeitar) => {
    const cliente = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: ESCOPO,
      callback: (resposta) => {
        if (resposta.error || !window.google.accounts.oauth2.hasGrantedAllScopes(resposta, ESCOPO)) {
          rejeitar(new Error('Acesso ao Drive não autorizado. Entre de novo e aceite a permissão.'));
          return;
        }
        token = resposta.access_token;
        expiraEm = Date.now() + Number(resposta.expires_in) * 1000;
        resolver(token);
      },
      error_callback: (erro) => rejeitar(new Error(
        erro.type === 'popup_failed_to_open'
          ? 'O navegador bloqueou a janela do Google. Libere pop-ups e tente de novo.'
          : 'Login não concluído. Tente entrar novamente.',
      )),
    });
    cliente.requestAccessToken();
  });
}

/** Abre o login. Chame a partir de um clique, para o pop-up não ser bloqueado. */
export function entrar() {
  loginEmAndamento ??= pedirToken().finally(() => { loginEmAndamento = null; });
  return loginEmAndamento;
}

/** Devolve o token válido ou abre o login se não houver. */
export async function obterToken() {
  if (token && Date.now() < expiraEm - FOLGA_MS) return token;
  return entrar();
}

/** Esquece e revoga o token. */
export function sair() {
  if (token) window.google?.accounts?.oauth2.revoke(token, () => {});
  token = null;
  expiraEm = 0;
}
