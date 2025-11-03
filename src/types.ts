export type Article = {
  title: string;
  description?: string;
  url?: string;
  source?: string;
  publishedAt?: string;
};

export type FetcherResponse = { articles: Article[] };
