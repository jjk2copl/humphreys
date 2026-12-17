import { translateKoToEn, TranslationUnavailableError } from '@/lib/translate';

test('calls DeepL free endpoint and maps results, skipping empties', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ translations: [{ text: 'Hello' }] })));
  expect(await translateKoToEn(['안녕', ''], { fetch, apiKey: 'k:fx', mode: 'deepl' })).toEqual(['Hello', '']);
  const [url, init] = fetch.mock.calls[0];
  expect(url).toBe('https://api-free.deepl.com/v2/translate');
  expect(init.headers.Authorization).toBe('DeepL-Auth-Key k:fx');
  expect(JSON.parse(init.body)).toEqual({ text: ['안녕'], source_lang: 'KO', target_lang: 'EN-US' });
});

test('paid key uses api.deepl.com', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ translations: [{ text: 'A' }] })));
  await translateKoToEn(['가'], { fetch, apiKey: 'paid-key', mode: 'deepl' });
  expect(fetch.mock.calls[0][0]).toBe('https://api.deepl.com/v2/translate');
});

test('all empty → no API call', async () => {
  const fetch = vi.fn();
  expect(await translateKoToEn(['', '  '], { fetch, apiKey: 'k:fx', mode: 'deepl' })).toEqual(['', '']);
  expect(fetch).not.toHaveBeenCalled();
});

test('missing key, HTTP error, network error, bad JSON → TranslationUnavailableError', async () => {
  await expect(translateKoToEn(['a'], { apiKey: '', mode: 'deepl' })).rejects.toBeInstanceOf(TranslationUnavailableError);
  const http = vi.fn().mockResolvedValue(new Response('quota', { status: 456 }));
  await expect(translateKoToEn(['a'], { fetch: http, apiKey: 'k:fx', mode: 'deepl' })).rejects.toBeInstanceOf(TranslationUnavailableError);
  const net = vi.fn().mockRejectedValue(new TypeError('fetch failed'));
  await expect(translateKoToEn(['a'], { fetch: net, apiKey: 'k:fx', mode: 'deepl' })).rejects.toBeInstanceOf(TranslationUnavailableError);
  const bad = vi.fn().mockResolvedValue(new Response('{"nope":1}'));
  await expect(translateKoToEn(['a'], { fetch: bad, apiKey: 'k:fx', mode: 'deepl' })).rejects.toBeInstanceOf(TranslationUnavailableError);
});

test('fake mode', async () => expect(await translateKoToEn(['집'], { mode: 'fake' })).toEqual(['[EN] 집']));
