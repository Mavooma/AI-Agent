import { Article } from "./types.js";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const OPENAI_KEY = process.env.OPENAI_API_KEY;

export async function summarizeArticles(articles: Article[], maxPoints = 5): Promise<string> {
  if (!articles || articles.length === 0) return "No relevant updates found today.";

  // Use OpenAI if API key set
  if (OPENAI_KEY) {
    try {
      const prompt = `
You are an assistant that produces a short SME daily brief for small business owners in South Africa.
Create up to ${maxPoints} concise bullet points (1-2 sentences each) from the following articles:
${articles.map(a => `- ${a.title} | ${a.source || "unknown"} | ${a.description || ""}` ).join("\n")}
Return only bullet points.
`;
      const resp = await axios.post("https://api.openai.com/v1/chat/completions", {
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 300
      }, { headers: { Authorization: `Bearer ${OPENAI_KEY}` }});

      const text = resp.data?.choices?.[0]?.message?.content;
      if (text) return text.trim();
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : String(e);
      console.warn("OpenAI summarizer failed, falling back.", errMsg);
    }
  }

  // fallback: simple heuristic summarizer
  const top = articles.slice(0, maxPoints);
  const bullets = top.map(a => {
    const shortDesc = a.description ? (a.description.length > 140 ? a.description.slice(0, 137) + "…" : a.description) : "";
    return `- ${a.title} (${a.source || "source"}) — ${shortDesc}`;
  });
  return bullets.join("\n");
}
