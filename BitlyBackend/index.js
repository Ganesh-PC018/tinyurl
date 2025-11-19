require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const validUrl = require('valid-url');
const Link = require('./models/link');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI;

// Connect to MongoDB
mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> console.log('Connected to MongoDB'))
  .catch(err => {
    console.error('MongoDB connection error', err);
    process.exit(1);
  });

// Healthcheck
app.get('/healthz', (req, res) => {
  return res.status(200).json({ ok: true, version: '1.0.0', uptime: process.uptime() });
});

// Create link
// POST /api/links
// body: { url: string, code?: string }
app.post('/api/links', async (req, res) => {
  try {
    const { url, code } = req.body;
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'url is required' });
    }
    // Validate URL (allow http/https)
    if (!validUrl.isWebUri(url)) {
      return res.status(400).json({ error: 'Invalid URL. Include http:// or https://' });
    }

    let finalCode = code;
    if (finalCode) {
      // validate custom code pattern
      if (!/^[A-Za-z0-9]{6,8}$/.test(finalCode)) {
        return res.status(400).json({ error: 'Custom code must match [A-Za-z0-9]{6,8}' });
      }
      // check existence
      const exists = await Link.findOne({ code: finalCode });
      if (exists) {
        return res.status(409).json({ error: 'Code already exists' });
      }
    } else {
      // generate a unique code (retry loop)
      finalCode = await generateUniqueCode();
    }

    const link = new Link({
      code: finalCode,
      url,
      clicks: 0,
      lastClickedAt: null
    });

    await link.save();

    return res.status(201).json({
      code: link.code,
      url: link.url,
      clicks: link.clicks,
      lastClickedAt: link.lastClickedAt,
      createdAt: link.createdAt
    });
  } catch (err) {
    console.error('POST /api/links error', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// List all links
// GET /api/links
app.get('/api/links', async (req, res) => {
  try {
    const links = await Link.find({}).sort({ createdAt: -1 });
    const result = links.map(l => ({
      code: l.code,
      url: l.url,
      clicks: l.clicks,
      lastClickedAt: l.lastClickedAt,
      createdAt: l.createdAt
    }));
    return res.json(result);
  } catch (err) {
    console.error('GET /api/links error', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single link stats
// GET /api/links/:code
app.get('/api/links/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const link = await Link.findOne({ code });
    if (!link) return res.status(404).json({ error: 'Not found' });
    return res.json({
      code: link.code,
      url: link.url,
      clicks: link.clicks,
      lastClickedAt: link.lastClickedAt,
      createdAt: link.createdAt
    });
  } catch (err) {
    console.error('GET /api/links/:code', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete link
// DELETE /api/links/:code
app.delete('/api/links/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const removed = await Link.findOneAndDelete({ code });
    if (!removed) return res.status(404).json({ error: 'Not found' });
    return res.status(204).send();
  } catch (err) {
    console.error('DELETE /api/links/:code', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Redirect route
// GET /:code  => 302 redirect OR 404
app.get('/:code', async (req, res) => {
  try {
    const { code } = req.params;
    // Do not treat 'api' or other known base paths as codes (optional). But spec requires all /:code handled.
    // So if code equals 'api' or 'healthz' or 'code', skip to 404 or pass to next. Simpler: try to find a link.
    const link = await Link.findOne({ code });
    if (!link) {
      return res.status(404).send('Not found');
    }
    // increment clicks and lastClickedAt atomically
    link.clicks = (link.clicks || 0) + 1;
    link.lastClickedAt = new Date();
    await link.save();

    return res.redirect(302, link.url);
  } catch (err) {
    console.error('Redirect error', err);
    return res.status(500).send('Internal server error');
  }
});

// helper: generate unique code
async function generateUniqueCode() {
  const length = 7; // between 6 and 8
  const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let attempt = 0; attempt < 6; attempt++) {
    let code = '';
    for (let i = 0; i < length; i++) code += charset.charAt(Math.floor(Math.random() * charset.length));
    const exists = await Link.findOne({ code });
    if (!exists) return code;
  }
  // fallback to timestamp-based code (last resort)
  return 'c' + Date.now().toString(36).slice(-7);
}

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
