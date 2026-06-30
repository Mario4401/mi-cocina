const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;
const MODEL = "claude-sonnet-4-6";

export async function askClaude(messages) {
  if (!API_KEY) {
    return { error: "Falta VITE_ANTHROPIC_API_KEY en .env" };
  }

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1200,
      messages
    })
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
