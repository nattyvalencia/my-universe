export default async function handler(req, res) {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;

  if (!url || !token) {
    return res.status(200).json({ entries: [], nextSteps: {} });
  }

  const headers = {
    Authorization: "Bearer " + token,
  };

  if (req.method === "GET") {
    try {
      const r1 = await fetch(url + "/get/universe-entries", { headers });
      const r2 = await fetch(url + "/get/universe-nextsteps", { headers });
      const d1 = await r1.json();
      const d2 = await r2.json();
      return res.status(200).json({
        entries: d1.result ? JSON.parse(d1.result) : [],
        nextSteps: d2.result ? JSON.parse(d2.result) : {},
      });
    } catch (e) {
      return res.status(200).json({ entries: [], nextSteps: {} });
    }
  }

  if (req.method === "POST") {
    try {
      const { entries, nextSteps } = req.body;
      await fetch(url + "/set/universe-entries", {
        method: "POST",
        headers: headers,
        body: JSON.stringify(JSON.stringify(entries || [])),
      });
      await fetch(url + "/set/universe-nextsteps", {
        method: "POST",
        headers: headers,
        body: JSON.stringify(JSON.stringify(nextSteps || {})),
      });
      return res.status(200).json({ ok: true });
    } catch (e) {
      return res.status(500).json({ error: "Failed to save" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
