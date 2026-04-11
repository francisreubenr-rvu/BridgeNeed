# Bridge Needs - Social Impact Coordination Platform

A comprehensive B2B-B2C-B2G platform for coordinating social impact work across NGOs, government bodies, and community partners with complete transparency and accountability.

## Key Features

- **Data Intake**: NGOs submit socioeconomic data via forms, CSVs, or APIs
- **ML-Powered Severity Scoring**: Automatic categorization into need bands (Critical → Low)
- **Guild/Clan System**: NGOs claim and collaborate on tasks with incentive structures
- **Transparency Dashboard**: Real-time visibility of all work and impact metrics
- **Third-Party Verification**: Independent audits ensure accountability
- **Compliance**: DPDP Act compliant, audit trails, right to deletion
- **Security**: Row-level security, encrypted storage, role-based access control

## Tech Stack

- **Frontend**: Next.js 15 + TypeScript + Tailwind CSS + Framer Motion
- **Backend**: Supabase (PostgreSQL + Auth)
- **Geolocation**: Mapbox GL
- **ML**: Python FastAPI microservice for severity scoring
- **Hosting**: Vercel (frontend) + Railway (backend)

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.9+ (for ML microservice)
- Supabase account
- Mapbox token

### 1. Environment Setup

```bash
# Clone and install
git clone https://github.com/yourusername/bridge-needs.git
cd bridge-needs
npm install

# Configure environment
cp .env.local.example .env.local
# Edit .env.local with your Supabase + Mapbox credentials
```

### 2. Database Setup (Supabase)

```bash
# Go to Supabase dashboard:
# 1. Create new project
# 2. Go to SQL Editor
# 3. Paste contents of: database/migrations/001_initial_schema.sql
# 4. Run: database/migrations/002_rls_policies.sql
```

### 3. Run Development Server

```bash
npm run dev
# Navigate to http://localhost:3000
```

### 4. ML Microservice Setup (Optional for MVP)

```bash
# In separate terminal
cd ml-service
pip install -r requirements.txt
python main.py
# Runs on http://localhost:8000
```

## Project Structure

```
bridge-needs/
├── app/                          # Next.js pages & layouts
│   ├── api/                      # API routes
│   ├── auth/                     # Authentication pages
│   ├── dashboard/                # Public transparency dashboard
│   ├── submit/                   # Data submission forms
│   └── tasks/                    # Task board & detail pages
├── components/                   # Reusable React components
├── lib/
│   ├── supabase/                 # Database client
│   ├── scoring.ts                # ML scoring logic
│   └── validation.ts             # Zod schemas
├── types/
│   └── database.ts               # TypeScript type definitions
└── database/
    └── migrations/               # SQL migrations
```

## API Endpoints

### NGO Management
- `POST /api/ngo/register` - Register new NGO
- `GET /api/ngo/{id}` - Get NGO details
- `PUT /api/ngo/{id}` - Update NGO profile

### Data Submissions
- `POST /api/submissions/form` - Submit form data
- `POST /api/submissions/csv` - Bulk CSV upload (TODO)
- `POST /api/submissions/bulk-api` - API bulk submission (TODO)
- `GET /api/submissions` - List user submissions

### Tasks (Guild System)
- `GET /api/tasks` - List all public tasks
- `POST /api/tasks/create` - Create new task
- `POST /api/tasks/{id}/claim` - Claim a task
- `POST /api/tasks/{id}/update-progress` - Update task status
- `POST /api/tasks/{id}/complete` - Mark as complete

### Verification
- `POST /api/verifications/{id}/audit` - Auditor verification
- `GET /api/audit-logs` - View audit trail (admin only)

### Public Data
- `GET /api/public/dashboard` - Transparency metrics
- `GET /api/public/map` - Geographic visualization

## Database Schema Highlights

### Core Tables
- `ngo_organizations` - Verified NGO entities
- `data_submissions` - Socioeconomic metric submissions
- `severity_scores` - ML + manual severity assessment
- `tasks` - Social work items (guild system)
- `task_collaborators` - Multi-NGO task participation
- `task_verifications` - Third-party auditor checkpoints
- `audit_logs` - Compliance audit trail
- `user_roles` - Role-based access control

### Security Features
- Row-Level Security (RLS) on all tables
- Audit triggers on mutations
- Encrypted storage for sensitive fields
- DPDP Act compliance tracking

## Severity Scoring Algorithm

```
severity_score = 
  (poverty_index × 0.30) +
  (literacy_gap × 0.20) +
  (health_access_gap × 0.25) +
  (employment_gap × 0.15) +
  (housing_deficit × 0.10) +
  (water_sanitation_gap × 0.10)

Band Assignment:
  score >= 0.8  → Critical
  score >= 0.6  → High
  score >= 0.4  → Medium
  score < 0.4   → Low
```

Weights can be tuned per region/use case.

## Deployment

### Frontend (Vercel)
```bash
# Connect GitHub repository to Vercel
# Auto-deploys on push to main
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add NEXT_PUBLIC_MAPBOX_TOKEN
```

### Backend (Railway)
```bash
# Deploy Python ML service
railway add
railway link
railway up
```

### Supabase
- Already cloud-hosted
- Just link your project in environment variables

## Compliance & Security

- **DPDP Act**: Data minimization, consent tracking, deletion on request
- **Right to Information**: Audit logs for all mutations
- **Audit Trail**: Immutable log of all user actions with timestamps
- **Role-Based Access**: NGO, Government, Auditor, Admin, Public roles
- **Data Encryption**: Sensitive fields encrypted at rest (Supabase Storage)

## Testing Checklist (MVP)

- [ ] NGO registration → approval workflow
- [ ] Form submission → severity auto-score
- [ ] CSV upload (if time permits)
- [ ] Task visibility on public board
- [ ] Task claim & collaboration
- [ ] Task status progression
- [ ] Auditor verification
- [ ] Audit log viewing
- [ ] Mobile responsiveness
- [ ] Load testing (100+ submissions)

## Next Steps (Post-MVP)

1. Mobile app (React Native + Expo)
2. Advanced AI problem detection
3. Government data integration
4. Beneficiary feedback system
5. Smart contract-based incentives
6. Multi-language support
7. Offline-first mobile features
8. Advanced analytics & reporting

## Contributing

- Fork the repository
- Create feature branch: `git checkout -b feature/your-feature`
- Commit changes: `git commit -m 'Add feature'`
- Push and open PR

## Support

For issues, questions, or feature requests:
- Create an issue on GitHub
- Email: contact@bridgeneeds.dev
- Discord: [link]

## License

MIT License - see LICENSE file for details

---

**Built for GDG Solutions Challenge 2024**
