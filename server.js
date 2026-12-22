import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// Do not announce the framework.
app.disable('x-powered-by');

// Content-Security-Policy: only what the pages actually load.
//  - 'unsafe-inline' for scripts and styles is here FOR NOW: the static pages (landing, /cba/,
//    /invariant/) keep their script and styles inline, and the React apps set inline style
//    attributes. Remove it once those scripts and styles are moved into files (or given hashes).
//  - cdn.jsdelivr.net: the CBA page loads D3 and d3-sankey from it (pinned versions with integrity
//    hashes). cdnjs.cloudflare.com is allowed as the alternative CDN for the same two files.
//    Drop both once those files are served from this site.
//  - fonts.googleapis.com / fonts.gstatic.com: the substitute brand fonts imported by
//    public/brand/cltr-tokens.css. Drop both when the site serves its own font files.
// If a page starts loading from a new host, add the host here or the browser will block it.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  // Same rule as frame-ancestors above, for browsers that only read the older header.
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  // Browsers ignore this over plain http, so it is harmless on localhost.
  res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  next();
});

// HTML is always revalidated, so an edit or a new build shows up straight away.
const HTML_CACHE_CONTROL = 'no-cache';

// Everything else (scripts, styles, images, the brand folder) may be reused for an hour.
app.use(express.static(join(__dirname, 'public'), {
  maxAge: '1h',
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', HTML_CACHE_CONTROL);
    }
  },
}));

// Fallback for SPA routes within each sub-app
function sendApp(name) {
  return (req, res) => {
    res.setHeader('Cache-Control', HTML_CACHE_CONTROL);
    res.sendFile(join(__dirname, 'public', name, 'index.html'));
  };
}

app.get('/mirrorgaps/*', sendApp('mirrorgaps'));
app.get('/snas/*', sendApp('snas'));

app.listen(PORT, () => {
  console.log(`Viz server running on port ${PORT}`);
});
