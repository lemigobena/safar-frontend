# SAFAR ERP — Frontend Prototype (Group 15, AAU)

Interactive Vite + React + TypeScript ERP mockup for **Project Safar** (*Intercity Transportation Coordination and Departure Management System*), aligned with the SRS (`Group 15 - Safar SRS.pdf`), Ministry Proposal, and Assignment Description.

## Features Implemented
- **5-Role RBAC Workspace Switcher:** Station Operator, Passenger, Driver (Independent), Ministry Officer (MoTL), and System Admin.
- **Station Operator Portal:** Station Dashboard, Digital Departure Verification & Approval/Rejection (with license expiry & National ID checks), Driver Registration (mandatory **National ID**), Walk-in Seat Booking & Station Payment/Refund Ledger, Flagged Unapproved Departures, and Immutable Audit Trail.
- **Passenger Portal:** Real-time Trip Search, Interactive Seat Selection & Transactional Seat Locking, Digital-Only Mobile Money Checkout (self-service "Pay at Station" disabled), Bookings & Refunds, and Trip Demand Requests.
- **Driver Portal:** Outbound & Return-Direction Demand View (strictly informational, zero trip assignment), Announce Intended Trip, Booked Manifest, and Delay/Cancellation Reporting.
- **Ministry Officer & System Admin Portals:** All 7 Ministry Analytical Reports with CSV Export, Stations/Routes/Official Fares Management, Immutable Audit Trail, and Station Operator Account Registration.
- **Omnichannel & Multilingual:** Interactive **USSD (`*842#`) Simulator** and live **English / Amharic (አማርኛ) / Afaan Oromo** switching.

## Run Locally
```bash
npm install
npm run dev
```
