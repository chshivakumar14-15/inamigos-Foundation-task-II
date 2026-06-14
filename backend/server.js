// ════════════════════════════════════════════════════
//  InAmigos Foundation — Backend API Server
//  Node.js + Express + SQLite
//  Run: node server.js
// ════════════════════════════════════════════════════

const express    = require('express');
const cors       = require('cors');
const bodyParser = require('body-parser');
const Database   = require('better-sqlite3');
const path       = require('path');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app  = express();
const PORT = process.env.PORT || 5000;

// ── DATABASE SETUP ──────────────────────────────────
const db = new Database(path.join(__dirname, 'inamigos.db'));

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS donations (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL,
    phone       TEXT NOT NULL,
    amount      INTEGER NOT NULL,
    project     TEXT DEFAULT 'General Fund',
    pan         TEXT,
    status      TEXT DEFAULT 'pending',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS volunteers (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL,
    phone       TEXT NOT NULL,
    city        TEXT NOT NULL,
    age         INTEGER,
    role        TEXT,
    availability TEXT,
    message     TEXT,
    status      TEXT DEFAULT 'pending',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS contacts (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL,
    subject     TEXT,
    message     TEXT NOT NULL,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS newsletter (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    email       TEXT UNIQUE NOT NULL,
    subscribed_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

console.log('✅ Database ready: inamigos.db');

// ── MIDDLEWARE ──────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:5500', 'http://localhost:5500'],
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization']
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend/public')));

// ── EMAIL TRANSPORTER (optional — uses env vars) ───
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || ''
  }
});

async function sendEmail(to, subject, html) {
  if (!process.env.EMAIL_USER) return; // skip if not configured
  try {
    await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, html });
    console.log(`📧 Email sent to ${to}`);
  } catch (err) {
    console.error('Email error:', err.message);
  }
}

// ── HELPER: input validation ────────────────────────
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function validatePhone(phone) {
  return /^[\d\s\+\-]{8,15}$/.test(phone);
}

// ════════════════════════════════════════════════════
//  ROUTES
// ════════════════════════════════════════════════════

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'InAmigos API is running 🌿', timestamp: new Date().toISOString() });
});

// ── DONATION ────────────────────────────────────────
// POST /api/donate — save a donation
app.post('/api/donate', (req, res) => {
  const { name, email, phone, amount, project, pan } = req.body;

  if (!name || !email || !phone || !amount)
    return res.status(400).json({ success: false, error: 'Name, email, phone, and amount are required.' });
  if (!validateEmail(email))
    return res.status(400).json({ success: false, error: 'Invalid email address.' });
  if (parseInt(amount) < 100)
    return res.status(400).json({ success: false, error: 'Minimum donation amount is ₹100.' });

  const stmt = db.prepare(
    `INSERT INTO donations (name, email, phone, amount, project, pan)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  const result = stmt.run(name.trim(), email.trim(), phone.trim(), parseInt(amount), project || 'General Fund', pan || null);

  // Send confirmation email
  sendEmail(email, '❤ Thank you for your donation — InAmigos Foundation', `
    <h2>Dear ${name},</h2>
    <p>Thank you for your generous donation of <strong>₹${parseInt(amount).toLocaleString('en-IN')}</strong> to InAmigos Foundation.</p>
    <p><strong>Project:</strong> ${project || 'General Fund'}</p>
    <p>Your <strong>80G Tax Exemption Certificate</strong> will be emailed within 24 working hours.</p>
    <p>Your estimated tax saving: <strong>₹${Math.round(amount*0.5).toLocaleString('en-IN')}</strong></p>
    <br/><p>With gratitude,<br/>InAmigos Foundation Team</p>
  `);

  res.status(201).json({
    success: true,
    message: `Thank you ${name}! Your donation of ₹${parseInt(amount).toLocaleString('en-IN')} has been recorded. 80G certificate will be emailed within 24 hours.`,
    donationId: result.lastInsertRowid
  });
});

// GET /api/donations — admin: get all donations
app.get('/api/donations', (req, res) => {
  const rows = db.prepare('SELECT * FROM donations ORDER BY created_at DESC').all();
  const total = db.prepare('SELECT SUM(amount) as total FROM donations').get();
  res.json({ success: true, count: rows.length, totalAmount: total.total || 0, donations: rows });
});

// GET /api/stats — public impact stats
app.get('/api/stats', (req, res) => {
  const donationCount   = db.prepare('SELECT COUNT(*) as c FROM donations').get().c;
  const totalDonated    = db.prepare('SELECT SUM(amount) as t FROM donations').get().t || 0;
  const volunteerCount  = db.prepare('SELECT COUNT(*) as c FROM volunteers').get().c;
  const subscriberCount = db.prepare('SELECT COUNT(*) as c FROM newsletter').get().c;
  res.json({
    success: true,
    stats: {
      meals: 50000,
      volunteers: Math.max(10000, volunteerCount),
      states: 28,
      projects: 6,
      donations: donationCount,
      totalDonated,
      subscribers: subscriberCount
    }
  });
});

// ── VOLUNTEER ───────────────────────────────────────
// POST /api/volunteer — register a volunteer
app.post('/api/volunteer', (req, res) => {
  const { name, email, phone, city, age, role, availability, message } = req.body;

  if (!name || !email || !phone || !city)
    return res.status(400).json({ success: false, error: 'Name, email, phone, and city are required.' });
  if (!validateEmail(email))
    return res.status(400).json({ success: false, error: 'Invalid email address.' });

  // Check duplicate
  const existing = db.prepare('SELECT id FROM volunteers WHERE email = ?').get(email.trim());
  if (existing)
    return res.status(409).json({ success: false, error: 'This email is already registered as a volunteer.' });

  const stmt = db.prepare(
    `INSERT INTO volunteers (name, email, phone, city, age, role, availability, message)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const result = stmt.run(name.trim(), email.trim(), phone.trim(), city.trim(), age||null, role||null, availability||null, message||null);

  sendEmail(email, '🤝 Welcome to InAmigos Foundation Volunteer Family!', `
    <h2>Dear ${name},</h2>
    <p>Thank you for registering as a volunteer with InAmigos Foundation!</p>
    <p><strong>Your Role:</strong> ${role || 'To be assigned'}</p>
    <p><strong>Location:</strong> ${city}</p>
    <p>Our team will contact you within <strong>48 hours</strong> to onboard you and assign your first task.</p>
    <br/><p>Together we rise,<br/>InAmigos Foundation Team</p>
  `);

  res.status(201).json({
    success: true,
    message: `Welcome ${name}! Your volunteer application is received. We'll contact you within 48 hours.`,
    volunteerId: result.lastInsertRowid
  });
});

// GET /api/volunteers — admin: get all volunteers
app.get('/api/volunteers', (req, res) => {
  const rows = db.prepare('SELECT * FROM volunteers ORDER BY created_at DESC').all();
  res.json({ success: true, count: rows.length, volunteers: rows });
});

// ── CONTACT ─────────────────────────────────────────
// POST /api/contact — save a contact message
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !message)
    return res.status(400).json({ success: false, error: 'Name, email, and message are required.' });
  if (!validateEmail(email))
    return res.status(400).json({ success: false, error: 'Invalid email address.' });

  const stmt = db.prepare(
    `INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)`
  );
  stmt.run(name.trim(), email.trim(), subject||'General Enquiry', message.trim());

  sendEmail(email, '✅ We received your message — InAmigos Foundation', `
    <p>Dear ${name},</p>
    <p>Thank you for reaching out! We've received your message and will get back to you within <strong>24 hours</strong>.</p>
    <p><em>Your message: "${message.substring(0,120)}..."</em></p>
    <br/><p>InAmigos Foundation Team</p>
  `);

  res.status(201).json({
    success: true,
    message: 'Message received! We will get back to you within 24 hours.'
  });
});

// ── NEWSLETTER ──────────────────────────────────────
// POST /api/newsletter — subscribe
app.post('/api/newsletter', (req, res) => {
  const { email } = req.body;

  if (!email || !validateEmail(email))
    return res.status(400).json({ success: false, error: 'Valid email address is required.' });

  try {
    db.prepare('INSERT INTO newsletter (email) VALUES (?)').run(email.trim());
    res.json({ success: true, message: "You're subscribed! Welcome to the InAmigos community." });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      res.json({ success: true, message: 'You are already subscribed. Thank you!' });
    } else {
      res.status(500).json({ success: false, error: 'Subscription failed. Please try again.' });
    }
  }
});

// ── CATCH-ALL: serve frontend ───────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/public/index.html'));
});

// ── START SERVER ────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════╗');
  console.log('║   InAmigos Foundation API Server     ║');
  console.log(`║   Running on http://localhost:${PORT}   ║`);
  console.log('╚══════════════════════════════════════╝');
  console.log('');
  console.log('API Endpoints:');
  console.log('  GET  /api/health');
  console.log('  GET  /api/stats');
  console.log('  POST /api/donate');
  console.log('  POST /api/volunteer');
  console.log('  POST /api/contact');
  console.log('  POST /api/newsletter');
  console.log('  GET  /api/donations  (admin)');
  console.log('  GET  /api/volunteers (admin)');
});
