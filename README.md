# SAFAR — Ministry of Transport Intercity Coordination Prototype (Group 15, AAU)

Interactive Vite + React + TypeScript prototype for **Project Safar** (*Intercity Transportation Coordination and Departure Management System*), aligned with the SRS (`Group 15 - Safar SRS.pdf`), Ministry Proposal, and Assignment Description (v1.1).

## Implemented Role Portals (6 Roles)
- **Station Administrator (`Bekalu Addisu`)**: Station oversight & queue monitor, overdue unapproved departure threshold scan, manual departure flagging, post-departure correction workflow (preserving original flag reasons), compliance readiness checks, and official approval slip generation.
- **Station Operator (`Olit Oljira`)**: Station dashboard, driver & vehicle registration (mandatory **National ID** + license/permit expiry validation), full-capacity walk-in seat desk, station payment & refund settlement ledger, and departure verification.
- **Passenger (`Misganaw Habtamu`)**: Trip search & filters, full-capacity coach seat map, 10-minute atomic seat lock with live countdown, digital-only Mobile Money checkout (`Telebirr`, `CBE Birr`, `M-Pesa`; self-service *"Pay at Station"* disabled), e-tickets, cancellations/refunds, and demand requests.
- **Driver (`Fita Alemayehu`)**: Informational Outbound & Return passenger demand view (zero trip assignment), intended trip announcement, privacy-safe passenger manifest (no payment credentials), earnings summary, and delay/cancellation reporting.
- **Ministry Officer (`Hire Bikila`)**: All 7 analytical MoTL reports computed from live records with per-report CSV export & print/PDF, station/route/official fare management, and searchable immutable audit trail.
- **System Administrator (`Abel Tezare`)**: Staff account provisioning & status management, system health KPIs, manual PostgreSQL snapshot triggers, JSON snapshot export, and demo data reset.

## Omnichannel & Persistence
- **USSD (`*842#`) & SMS Simulator**: Feature-phone menu supporting both Passenger booking/status checks and Driver demand/trip announcement, paired with a live SMS dispatch log.
- **Multilingual**: Live **English**, **Amharic (አማርኛ)**, and **Afaan Oromo** switching.
- **Client Persistence**: State persists in `localStorage` across role switches (demo password for all seeded accounts: `Safar@2026`).

## Run Locally
```bash
npm install
npm run dev
```
