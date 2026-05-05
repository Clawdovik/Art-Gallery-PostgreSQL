const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 25;
const attemptsByIp = new Map();

function authRateLimit(req, res, next) {
  const key = req.ip || req.connection?.remoteAddress || 'unknown';
  const now = Date.now();
  const item = attemptsByIp.get(key);

  if (!item || now > item.resetAt) {
    attemptsByIp.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return next();
  }

  item.count += 1;
  if (item.count > MAX_ATTEMPTS) {
    const retryAfterSeconds = Math.ceil((item.resetAt - now) / 1000);
    res.set('Retry-After', String(retryAfterSeconds));
    return res.status(429).json({
      error: "Слишком много попыток. Повторите позже.",
      retryAfterSeconds
    });
  }

  return next();
}

module.exports = { authRateLimit };
