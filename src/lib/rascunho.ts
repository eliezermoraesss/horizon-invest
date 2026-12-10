import type { Premissas } from "./calculo/calculadora";

const CHAVE = "horizonte-rascunho";
const CAMPOS = "horizonte-campos";

export function salvarRascunho(premissas: Premissas) {
  sessionStorage.setItem(CHAVE, JSON.stringify(premissas));
}

export function lerRascunho(): Premissas | null {
  try {
    const raw = sessionStorage.getItem(CHAVE);
    if (!raw) return null;
    const data = JSON.parse(raw) as Premissas;
    if (!data || typeof data.meta !== "number") return null;
    return data;
  } catch {
    return null;
  }
}

export function limparRascunho() {
  sessionStorage.removeItem(CHAVE);
}

export function salvarCampos(campos: unknown) {
  sessionStorage.setItem(CAMPOS, JSON.stringify(campos));
}

export function lerCampos<T>(): T | null {
  try {
    const raw = sessionStorage.getItem(CAMPOS);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
