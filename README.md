<div align="center">
  <img src="https://via.placeholder.com/120x120.png?text=B" alt="Bridge Needs Logo" width="120" height="120" />

  # Bridge Needs 🌉
  
  **Radical Transparency for Civic Infrastructure**

  [![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
  [![Supabase](https://img.shields.io/badge/Supabase-Database-3ecf8e?style=for-the-badge&logo=supabase)](https://supabase.com/)
  [![Python](https://img.shields.io/badge/FastAPI-ML_Service-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
  [![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
  
  > *A strictly audited, multi-tenant ecosystem synchronizing NGOs, state supervisors, and citizens under a unified, tamper-proof protocol.* <br/>
  > Built for the **GDG Solutions Challenge**.

</div>

---

## 📖 Table of Contents
- [The Vision](#-the-vision)
- [Key Features](#-key-features)
- [Tech Stack Architecture](#-tech-stack-architecture)
- [Getting Started](#-getting-started)
- [Severity Scoring Algorithm](#-severity-scoring-algorithm)
- [Database Schema & Security](#-database-schema--security)
- [Compliance](#-compliance)

---

## 🎯 The Vision

Bridge Needs is a scalable B2B-B2C-B2G platform engineered to eliminate opacity in civic resource allocation. By connecting NGOs, government partners, and community members, we aim to drastically reduce the time from *"Need Detected"* to *"Verified Intervention Completed"* using predictive triage and strict accountability trails.

---

## ✨ Key Features

- **📊 Structured Telemetry:** NGOs submit direct socioeconomic data. Matrices are instantly validated to prevent statistical manipulation.
- **⚡ Predictive Triage (ML-Powered):** Python microservices deterministically calculate socio-economic severity bands (`CRITICAL` → `NO NEED`), enforcing strict SLA task assignments.
- **🤝 Cross-Guild Collaboration:** Eliminate redundant interventions. Rival organizations can claim "Partner" status on established tasks, sharing resources transparently.
- **🛡️ DPDP Act Compliant:** Row-Level Security isolates personally identifiable data. Only aggregated, stripped telemetry reaches the public ledger.
- **👁️ Public Transparency Dashboard:** Real-time visibility of all verified work and impact metrics for the general public.

---

## 🛠 Tech Stack Architecture

**Frontend Client:**
- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + Bespoke "Minimal Swiss" Design System
- **Validation:** Zod

**Backend Infrastructure:**
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Authentication
- **Data Access Layer:** Typed Object Repository Pattern (DAL)

**Data Science & Map:**
- **Microservice:** Python 3.9 + FastAPI
- **Geolocation:** Mapbox GL

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.9+
- [Supabase](https://supabase.com/) Account
- [Mapbox](https://mapbox.com) Access Token

### 1. Environment Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/bridge-needs.git
cd bridge-needs

# Install Next.js dependencies
npm install

# Configure environment variables
cp .env.local.example .env.local
```
*Populate `.env.local` with your Supabase URL, Anon Key, Service Role Key, and Mapbox tokens.*

### 2. Database Initialization
Go to your Supabase SQL Editor and execute the schema files in order:
1. `database/migrations/003_bridge_needs_schema.sql`
2. `database/migrations/004_bridge_needs_rls.sql`

*Enable Email Authentication in the Supabase Dashboard > Authentication > Providers.*

### 3. Spin Up the Ecosystem
Launch the Next.js Frontend:
```bash
npm run dev
# Running on http://localhost:3000
```

Launch the ML Microservice (Secondary Terminal):
```bash
cd ml-service
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

---

## 🧮 Severity Scoring Algorithm

Our Python microservice balances telemetry arrays into precise execution bands.

```python
severity_score = (
    (poverty_index * 0.30) +
    (health_access_gap * 0.25) +
    (literacy_gap * 0.20) +
    (employment_gap * 0.15) +
    (housing_deficit * 0.10)
)
```

| Score   | Assigned Band | SLA Trigger |
|---------|--------------|-------------|
| `>= 0.8`| 🔴 `CRITICAL`  | Immediate Response Required |
| `>= 0.6`| 🟠 `HIGH`      | Priority Intervention |
| `>= 0.4`| 🟡 `MEDIUM`    | Scheduled Allocation |
| `< 0.4` | 🔵 `LOW`       | Monitor |

---

## 🗄️ Database Schema & Security

The platform relies on a normalized PostgreSQL schema shielded by Supabase Row-Level Security (RLS).

### Core Architecture
- `orgs`: Verified NGO and Government entities.
- `users`: Authenticated platform delegates linked exclusively to their Orgs.
- `region_metrics_snapshots`: Tamper-proof telemetry and automated scoring assessments.
- `tasks`: Publicly auditable work items.
- `task_org_collaborators`: Multi-org participation mappings.
- `verifications`: Third-party checkpoint judgements (`VERIFIED` or `DISPUTED`).
- `audit_logs`: Top-level compliance ledger spanning all mutations.

---

## ⚖️ Compliance

- **DPDP Act (India):** Data minimization standard. Consent tracking is inherently tied to user IDs with absolute right-to-deletion protocols available via API.
- **Immutable Log:** Every state change emits an `audit_logs` record displaying the Actor ID and targeted Entity.
- **Granular Auth:** Strict distinction between `NGO_COORD`, `GOV_OFFICER`, and `AUDITOR` permissions managed inherently at the database boundary logic.

---

<div align="center">
  <br/>
  <b>Designed & Engineered for GDG Solutions Challenge</b><br/>
  <br/>
  <a href="https://github.com/yourusername/bridge-needs/issues">Report Bug</a> · <a href="https://github.com/yourusername/bridge-needs/issues">Request Feature</a>
</div>
