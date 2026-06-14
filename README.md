# 🌿 InAmigos Foundation — Full Stack Website

> Section 8 Non-Profit | 80G & 12A Certified | ISO 9001:2015 | NITI Aayog Registered

---

## 📁 Project Structure

```
inamigos-project/
├── backend/
│   ├── server.js          ← Express API server
│   ├── package.json       ← Backend dependencies
│   ├── .env               ← Email & port config (DO NOT commit)
│   └── inamigos.db        ← SQLite database (auto-created on first run)
│
├── frontend/
│   └── public/
│       └── index.html     ← Complete website (single HTML file)
│
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 HOW TO RUN IN VS CODE — STEP BY STEP

### STEP 1 — Open the project in VS Code

```bash
# Open VS Code in the project folder
code inamigos-project
```

Or: File → Open Folder → select `inamigos-project`

---

### STEP 2 — Install Node.js (if not installed)

Download from: https://nodejs.org (choose LTS version)

Verify installation:
```bash
node --version
npm --version
```

---

### STEP 3 — Install Backend Dependencies

Open VS Code Terminal: `Ctrl + `` ` (backtick) or Terminal → New Terminal

```bash
cd backend
npm install
```

This installs:
- `express` — web server
- `better-sqlite3` — database
- `cors` — allow frontend to talk to backend
- `body-parser` — parse form data
- `dotenv` — environment variables
- `nodemailer` — send 80G receipt emails
- `nodemon` — auto-restart on file change (dev only)

---

### STEP 4 — Configure Email (Optional)

Open `backend/.env` and fill in your Gmail credentials:

```env
PORT=5000
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASS=your-16-char-app-password
```

> To get App Password:
> Google Account → Security → 2-Step Verification → App Passwords → Generate

---

### STEP 5 — Start the Backend Server

```bash
# From the backend/ folder:

# Option A: Normal start
node server.js

# Option B: Dev mode (auto-restarts on file change)
npx nodemon server.js
```

You should see:
```
╔══════════════════════════════════════╗
║   InAmigos Foundation API Server     ║
║   Running on http://localhost:5000   ║
╚══════════════════════════════════════╝
```

---

### STEP 6 — Open the Frontend

**Option A: Open directly in browser**
```bash
# Right-click frontend/public/index.html in VS Code
# → "Open with Live Server"
```

**Option B: Use VS Code Live Server extension**
1. Press `Ctrl+Shift+X` → search "Live Server" → Install
2. Right-click `index.html` → "Open with Live Server"
3. Opens at: http://127.0.0.1:5500

**Option C: Served by backend (auto)**
```
http://localhost:5000
```
The backend already serves the frontend from `frontend/public/`

---

### STEP 7 — Test All API Endpoints

Open VS Code Terminal and test with curl:

```bash
# Health check
curl http://localhost:5000/api/health

# Get impact stats
curl http://localhost:5000/api/stats

# Test donation
curl -X POST http://localhost:5000/api/donate \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@gmail.com","phone":"9876543210","amount":1000,"project":"Project Seva"}'

# Test volunteer signup
curl -X POST http://localhost:5000/api/volunteer \
  -H "Content-Type: application/json" \
  -d '{"name":"Ravi Kumar","email":"ravi@gmail.com","phone":"9876543210","city":"Bilaspur, CG"}'

# Test contact form
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Priya","email":"priya@gmail.com","subject":"CSR Partnership","message":"We want to partner with InAmigos."}'

# Test newsletter
curl -X POST http://localhost:5000/api/newsletter \
  -H "Content-Type: application/json" \
  -d '{"email":"newsletter@gmail.com"}'

# View all donations (admin)
curl http://localhost:5000/api/donations

# View all volunteers (admin)
curl http://localhost:5000/api/volunteers
```

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |
| GET | `/api/stats` | Public impact statistics |
| POST | `/api/donate` | Submit a donation |
| POST | `/api/volunteer` | Register a volunteer |
| POST | `/api/contact` | Submit contact message |
| POST | `/api/newsletter` | Subscribe to newsletter |
| GET | `/api/donations` | All donations (admin) |
| GET | `/api/volunteers` | All volunteers (admin) |

---

## 🛠 VS Code Recommended Extensions

Install these from Extensions panel (`Ctrl+Shift+X`):

| Extension | Purpose |
|-----------|---------|
| **Live Server** | Auto-reload frontend |
| **REST Client** | Test API without curl |
| **SQLite Viewer** | View inamigos.db database |
| **Prettier** | Auto-format code |
| **ESLint** | JavaScript error checking |
| **GitLens** | Git history in editor |

---

## 🌐 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3 (CSS Variables), Vanilla JS |
| Backend | Node.js + Express.js |
| Database | SQLite (better-sqlite3) |
| Email | Nodemailer + Gmail |
| Fonts | Google Fonts (Playfair Display + Inter) |
| Payments | Razorpay (integration-ready) |

---

## 📦 Common Commands Cheat Sheet

```bash
# Install all dependencies
cd backend && npm install

# Start development server (auto-restart)
cd backend && npx nodemon server.js

# Start production server
cd backend && node server.js

# View database (install sqlite3 CLI)
sqlite3 backend/inamigos.db
.tables
SELECT * FROM donations;
SELECT * FROM volunteers;
.quit

# Kill server running on port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill
```

---

## 🚢 Deploy to Production

```bash
# Install PM2 (process manager)
npm install -g pm2

# Start server with PM2
pm2 start backend/server.js --name "inamigos-api"
pm2 save
pm2 startup
```

---

## 📞 Support

- Email: info@inamigosfoundation.org.in
- Website: https://inamigosfoundation.org.in
- Instagram: @inamigos
- LinkedIn: /company/inamigos-foundation

---

## ══════════════════════════════════════════════════
## 💼 LINKEDIN PROJECT DESCRIPTION
## Copy and paste this directly to your LinkedIn profile
## ══════════════════════════════════════════════════

**Project Title:**
InAmigos Foundation — Full Stack NGO Website

**LinkedIn Description (copy this):**

---

🌿 **InAmigos Foundation Website** | Full Stack Web Development Project

Built a complete, production-ready website for **InAmigos Foundation** — a Section 8 registered non-profit operating across 28 states of India, certified under 80G, 12A, ISO 9001:2015, and NITI Aayog.

**🛠 Tech Stack:**
• Frontend: HTML5, CSS3 (CSS Variables, Grid, Flexbox), Vanilla JavaScript
• Backend: Node.js + Express.js REST API
• Database: SQLite with better-sqlite3
• Email: Nodemailer (automated 80G receipt delivery)
• Deployment: PM2 process manager

**📋 Key Features Built:**
✅ Responsive, mobile-first design (works on all screen sizes)
✅ REST API with 8 endpoints (donations, volunteers, contact, newsletter)
✅ SQLite database storing all form submissions
✅ Automated 80G tax certificate email delivery via Nodemailer
✅ Animated impact counters (50,000+ meals, 10,000+ volunteers, 28 states)
✅ Volunteer registration modal with full form validation
✅ FAQ accordion with keyboard accessibility
✅ Cookie consent banner with localStorage memory
✅ WhatsApp float button for instant donor support
✅ CSR partnership section for corporate donors
✅ Scroll-spy navigation & back-to-top button
✅ SEO meta tags + Open Graph + Twitter Card tags
✅ Frontend-backend API integration (all forms POST to Express server)

**📌 Pages / Sections:**
Hero → Trust Bar → About → Impact Counters → 6 Projects → How It Works → Volunteer → Donate → Events → Testimonials → Gallery → Blog → FAQ → Newsletter → CSR Partners → Contact → Footer

**🎯 Impact:**
This project supports an NGO that has served 50,000+ meals, enrolled 1,200+ children in digital literacy programs, and mobilized 10,000+ volunteers across India.

**🔗 Links:**
• GitHub: [your-github-link]
• Live Demo: [your-demo-link]
• Foundation: https://inamigosfoundation.org.in

#WebDevelopment #NodeJS #ExpressJS #HTML5 #CSS3 #JavaScript #SQLite #FullStack #NGO #SocialImpact #InAmigos #WebDesign #FrontendDevelopment #BackendDevelopment #OpenSource

---
