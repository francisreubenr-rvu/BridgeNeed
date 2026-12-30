# Bridge Needs - Deployment & Setup Guide

## **15-Day Sprint Timeline**

```
Days 1-3:   Database + Schema Design + API Contracts
Days 4-6:   Backend Infrastructure (Supabase, Auth, APIs)
Days 7-9:   Frontend MVP (UI components, pages)
Days 10-12: Features & Polish (Guild system, verification)
Days 13-14: Testing & Deployment
Day 15:     Submission Preparation
```

---

## **Phase 1: Local Development Setup (Day 1)**

### 1. Clone and Install

```bash
git clone <your-repo>
cd bridge-needs
npm install

# Python ML service (separate terminal)
cd ml-service
pip install -r requirements.txt
```

### 2. Supabase Project Setup

1. Go to [supabase.com](https://supabase.com)
2. Create free project (Postgresql database included)
3. Copy credentials:
   - `NEXT_PUBLIC_SUPABASE_URL` → Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → Anon Key (public)
   - `SUPABASE_SERVICE_ROLE_KEY` → Service Role (keep secret)

### 3. Database Schema

In Supabase dashboard → SQL Editor:

```bash
# Copy entire contents of:
database/migrations/003_bridge_needs_schema.sql
# Paste into SQL Editor → Run

# Then run:
database/migrations/004_bridge_needs_rls.sql
```

### 4. Environment Configuration

```bash
cp .env.local.example .env.local
# Edit .env.local with your credentials:
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_key
```

### 5. Run Development Server

```bash
# Terminal 1: Frontend
npm run dev
# Navigate to http://localhost:3000

# Terminal 2: ML Service
cd ml-service
python main.py
# Runs on http://localhost:8000
```

---

## **Phase 2: Supabase Configuration (Day 2)**

### Enable Email Auth

1. Supabase Dashboard → Authentication → Providers
2. Enable "Email" provider
3. Configure email templates (optional but recommended)

### Enable RLS

Already done via migrations, but verify:

1. Go to Authentication → Policies
2. Confirm policies exist for each table

### Create Storage Buckets

```sql
-- In Supabase SQL Editor
INSERT INTO storage.buckets (id, name, public) 
VALUES ('proofs', 'proofs', true);

INSERT INTO storage.buckets (id, name, public) 
VALUES ('documents', 'documents', false);
```

### Set RLS on Storage

1. Storage → Policies
2. Create policy: Allow authenticated users to upload to `proofs/`
3. Create policy: Allow public read on verified tasks

---

## **Phase 3: Test Core Features (Day 3)**

### Create Test User

1. Supabase Dashboard → Authentication → Users
2. Click "Add user" → Create test@bridgeneeds.dev

### Test Data Submission Flow

```bash
# 1. Sign up at http://localhost:3000/auth/signup
# 2. Complete NGO registration
# 3. Go to /submit
# 4. Fill form with sample data
# 5. Verify ML score calculation
# 6. Check Supabase → Tables → severity_scores
```

### Test Public Board

```bash
# 1. Create a task manually in Supabase (or via API)
# 2. Visit http://localhost:3000/tasks
# 3. Verify task appears with severity badge
```

---

## **Phase 4: Deployment to Vercel (Day 13)**

### Frontend Deployment

```bash
# 1. Push to GitHub
git add .
git commit -m "MVP complete"
git push origin main

# 2. Go to vercel.com → Import GitHub repository
# 3. Select "bridge-needs" project
# 4. Add environment variables:
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# 5. Deploy
vercel deploy --prod
```

**Your site is live!** Share the auto-generated URL.

### ML Service Deployment (Railway)

```bash
# 1. Go to railway.app
# 2. New Project → Deploy from GitHub
# 3. Select bridge-needs repo
# 4. Add custom start command:
cd ml-service && python main.py

# 5. Add PORT=8000 environment variable
# 6. Railway auto-deploys
```

**Your ML service is live on Railway's domain**

Update `ML_SERVICE_URL` in Vercel environment variables.

---

## **Phase 5: Database Backups & Security (Day 13)**

### Enable Backups

1. Supabase Dashboard → Project Settings → Backups
2. Enable automatic daily backups (included in free tier)

### Configure CORS

In Supabase dashboard → Authentication → URL Configuration:
- Add `https://yourdomain.vercel.app`
- Add `https://localhost:3000` (for local testing)

### Set Up API Keys

```bash
# In Supabase:
# 1. API Settings → API Keys
# 2. Copy "anon" key → NEXT_PUBLIC_SUPABASE_ANON_KEY
# 3. Copy "service_role" key → SUPABASE_SERVICE_ROLE_KEY (keep secret!)
```

---

## **Phase 6: Admin Dashboard Setup (Day 14)**

Create admin approval workflow:

```bash
# 1. Go to Supabase → SQL Editor
# 2. Create admin user manually:

INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at)
VALUES (
  gen_random_uuid(),
  'admin@bridgeneeds.dev',
  crypt('securepassword123', gen_salt('bf')),
  now()
);

# 3. Add admin role:
INSERT INTO user_roles (user_id, role)
SELECT id, 'admin' FROM auth.users
WHERE email = 'admin@bridgeneeds.dev';
```

---

## **Testing Checklist**

- [ ] NGO sign-up → receives verification email
- [ ] Data submission → auto-scored → appears in queue
- [ ] Task creation from approved submission
- [ ] Task claim by second NGO
- [ ] Task status progression (posted → in_progress → completed)
- [ ] Auditor verification
- [ ] Public task board filters work
- [ ] Dashboard stats update
- [ ] Audit logs capture all mutations
- [ ] Mobile responsive (test on iPhone/Android)

---

## **Performance Tuning (Optional)**

### Database Indexes

Already configured in migrations, but verify:

```sql
-- Check indexes exist
SELECT * FROM pg_indexes WHERE schemaname = 'public';
```

### Enable Full-Text Search (Future)

```sql
ALTER TABLE tasks ADD COLUMN search_vector tsvector;
CREATE INDEX tasks_search_idx ON tasks USING gin(search_vector);
```

### Caching Headers

In `next.config.js`, Vercel auto-caches static assets.

---

## **DPDP Act Compliance Checklist**

- [ ] Privacy Policy drafted and linked
- [ ] Consent form shown on /submit
- [ ] Data deletion endpoint created (`/api/data/delete`)
- [ ] Audit logs immutable and timestamped
- [ ] Sensitive fields (PII) not displayed publicly
- [ ] Data retention policy documented (e.g., "Logs kept 1 year")
- [ ] User right-to-access endpoint created
- [ ] Encryption enabled for file storage

---

## **Troubleshooting**

### "Supabase connection refused"
- Check .env.local has correct URL and key
- Ensure Supabase project is active (dashboard)

### "RLS policy denies access"
- Check user has correct role in `user_roles` table
- Verify policy logic in migrations/002

### "ML service timeout"
- Verify `http://localhost:8000/health` responds
- Check `ML_SERVICE_URL` in environment

### "Email auth not working"
- Enable email provider in Supabase Auth
- Check email templates are configured

---

## **Post-Launch Monitoring**

### Track Key Metrics

1. **User Growth**: Supabase Dashboard → Users count
2. **Data Quality**: Submissions with scores vs pending
3. **Task Velocity**: New tasks/day, completion rate
4. **Audit Trail**: Query `audit_logs` table for suspicious activity

### Set Alerts

Consider adding to .env:

```
SENTRY_DSN=https://key@sentry.io/project
# For error tracking in production
```

---

## **Next Steps (Post-MVP)**

1. **Mobile App**: React Native + Expo
2. **Advanced Auth**: Multi-factor authentication
3. **Real-time**: WebSocket updates for task status
4. **Analytics**: Dashboards for insights
5. **Integrations**: Government data APIs
6. **ML Upgrades**: Beneficiary feedback scoring
7. **Multi-language**: Hindi, Tamil, Telugu support

---

## **Support & Documentation**

- **Supabase Docs**: https://supabase.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **FastAPI Docs**: https://fastapi.tiangolo.com
- **GitHub Issues**: Create issue for bugs/features

---

**You're ready to ship!** 🚀
