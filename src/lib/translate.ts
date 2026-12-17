export class TranslationUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TranslationUnavailableError';
  }
}

interface Deps {
  fetch?: typeof fetch;
  apiKey?: string;
  mode?: 'deepl' | 'fake';
}

/** 한국어 문장들을 영어로 번역한다. 빈 문장은 API에 보내지 않고 ''로 돌려준다. */
export async function translateKoToEn(texts: string[], deps: Deps = {}): Promise<string[]> {
  const mode = deps.mode ?? (process.env.TRANSLATOR === 'fake' ? 'fake' : 'deepl');
  if (mode === 'fake') return texts.map((t) => (t.trim() ? `[EN] ${t}` : ''));

  const filled = texts.map((t, i) => [t.trim(), i] as const).filter(([t]) => t);
  if (filled.length === 0) return texts.map(() => '');
  const apiKey = deps.apiKey ?? process.env.DEEPL_API_KEY ?? '';
  if (!apiKey) throw new TranslationUnavailableError('DEEPL_API_KEY is not set');

  const url = `https://${apiKey.endsWith(':fx') ? 'api-free' : 'api'}.deepl.com/v2/translate`;
  let body: unknown;
  try {
    const res = await (deps.fetch ?? fetch)(url, {
      method: 'POST',
      headers: { Authorization: `DeepL-Auth-Key ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: filled.map(([t]) => t), source_lang: 'KO', target_lang: 'EN-US' }),
    });
    if (!res.ok) throw new TranslationUnavailableError(`DeepL HTTP ${res.status}`);
    body = await res.json();
  } catch (e) {
    if (e instanceof TranslationUnavailableError) throw e;
    throw new TranslationUnavailableError(`DeepL request failed: ${(e as Error).message}`);
  }
  const translations = (body as { translations?: { text?: unknown }[] }).translations;
  if (!Array.isArray(translations) || translations.length !== filled.length || translations.some((t) => typeof t?.text !== 'string')) {
    throw new TranslationUnavailableError('Unexpected DeepL response');
  }
  const out = texts.map(() => '');
  filled.forEach(([, i], j) => (out[i] = translations[j].text as string));
  return out;
}
