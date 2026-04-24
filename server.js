import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(join(__dirname, 'public')));

// Fallback for SPA routes within each sub-app
app.get('/mirrorgaps/*', (req, res) => {
  res.sendFile(join(__dirname, 'public', 'mirrorgaps', 'index.html'));
});

app.get('/snas/*', (req, res) => {
  res.sendFile(join(__dirname, 'public', 'snas', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Viz server running on port ${PORT}`);
});
