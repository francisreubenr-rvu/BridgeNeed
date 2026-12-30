# Bridge Needs - 15-Day Sprint Checklist

## **DAYS 1-3: Foundation & Planning**

### Architecture & Schema (You)
- [x] Database schema designed (ngo, submissions, tasks, verifications, audit)
- [x] TypeScript types defined
- [x] Validation schemas created (Zod)
- [x] ML scoring algorithm finalized
- [ ] API endpoint contracts documented

### Team Kickoff
- [ ] Share codebase with team
- [ ] Assign roles clearly
- [ ] Set up GitHub repo access
- [ ] Schedule daily standups

### Requirements Gathering (Non-tech)
- [ ] Interview your mom (15 questions from earlier)
- [ ] Document custom metrics her NGO needs
- [ ] Identify 2-3 real use cases
- [ ] Create Figma mockups (5 key screens)

### Deliverable: Schema docs + Figma prototype

---

## **DAYS 4-6: Backend Infrastructure**

### Supabase Setup (You)
- [ ] Create Supabase project
- [ ] Deploy schema migrations
- [ ] Enable RLS policies
- [ ] Configure auth (email + OAuth)
- [ ] Set up storage buckets
- [ ] Test connection locally

### API Routes (You + Coder 1)
- [x] `POST /api/ngo/register` → NGO signup
- [x] `POST /api/submissions/form` → Data intake
- [ ] `GET /api/submissions` → List user submissions
- [ ] `POST /api/tasks/create` → Task creation
- [ ] `POST /api/tasks/{id}/claim` → Claim task
- [ ] `GET /api/tasks` → Public task listing
- [ ] `POST /api/audit-logs` → View logs (admin)

### ML Service (Coder 2)
- [x] FastAPI project setup
- [x] Severity scoring logic
- [x] Input validation
- [x] Health endpoint
- [ ] Deployment config (Railway)

### Testing
- [ ] Unit tests for scoring algorithm
- [ ] API endpoint tests (curl/Postman)
- [ ] Database query tests
- [ ] Auth flow tests

### Deliverable: All API endpoints working, ML service responding

---

## **DAYS 7-9: Frontend MVP**

### UI Components (Coder 1 + Coder 2)
- [x] Global layout + nav
- [x] Home page (hero + features)
- [x] Authentication pages (signup, login)
- [x] Data submission form
- [x] Task board (filtering)
- [x] Public dashboard
- [ ] Task detail page
- [ ] Admin approval dashboard
- [ ] Audit log viewer

### Styling & Polish
- [x] Tailwind setup (dark theme)
- [x] Color scheme finalized (cyan/blue)
- [ ] Animations on key interactions
- [ ] Loading states on all forms
- [ ] Error messages + empty states
- [ ] Mobile responsiveness

### Integration
- [ ] Connect signup to `/api/ngo/register`
- [ ] Connect data form to `/api/submissions/form`
- [ ] Connect task board to `/api/tasks`
- [ ] Real-time updates (if time: Supabase Realtime)

### Deliverable: All pages clickable, major flows working end-to-end

---

## **DAYS 10-12: Core Features & Security**

### Guild/Collaboration System
- [ ] Task claim workflow
- [ ] Multi-NGO collaboration on single task
- [ ] Activity log on tasks
- [ ] Real-time member list

### Verification & Accountability
- [ ] File upload component (proofs)
- [ ] Auditor approval flow
- [ ] Rejection with feedback
- [ ] Task completion marking

### Transparency
- [ ] Public task visibility
- [ ] Impact metrics on dashboard
- [ ] Audit trail viewer
- [ ] Severity breakdown chart

### Security Hardening
- [ ] Rate limiting on API
- [ ] Input sanitization
- [ ] XSS/CSRF protection
- [ ] Sensitive data masking
- [ ] Audit logging on mutations

### DPDP Compliance
- [ ] Privacy policy drafted
- [ ] Consent form on submit
- [ ] Data deletion endpoint
- [ ] Right-to-access endpoint
- [ ] Retention policy documented

### Deliverable: Feature-complete MVP, security checklist signed off

---

## **DAYS 13-14: Testing & Deployment**

### QA Testing (All)
- [ ] User flow: signup → submit → task creation → completion
- [ ] Filtering: by status, severity, region
- [ ] Permissions: NGO can't see other NGOs' private data
- [ ] Mobile: responsive on iOS/Android browsers
- [ ] Performance: load test (100 concurrent submissions)
- [ ] Edge cases: empty states, errors, timeouts

### Bug Fixes
- [ ] Priority 1: Critical crashes (blocking features)
- [ ] Priority 2: Data bugs (wrong scores, missing fields)
- [ ] Priority 3: UX issues (confusing flows, slow load)

### Frontend Deployment (Vercel)
- [ ] GitHub repo ready
- [ ] .env variables configured
- [ ] Build test locally (`npm run build`)
- [ ] Deploy to Vercel
- [ ] Test live deployment

### Backend Deployment
- [ ] Supabase project finalized
- [ ] ML service deployed to Railway
- [ ] Environment variables synced
- [ ] Monitoring set up

### Documentation
- [ ] README updated with deployment steps
- [ ] API docs complete (endpoints, auth, errors)
- [ ] User guides for NGO/Admin/Public
- [ ] Architecture diagrams

### Deliverable: Live MVP at public URL, all systems operational

---

## **DAY 15: Submission & Presentation**

### Final Checklist
- [ ] GitHub repo clean + documented
- [ ] Vercel live URL working
- [ ] All features demonstrated locally
- [ ] Audit logs populated with sample data
- [ ] DPDP compliance documented

### Demo Preparation
- [ ] Record 3-5 min demo video:
  - NGO signup
  - Data submission → severity score
  - Task listing + filtering
  - Transparency dashboard
  - Audit trail
- [ ] Prepare 10-15 slide pitch:
  - Problem statement
  - Solution overview
  - Tech stack
  - Demo video
  - Roadmap
  - Impact metrics
  - Team credentials

### Submission
- [ ] GitHub link submitted
- [ ] Live URL working
- [ ] Demo video uploaded
- [ ] Pitch deck PDF ready
- [ ] Contact info clear

---

## **TEAM TASK ALLOCATION**

### You (Francis)
- **Responsibility**: Tech lead, backend architecture, deployment
- **Days 1-3**: Database schema, API contracts
- **Days 4-6**: Supabase setup, core API routes, auth
- **Days 7-9**: Route scaffolding, component architecture
- **Days 10-12**: Security, DPDP, deployment prep
- **Days 13-15**: QA lead, final deployment, pitch

### Coder 1 (If exists)
- **Responsibility**: Frontend + full-stack features
- **Days 1-3**: Figma mockups
- **Days 4-6**: API route implementation
- **Days 7-9**: All pages + components
- **Days 10-12**: Feature implementation, testing
- **Days 13-15**: Bug fixes, UX polish

### Coder 2 (If exists)
- **Responsibility**: ML service + backend
- **Days 1-3**: Understand scoring logic
- **Days 4-6**: FastAPI service, testing
- **Days 7-9**: Integration, optimization
- **Days 10-12**: Advanced features (if time)
- **Days 13-15**: Deployment, monitoring

### Non-Tech (If exists)
- **Responsibility**: Requirements, user research, compliance
- **Days 1-3**: Interview stakeholders, draft use cases
- **Days 4-6**: Document privacy policy, consent forms
- **Days 7-9**: Test early UI, gather feedback
- **Days 10-12**: Compliance checklist, user testing
- **Days 13-15**: Final review, presentation support

---

## **DAILY STANDUP TEMPLATE**

```
Yesterday:
- ✅ Completed: [feature/fix]
- 🚧 In progress: [feature/fix]
- ❌ Blocked by: [issue] → Solution: [action]

Today:
- Planning to complete: [X, Y, Z]

Help needed?
- [Ask for assistance]
```

---

## **RISK MITIGATION**

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|-----------|
| Supabase connection issues | Medium | High | Test locally first, have Railway fallback |
| RLS policy bugs | Medium | High | Write policy tests early |
| Performance issues | Low | Medium | Add indexing, caching early |
| Team member unavailable | Low | High | Document all decisions in Notion |
| Scope creep | High | Medium | Stick to MVP, defer features to roadmap |
| Insufficient time | Medium | High | Ruthlessly cut features, prioritize demo |

---

## **MVP Definition (Must-Have)**

✅ NGO registration + verification
✅ Data submission (form only, CSV later)
✅ Severity scoring (ML + manual override)
✅ Task creation from approved submissions
✅ Public task board with filtering
✅ Third-party auditor verification
✅ Audit log (immutable)
✅ DPDP compliance (consent + deletion)

---

## **Nice-to-Have (If time permits)**

🟡 CSV bulk upload
🟡 Mobile app (React Native)
🟡 Real-time WebSocket updates
🟡 Advanced charting (D3.js)
🟡 Multi-language UI
🟡 Government data integration
🟡 Beneficiary feedback system

---

## **Decision Log**

### Key Decision Points
- [ ] Database: Supabase (PostgreSQL) ✅
- [ ] Frontend: Next.js 15 + TypeScript ✅
- [ ] ML: Python FastAPI ✅
- [ ] Hosting: Vercel + Railway ✅
- [ ] Auth: Supabase Auth (email) ✅
- [ ] Styling: Tailwind CSS ✅

### Trade-offs Made
- **No mobile app MVP**: React Native adds 2-3 days, can use responsive web
- **Simplified ML**: Linear weighted scoring vs. advanced ML, fast to iterate
- **Form-only data intake**: CSV/API endpoints are lower priority for MVP
- **No real-time initially**: Polling is simpler, WebSocket is enhancement

---

## **Success Metrics**

By Day 15:

- ✅ Live MVP at public URL
- ✅ All core features working
- ✅ 3+ verified test cases passing
- ✅ DPDP compliance checklist signed
- ✅ 10+ min demo video
- ✅ 15-slide pitch deck
- ✅ GitHub repo with clean README
- ✅ Team confident in presentation

---

**Remember: MVP wins hackathons. Shipping > Perfect.**

Ship something working, impress judges, iterate later. 🚀
