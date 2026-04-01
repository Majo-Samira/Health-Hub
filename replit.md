# MediCore - Hospital Management System

## Overview

Full-stack Hospital Management System with 4 user roles: Admin, Doctor, Receptionist, and Patient.

## Project Name
**MediCore** - "Your Health, Our Priority"

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui (at `artifacts/medicore/`)
- **API framework**: Express 5 (at `artifacts/api-server/`)
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: express-session + bcryptjs (cookie-based sessions)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Charts**: Recharts
- **Forms**: react-hook-form + @hookform/resolvers

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── medicore/           # React frontend (MediCore HMS)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
│   └── src/seed.ts         # Database seed script
```

## Roles and Features

### Admin
- Dashboard with stats, charts (monthly revenue, appointments by status)
- Manage Doctors, Patients, Receptionists
- View/manage all Appointments, Prescriptions, Billing
- Reports (appointment and revenue reports with date filters)
- Contact messages inbox

### Doctor
- Dashboard with today's appointments
- Approve/reject/complete appointments
- Create and view prescriptions
- View billing summary

### Receptionist
- Register and manage patients
- Book appointments
- Create bills, record payments, print receipts

### Patient
- Self-registration and login
- Book appointments (specialization → doctor → date/time flow)
- View appointments, prescriptions, bills
- Update profile

## Database Schema

Tables: users, doctors, patients, appointments, prescriptions, bills, contact_messages, specializations

## Demo Accounts

- **Admin**: admin@medicore.com / admin123
- **Doctor**: dr.wilson@medicore.com / doctor123
- **Receptionist**: receptionist@medicore.com / recep123
- **Patient**: john.doe@email.com / patient123

## Running

- Seed database: `pnpm --filter @workspace/scripts run seed`
- Push DB schema: `pnpm --filter @workspace/db run push`
- Run API: `pnpm --filter @workspace/api-server run dev`
- Run frontend: `pnpm --filter @workspace/medicore run dev`
