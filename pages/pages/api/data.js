import { kv } from "@vercel/kv";

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const entries = await kv.get("universe-entries");
      const nextSteps = await kv.get("universe-nextsteps");
      return res.status(200).json({
        entries: entries || [],
        nextSteps: nextSteps || {},
      });
    } catch (e) {
      return res.status(200).json({ entries: [], nextSteps: {} });
    }
  }

  if (req.method === "POST") {
    try {
      const { entries, nextSteps } = req.body;
      if (entries !== undefined) {
        await kv.set("universe-entries", entries);
      }
      if (nextSteps !== undefined) {
        await kv.set("universe-nextsteps", nextSteps);
      }
      return res.status(200).json({ ok: true });
    } catch (e) {
      return res.status(500).json({ error: "Failed to save" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
