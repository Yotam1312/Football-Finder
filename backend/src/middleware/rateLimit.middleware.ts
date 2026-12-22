import rateLimit from 'express-rate-limit';

// Rate limits — counted per IP address over a 15 minute window.
const FIFTEEN_MINUTES = 15 * 60 * 1000;

// General limit for the whole API.
// Each page load makes several API calls (auth check, data, logos...), so this is
// set high enough for normal browsing while still stopping scrapers.
export const generalLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  max: 500,
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict limit for endpoints that are targets for brute force or spam:
// login, register, and the public contact form.
// Skipped in the Jest test run, where many logins happen within seconds.
export const strictLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  max: 20,
  message: { error: 'Too many attempts, please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
});
