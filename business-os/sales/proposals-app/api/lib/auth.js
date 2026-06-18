const ADMIN_KEY = process.env.PROPOSALS_ADMIN_KEY || "";

export function requireAdminKey(req, res, next) {
  if (!ADMIN_KEY) {
    return res.status(500).json({ error: "PROPOSALS_ADMIN_KEY not configured" });
  }
  const key = req.headers["x-admin-key"] || req.headers["authorization"]?.replace("Bearer ", "");
  if (!key || key !== ADMIN_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}
