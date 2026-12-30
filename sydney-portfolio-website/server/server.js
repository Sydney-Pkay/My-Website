require('dotenv').config();

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, '..');
const SUBMISSIONS_FILE = path.join(__dirname, 'submissions.json');

app.use(express.json({ limit: '16kb' }));

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ENQUIRY_TYPES = new Set(['employment', 'consulting', 'general']);
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_MAX = 5;
const hits = new Map();

function rateLimited(ip) {
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter(t => now - t < RATE_WINDOW_MS);
    recent.push(now);
    hits.set(ip, recent);
    return recent.length > RATE_MAX;
}

async function sendNotificationEmail(entry) {
    if (!process.env.SMTP_HOST || !process.env.CONTACT_TO_EMAIL) return false;
    const nodemailer = require('nodemailer');
    const transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    await transport.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.CONTACT_TO_EMAIL,
        replyTo: entry.email,
        subject: `Website enquiry (${entry.enquiryType}) from ${entry.name}`,
        text: `Name: ${entry.name}\nEmail: ${entry.email}\nEnquiry type: ${entry.enquiryType}\nReceived: ${entry.receivedAt}\n\n${entry.message}`,
    });
    return true;
}

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.post('/api/contact', async (req, res) => {
    const d = req.body || {};

    // Honeypot: accept silently so bots don't learn they were caught.
    if (d['bot-field']) return res.json({ ok: true });

    if (rateLimited(req.ip)) {
        return res.status(429).json({ ok: false, error: 'Too many messages. Please try again later.' });
    }

    const name = String(d.name || '').trim();
    const email = String(d.email || '').trim();
    const enquiryType = String(d.enquiryType || '').trim();
    const message = String(d.message || '').trim();

    if (name.length < 2 || name.length > 100) {
        return res.status(400).json({ ok: false, error: 'Please provide your name (2–100 characters).' });
    }
    if (email.length > 200 || !EMAIL_RE.test(email)) {
        return res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
    }
    if (!ENQUIRY_TYPES.has(enquiryType)) {
        return res.status(400).json({ ok: false, error: 'Please select a valid enquiry type.' });
    }
    if (message.length < 10 || message.length > 5000) {
        return res.status(400).json({ ok: false, error: 'Please provide a message (10–5000 characters).' });
    }

    const entry = { name, email, enquiryType, message, receivedAt: new Date().toISOString() };

    let submissions = [];
    try { submissions = JSON.parse(fs.readFileSync(SUBMISSIONS_FILE, 'utf8')); } catch { /* first submission */ }
    submissions.push(entry);
    fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(submissions, null, 2));

    let mailed = false;
    try {
        mailed = await sendNotificationEmail(entry);
    } catch (err) {
        console.error('Notification email failed:', err.message);
    }

    res.json({ ok: true, mailed });
});

// Serve only public assets; server code and submissions stay private.
for (const dir of ['css', 'js', 'assets']) {
    app.use('/' + dir, express.static(path.join(ROOT, dir), { maxAge: '1h' }));
}
app.get('/robots.txt', (req, res) => res.sendFile(path.join(ROOT, 'robots.txt')));
app.get('/', (req, res) => res.sendFile(path.join(ROOT, 'index.html')));
app.get('/:page.html', (req, res, next) => {
    if (!/^[a-z0-9-]+$/i.test(req.params.page)) return next();
    const file = path.join(ROOT, req.params.page + '.html');
    if (fs.existsSync(file)) return res.sendFile(file);
    next();
});

app.use((req, res) => res.status(404).sendFile(path.join(ROOT, '404.html')));

app.listen(PORT, () => {
    console.log(`Site running at http://localhost:${PORT}`);
});
