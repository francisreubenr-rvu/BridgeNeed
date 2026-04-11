# 🚀 Bridge Needs - Quick Start (15 Minutes to Running)

Welcome to Bridge Needs! This is your complete starter repo for the GDG Solutions Challenge. Let's get you up and running.

---

## **Step 1: Clone & Install (5 min)**

```bash
# Clone the repo
git clone <your-repo-url>
cd bridge-needs

# Install Node dependencies
npm install

# Install Python ML service (in separate folder)
cd ml-service
pip install -r requirements.txt
cd ..
```

---

## **Step 2: Set Up Supabase (5 min)**

1. **Create Free Account**
   - Go to [supabase.com](https://supabase.com)
   - Sign up with GitHub/Google
   - Create new project (pick region closest to you)
   - Wait ~2 min for project to spin up

2. **Get Your Credentials**
   - Click "Settings" (bottom left) → "API"
   - Copy these values:
     - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
     - `Anon Key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `Service Role Key` → `SUPABASE_SERVICE_ROLE_KEY`

3. **Configure Environment**
   ```bash
   cp .env.local.example .env.local
   # Open .env.local and paste your Supabase credentials
   ```

4. **Deploy Database Schema**
   - Open Supabase Dashboard → SQL Editor
   - Copy entire contents of `database/migrations/001_initial_schema.sql`
   - Paste into SQL Editor → Click "Run"
   - Wait for success ✅
   - Repeat with `002_rls_policies.sql`

---

## **Step 3: Run Locally (5 min)**

**Terminal 1: Frontend**
```bash
npm run dev
# Opens http://localhost:3000 in browser
```

**Terminal 2: ML Service (Optional for MVP)**
```bash
cd ml-service
python main.py
# Runs on http://localhost:8000
# Check: http://localhost:8000/health
```

---

## **Step 4: Test the App (Now!)**

1. Go to `http://localhost:3000`
2. Click "Sign Up"
3. Enter:
   - Email: `test@ngo.dev`
   - Password: `TestPassword123`
   - NGO Name: `Test NGO`
   - Region: `Karnataka`
   - Description: `A test NGO helping communities`
4. Click "Complete Registration"
5. You should be redirected to dashboard ✅

---

## **Project Structure at a Glance**

```
bridge-needs/
├── app/                    # Next.js pages
│   ├── page.tsx           # Home
│   ├── auth/              # Login/signup
│   ├── submit/            # Data submission form
│   ├── tasks/             # Task board
│   ├── dashboard/         # Public transparency view
│   └── api/               # API routes
├── database/              # PostgreSQL migrations
│   └── migrations/        # Schema + RLS
├── lib/                   # Utilities
│   ├── scoring.ts         # ML scoring logic
│   ├── validation.ts      # Zod schemas
│   └── supabase/          # DB client
├── ml-service/            # Python FastAPI service
├── types/                 # TypeScript types
└── README.md              # Full documentation
```

---

## **Key Files You'll Modify**

| File | When | Why |
|------|------|-----|
| `database/migrations/001_*.sql` | Need custom metrics? | Add columns to `data_submissions` |
| `lib/scoring.ts` | Adjust severity weights | ML algorithm tuning |
| `app/submit/page.tsx` | Change data form fields | Add/remove metrics |
| `.env.local` | Deploy to production | Update API URLs |

---

## **Common Tasks**

### Add a New Data Metric
1. Edit `database/migrations/001_initial_schema.sql` → add column to `data_submissions`
2. Edit `types/database.ts` → add property to `SocioeconomicMetric`
3. Edit `lib/validation.ts` → update `SocioeconomicMetricSchema`
4. Edit `app/submit/page.tsx` → add form field
5. Re-run migrations in Supabase

### Deploy to Live (Vercel)
1. Push to GitHub: `git push origin main`
2. Go to [vercel.com](https://vercel.com)
3. Import GitHub repo
4. Add environment variables (same as `.env.local`)
5. Deploy!

### Adjust Severity Score Algorithm
- Edit `lib/scoring.ts` → Modify `DEFAULT_WEIGHTS`
- Lower = less important, Higher = more important
- Total must sum to 1.0

---

## **Before Hackathon Submission**

- [ ] Database schema finalized
- [ ] All API routes tested locally
- [ ] UI pages complete and styled
- [ ] Test user signup flow end-to-end
- [ ] GitHub repo clean + README updated
- [ ] Deploy to Vercel (live URL)
- [ ] Record 3-5 min demo video
- [ ] Prepare 10-15 slide pitch deck

---

## **Troubleshooting**

### "Cannot connect to Supabase"
- ✅ Check `.env.local` has correct URL + key
- ✅ Verify Supabase project is active
- ✅ Test: `curl https://your-project.supabase.co/rest/v1/`

### "RLS policy denies access"
- ✅ Verify `user_roles` table has correct role
- ✅ Check `user_id` matches `auth.users`
- ✅ RLS policy must match your role

### "ML service not responding"
- ✅ Is Python service running? Check `http://localhost:8000/health`
- ✅ Verify `ML_SERVICE_URL` in `.env.local`
- ✅ Check port 8000 is free: `lsof -i :8000`

### "npm install fails"
- ✅ Delete `node_modules/` and `package-lock.json`
- ✅ Run `npm cache clean --force`
- ✅ Try again: `npm install`

---

## **Next: Deep Dive Documentation**

Once you're up and running, read:

1. **`README.md`** — Full feature overview + API reference
2. **`DEPLOYMENT.md`** — Detailed deployment instructions
3. **`SPRINT.md`** — 15-day hackathon timeline + checklist
4. **Database Schema** — See `database/migrations/001_*.sql`

---

## **Questions?**

- Check **README.md** for API docs
- Look at **DEPLOYMENT.md** for setup issues
- Review **SPRINT.md** for timeline + role allocation
- Ask in comments if stuck!

---

## **You're Ready! 🎉**

```bash
npm run dev
# See you at http://localhost:3000
```

**Good luck with the hackathon! Ship fast, iterate furiously, inspire judges.**

---

**Built with:**
- Next.js 15 + TypeScript
- Supabase (PostgreSQL)
- Tailwind CSS
- FastAPI (Python)
- Vercel + Railway

**For:** GDG Solutions Challenge 2024
