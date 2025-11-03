import express from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
dotenv.config();
import { getMastraInput, mastraSuccessResponse, mastraErrorResponse } from "./mastra-utils.js";
import { fetchBusinessNews } from "./fetcher.js";
import { summarizeArticles } from "./summarizer.js";
import { Article } from "./types.js";

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => res.send("SME Briefer agent is running"));

app.post("/a2a/fetcher", async (req, res) => {
  try {
    const input = getMastraInput(req);
    const country = input?.country || "za";
    const q = input?.query || "small business OR SME OR entrepreneur";
    const articles = await fetchBusinessNews(country, q);
    return res.json(mastraSuccessResponse({ articles }));
  } catch (err: any) {
    console.error("fetcher error", err);
    return res.status(500).json(mastraErrorResponse(String(err?.message || err)));
  }
});

app.post("/a2a/summarizer", async (req, res) => {
  try {
    const input = getMastraInput(req);
    const articles: Article[] = input?.articles ?? input?.output?.articles ?? [];
    const briefText = await summarizeArticles(articles, 5);
    return res.json(mastraSuccessResponse({ brief: briefText }));
  } catch (err: any) {
    console.error("summarizer error", err);
    return res.status(500).json(mastraErrorResponse(String(err?.message || err)));
  }
});

// local pipeline: fetch + summarize
app.get("/local/daily-brief", async (req, res) => {
  try {
    const country = (req.query.country as string) || "za";
    const articles = await fetchBusinessNews(country);
    const brief = await summarizeArticles(articles);
    res.json({ articlesCount: articles.length, brief });
  } catch (e: any) {
    res.status(500).json({ error: String(e?.message || e) });
  }
});

app.listen(PORT, () => console.log(`SME Briefer listening on ${PORT}`));
