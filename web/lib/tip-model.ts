// Server-only adapter. The engine owner supplies a full /api/chat URL and
// model name; neither the browser nor request data can choose the destination.
export function ollamaTipModel(url: string | undefined, model: string | undefined,
  fetcher: typeof fetch = fetch) {
  if (!url || !model) return undefined;
  return async (prompt: string, signal: AbortSignal): Promise<unknown> => {
    const response = await fetcher(url, { method: "POST", signal, cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages: [
        { role: "system", content: "You are a kind teacher. Rewrite each FIX as one short sentence. Keep every stroke number and direction exactly. No new numbers or facts. Plain ASCII, at most two sentences and 30 words. Return only the tip." },
        { role: "user", content: prompt },
      ], stream: false, options: { num_predict: 60, temperature: 0.2 }, keep_alive: "30m" }),
    });
    if (!response.ok || !response.body) return null;
    const reader = response.body.getReader(), decoder = new TextDecoder();
    let text = "", bytes = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.length;
        if (bytes > 8192) { await reader.cancel(); return null; }
        text += decoder.decode(value, { stream: true });
      }
      text += decoder.decode();
    } finally { reader.releaseLock(); }
    const body: unknown = JSON.parse(text);
    if (!body || typeof body !== "object" || !("message" in body)) return null;
    const message = body.message;
    return message && typeof message === "object" && "content" in message ? message.content : null;
  };
}
