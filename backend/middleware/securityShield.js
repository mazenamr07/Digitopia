const rateLimit = require("express-rate-limit");

// In-memory stores (consider persisting if you need durability)
const penalties = {};
const reputation = {};

function nowMs() {
  return Date.now();
}

function humanMinutes(ms) {
  return Math.round(ms / 60000);
}

function getClientIp(req) {
  const fwd = req.headers["x-forwarded-for"]; // may contain comma-separated list
  if (typeof fwd === "string" && fwd.length > 0) {
    return fwd.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

function getUserKey(req) {
  if (req.headers["x-user-id"]) return String(req.headers["x-user-id"]);
  return String(getClientIp(req));
}

function isArabic(req) {
  const lang = (req.headers["accept-language"] || "en").toLowerCase();
  return lang.startsWith("ar");
}

function computeBlockMs(violations) {
  if (violations === 1) return 1 * 60 * 1000; // 1 minute
  if (violations === 2) return 5 * 60 * 1000; // 5 minutes
  return 60 * 60 * 1000; // 60 minutes
}

function detectTorVpn(req, res, next) {
  const forwarded = req.headers["x-forwarded-for"];
  const via = req.headers["via"];
  const torHeader = req.headers["x-tor-exit-node"];

  let suspicious = false;
  if (forwarded || via || torHeader) suspicious = true;
  if (forwarded && forwarded.split(",").length > 1) {
    suspicious = true;
  }

  req.isTorVpn = suspicious;
  next();
}

function updateReputation(userKey, change) {
  if (!reputation[userKey]) {
    reputation[userKey] = { score: 100, lastUpdated: nowMs() };
  }
  reputation[userKey].score += change;
  reputation[userKey].lastUpdated = nowMs();
  reputation[userKey].score = Math.max(
    0,
    Math.min(200, reputation[userKey].score)
  );
}

function getReputation(userKey) {
  return reputation[userKey] ? reputation[userKey].score : 100;
}

function checkBlocked(req, res, next) {
  const key = getUserKey(req);
  const entry = penalties[key];
  const now = nowMs();

  if (entry && entry.blockedUntil && entry.blockedUntil > now) {
    const remainingMs = entry.blockedUntil - now;
    const remainingMinutes = humanMinutes(remainingMs);

    const msgEn = `You are temporarily blocked. Please try again in ${remainingMinutes} minute${
      remainingMinutes === 1 ? "" : "s"
    }.`;
    const msgAr =
      remainingMinutes === 1
        ? `أنت محظور مؤقتًا. حاول مرة أخرى بعد دقيقة واحدة.`
        : `أنت محظور مؤقتًا. حاول مرة أخرى بعد ${remainingMinutes} دقائق.`;

    return res.status(403).json({
      success: false,
      message: isArabic(req) ? msgAr : msgEn,
      blockedForMinutes: remainingMinutes,
      remainingSeconds: Math.round(remainingMs / 1000),
    });
  }

  if (entry && entry.blockedUntil && entry.blockedUntil <= now) {
    entry.blockedUntil = 0;
  }

  return next();
}

function rateLimitHandlerFactory(max) {
  return function (req, res) {
    const key = getUserKey(req);
    const now = nowMs();
    if (!penalties[key]) penalties[key] = { violations: 0, blockedUntil: 0 };
    penalties[key].violations += 1;

    const blockMs = computeBlockMs(penalties[key].violations);
    penalties[key].blockedUntil = now + blockMs;
    const blockMinutes = humanMinutes(blockMs);

    updateReputation(key, -10);

    const msgEn = `Rate limit exceeded (${max} requests). You are temporarily blocked for ${blockMinutes} minute${
      blockMinutes === 1 ? "" : "s"
    }.`;
    const msgAr =
      blockMinutes === 1
        ? `تجاوزت الحد المسموح (${max} طلبات). تم حظرك مؤقتًا لمدة دقيقة واحدة.`
        : `تجاوزت الحد المسموح (${max} طلبات). تم حظرك مؤقتًا لمدة ${blockMinutes} دقائق.`;

    return res.status(429).json({
      success: false,
      message: isArabic(req) ? msgAr : msgEn,
      limit: max,
      blockedForMinutes: blockMinutes,
      violations: penalties[key].violations,
      unblockTime: new Date(penalties[key].blockedUntil).toISOString(),
      reputation: getReputation(key),
      torVpnSuspected: req.isTorVpn,
    });
  };
}

function makeLimiter({ windowMs, max }) {
  return rateLimit({
    windowMs,
    max,
    keyGenerator: getUserKey,
    handler: rateLimitHandlerFactory(max),
    legacyHeaders: false,
  });
}

// Tuned limits used in integration
const reportLimiter = makeLimiter({ windowMs: 24 * 60 * 60 * 1000, max: 5 });
const browseLimiter = makeLimiter({ windowMs: 60 * 60 * 1000, max: 100 });
const uploadLimiter = makeLimiter({ windowMs: 24 * 60 * 60 * 1000, max: 10 });

module.exports = {
  detectTorVpn,
  checkBlocked,
  reportLimiter,
  browseLimiter,
  uploadLimiter,
  getUserKey,
  getReputation,
};
