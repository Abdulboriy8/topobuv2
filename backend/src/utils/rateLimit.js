// Oddiy cheklov: bitta IP dan daqiqasiga `max` ta so'rov.
export function rateLimit(max) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const arr = (hits.get(req.ip) || []).filter((t) => now - t < 60_000);
    arr.push(now);
    if (hits.size > 5000) hits.clear();
    hits.set(req.ip, arr);
    if (arr.length > max) return res.status(429).json({ error: "Juda ko'p so'rov yuborildi. Birozdan keyin urinib ko'ring." });
    next();
  };
}
