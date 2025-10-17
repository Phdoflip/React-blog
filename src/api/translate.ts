/* translate.ts
 * Funções simples para traduzir texto com um endpoint configurável.
 * Por padrão usa o serviço público do LibreTranslate (sujeito a limites).
 * Você pode configurar a variável TRANSLATE_API_URL e TRANSLATE_API_KEY se quiser usar outro serviço.
 */

const DEFAULT_URL = "https://libretranslate.com/translate";

interface TranslateOptions {
  target?: string; // ex: 'pt'
  apiUrl?: string;
  apiKey?: string;
}

export async function translateText(text: string, opts: TranslateOptions = {}): Promise<string> {
  const apiUrl = opts.apiUrl ?? DEFAULT_URL;
  const target = opts.target ?? "pt";

  // payload format para LibreTranslate e APIs compatíveis
  const body = {
    q: text,
    source: "auto",
    target,
    format: "text",
  };

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (opts.apiKey) headers["Authorization"] = `Bearer ${opts.apiKey}`;

  const res = await fetch(apiUrl, { method: "POST", headers, body: JSON.stringify(body) });
  if (!res.ok) {
    throw new Error(`Erro na tradução: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  // Tipos esperados de resposta
  type LibreRes = { translatedText?: string };
  type OtherRes = { translation?: string };
  type ResultRes = { result?: unknown };

  const typed = data as LibreRes & OtherRes & ResultRes;
  if (typed.translatedText) return String(typed.translatedText);
  if (typed.translation) return String(typed.translation);
  if (typed.result) return String(typed.result);
  if (typeof data === "string") return data;
  return JSON.stringify(data);
}
