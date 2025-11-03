import axios from "axios";
import { Article } from "./types.js";
import dotenv from "dotenv";
dotenv.config();

const NEWSAPI_KEY = process.env.NEWSAPI_KEY;

/**
 * Fetch business news. If NEWSAPI_KEY is absent, return demo items.
 */
export async function fetchBusinessNews(country = "za", q = "small business OR SME OR entrepreneur"): Promise<Article[]> {
  if (!NEWSAPI_KEY) {
    return [
      {
        title: "Demo: Small Business Support Fund opens",
        description: "Local fund opens for SMEs; apply by end of month.",
        url: "https://example.com/grant",
        source: "Demo News",
        publishedAt: new Date().toISOString()
      }
    ];
  }

  const url = `https://newsapi.org/v2/top-headlines`;
  const params = {
    apiKey: NEWSAPI_KEY,
    country,
    category: "business",
    q,
    pageSize: 8
  };

  const resp = await axios.get(url, { params });
  const articles = (resp.data?.articles || []).map((a: any) => ({
    title: a.title,
    description: a.description,
    url: a.url,
    source: a.source?.name,
    publishedAt: a.publishedAt
  }));
  return articles;
}
