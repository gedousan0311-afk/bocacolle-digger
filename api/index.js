const TAG = "ボカコレ2026夏TOP100ランキング参加曲";
const NICO_API = "https://snapshot.search.nicovideo.jp/api/v2/snapshot/video/contents/search";

export default async function handler(req, res) {
  const rawOffset = Number.parseInt(req.query.offset ?? "0", 10);
  const rawLimit = Number.parseInt(req.query.limit ?? "100", 10);
  const offset = Number.isFinite(rawOffset) ? Math.max(0, rawOffset) : 0;
  const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, rawLimit)) : 100;

  const params = new URLSearchParams({
    q: TAG,
    targets: "tagsExact",
    fields: "contentId,title,thumbnailUrl,viewCounter,startTime",
    _sort: "-startTime",
    _offset: String(offset),
    _limit: String(limit),
    _context: "bocacolle-digger"
  });

  try {
    const upstream = await fetch(`${NICO_API}?${params.toString()}`, {
      headers: {
        "Accept": "application/json",
        "User-Agent": "bocacolle-digger/1.0"
      }
    });

    const body = await upstream.text();
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    return res.status(upstream.status).send(body);
  } catch (error) {
    console.error(error);
    return res.status(502).json({ error: "Failed to fetch NicoNico search API" });
  }
}
