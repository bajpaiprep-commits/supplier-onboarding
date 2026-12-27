# Vendorsure — Enterprise Supplier Onboarding & Risk Platform

Swiss-precision web application for automating Indian enterprise supplier onboarding, PAN/GSTIN/MSME verification, weighted risk scoring, expiring compliance certificate management, and supply-chain spend intelligence.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbajpaiprep-commits%2Fsupplier-onboarding)

## Commercial Model

- **Product:** Supplier onboarding
- **Initial Sales Model:** **Enterprise Pilot** — `₹1,50,000 / 60 days` (up to 100 vendors, KYC/GSTIN/MSME automation)
- **Recurring Model:** **Annual Licence** — `₹6,00,000 / year` (unlimited onboarding workflows & immutable audit trails)
- **Expansion Opportunity:** **Procurement & Supply-Chain Intelligence** (continuous risk monitoring, spend concentration, ESG & alternate-source alerts)

## Key Modules

1. **Onboarding Pipeline**
   - KPI strip: Active Onboarding, Avg Cycle Time, KYC Checks Verified %, High-Risk Flagged
   - Toggle between **Table View** and **Kanban Stage View** (`Invited` → `KYC Submitted` → `Compliance Review` → `Approved` / `Blocked`)
   - Live search, category, risk grade (A–D), and stage filters
   - Slide-over **Verification Drawer** with interactive KYC check toggles (`PAN`, `GSTIN`, `Cancelled Cheque/Bank Penny-Drop`, `MSME`, `ISO 9001`, `Sanctions Check`), immutable audit log, and `Approve Vendor` / `Request Revision` / `Block` actions
   - **Invite Supplier** modal persisted to `localStorage` and RFC 4180 **Export CSV**

2. **Risk Engine**
   - Score any active vendor or run a **Hypothetical Supplier Sandbox**
   - Five weighted risk factors (`Financial Stability`, `Compliance History`, `Single-Source Dependency`, `ESG / Safety`, `Geopolitical Exposure`) with preset weighting profiles
   - Live **Composite Risk Score (0–100)**, **Grade (A–D)**, **SVG Risk Radar Chart**, weighted contribution bars, and automated mitigation controls
   - **Save Score to Vendor** updates supplier state and audit trail in `localStorage`

3. **Document Vault**
   - Tracks `ISO 9001:2015`, `Liability Insurance`, `GST Filing`, `BIS Certification`, and `FSSAI` certificates
   - Status filters (`All`, `Expiring Soon`, `Verified`, `Missing`), doc type filter, and search
   - One-click **Send Renewal Nudge** (and bulk **Nudge All Expiring**) plus **Mark Verified**

4. **Supply-Chain Intelligence** *(Expansion Module Preview)*
   - Interactive **SVG Spend Concentration Donut Chart** by category with HHI concentration score
   - **SVG Regional Risk Exposure Matrix** across Indian states
   - Alert tiles for top category exposure, at-risk spend, and expiring documents
   - **Alternate Supplier Recommendations** with one-click **Invite as Alternate**

5. **Enterprise Licence**
   - 3-stage commercial presentation (`Enterprise Pilot` → `Annual Licence` → `Procurement & Supply-Chain Intelligence`)
   - Interactive **ROI Calculator** with **INR (`₹`) / USD (`$`)** toggle, Intelligence add-on switch, and SVG cost comparison chart
   - **Request Enterprise Pilot** modal persisted to `localStorage`

## Project Structure

```text
supplier-onboarding/
├── index.html     # Semantic HTML5 shell, views, drawer, modals
├── styles.css     # Swiss corporate design system (IBM Plex Sans + Mono)
├── data.js        # 12 Indian enterprise vendors, documents, alternates, pricing config
├── app.js         # Client-side logic, SVG charts, localStorage persistence
├── vercel.json    # Static Vercel deployment config with cleanUrls & security headers
├── .gitignore
└── README.md
```

## Local Development

No build step required. Serve the folder with any static server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`. All state changes persist in browser `localStorage`; click **Reset Demo Data** in the sidebar footer to restore the default seed dataset.

## Syntax Verification

```bash
node --check data.js && node --check app.js
```

## Design System

- **Canvas:** `#F4F4F5` · **Surface:** `#FFFFFF` · **Ink:** `#18181B` · **Muted:** `#52525B`
- **Accent:** `#1D4ED8` (hover `#1E40AF`) · **Hairline Borders:** `#E4E4E7`
- **Status:** Emerald `#059669` · Amber `#D97706` · Crimson `#DC2626`
- **Typography:** `IBM Plex Sans` + `IBM Plex Mono`
