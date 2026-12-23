# FIR Clarity — React + Vite Web Application

## Project Overview
**FIR Clarity** (*FIR Simplified*) is the web counterpart to the FIR Clarity Android application. It enables citizens to upload FIR documents (PDF/JPG/PNG) or enter FIR details manually, view structured case summaries with IPC section breakdowns and risk/bail indicators, read plain-language explanations, export PDF reports, manage FIR history, and review their legal rights.

## Technology Stack
- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing & State**: React Router DOM, React Context (`AuthContext`, `ToastContext`)
- **HTTP Client**: Axios (with Vite dev proxy `/api` & `/media`)
- **Icons & PDF**: Lucide React, `jspdf`
- **Backend & Database**: Existing Django REST Framework (`myproject` / `myapp`) + MySQL (`fir_db`)

## System Architecture
```text
React + Vite Web App (web-app/) ─┐
                                 ├──► Existing Django REST API (/api/*) ──► Shared MySQL (fir_db)
Existing Android App (FIRClarity)┘
```
No changes were made to the existing Android application, Django backend, or MySQL database.

## Folder Structure
```text
web-app/
├── .env
├── .env.example
├── index.html
├── vite.config.ts
└── src/
    ├── components/
    │   ├── ui/ (Button, Input, Card, Badge, Skeleton, ConfirmDialog)
    │   └── OtpInput.tsx
    ├── layouts/
    │   ├── AppLayout.tsx
    │   └── AuthLayout.tsx
    ├── pages/ (Onboarding, Login, Register, VerifyOtp, ForgotPassword, ForgotOtp, ResetPassword, Dashboard, UploadFir, ManualFir, AnalyzingFir, FirSummary, UserUnderstanding, History, YourRights, WhatNext, Profile, About, Premium)
    ├── routes/
    │   └── ProtectedRoute.tsx
    ├── services/
    │   ├── apiClient.ts
    │   ├── authService.ts
    │   └── firService.ts
    ├── store/
    │   ├── AuthContext.tsx
    │   └── ToastContext.tsx
    ├── types/
    │   └── fir.ts
    └── utils/
        ├── ipcHelpers.ts
        └── pdfExport.ts
```

## Android to Web Feature Comparison
| Android Activity | Web Route | Status |
| :--- | :--- | :--- |
| `SplashActivity1`–`3` | `/` & `/onboarding` | Implemented (3-step carousel) |
| `LoginActivity` | `/login` | Implemented (Email/Password + Guest) |
| `RegisterActivity` & `VerifyOtpActivity` | `/register`, `/verify-otp` | Implemented (6-digit OTP + 5m timer + profile init) |
| `ForgotPasswordActivity`, `ForgotOtpActivity`, `ResetPasswordActivity` | `/forgot-password`, `/forgot-otp`, `/reset-password` | Implemented |
| `MainActivity` | `/dashboard` | Implemented (Live recent analyses from API) |
| `UploadFirActivity` | `/upload-fir` | Implemented (File picker, drag-drop, camera capture, preview modal) |
| `ManualFirEntryActivity` | `/manual-fir` | Implemented (Dynamic IPC section inputs) |
| `AnalyzingFirActivity` | `/analyzing` | Implemented (4-step progress + `analyze-fir-image/`) |
| `FirSummaryActivity` | `/fir-summary` | Implemented (Case overview, risk gauge, bail status, IPC cards) |
| `UserUnderstandingActivity` | `/user-understanding` | Implemented (Tabs, legal terms, Copy, PDF export) |
| `MyFirHistoryActivity` | `/history` | Implemented (Search, filter, View, PDF export, Delete) |
| `YourRightsActivity` | `/your-rights` | Implemented |
| `WhatShouldIDoNextActivity` | `/what-next` | Implemented (linked from FIR Summary) |
| `ProfileActivity` | `/profile` | Implemented (View/edit name, phone, photo) |
| `AboutActivity` | `/about` | Implemented |
| `PremiumActivity` | `/premium` | Implemented (UI showcase matching Android) |

## API Integration
All requests go through `src/services/apiClient.ts` (`VITE_API_BASE_URL=/api`):
- `POST /api/login/`
- `POST /api/send-email-otp/`
- `POST /api/verify-email-otp/`
- `POST /api/register/`
- `POST /api/forgot-password/send-otp/`
- `POST /api/forgot-password/verify-otp/`
- `POST /api/forgot-password/reset/`
- `GET /api/profile/?email=...` & `POST /api/profile/` (`multipart/form-data`)
- `POST /api/analyze-fir-image/` (`multipart/form-data`)
- `POST /api/manual-fir/`
- `GET /api/fir-history/?email=...` & `DELETE /api/fir-history/<id>/`
- `POST /api/get-ipc-details/` (gracefully falls back to local IPC glossary if endpoint is not registered on the backend)

## Environment Variable Configuration
Configured in `web-app/.env`:
```env
VITE_API_BASE_URL=/api
VITE_BACKEND_ORIGIN=http://127.0.0.1:8000
```

## Installation & Execution
1. Start the existing Django backend on port `8000`:
   ```bash
   cd "C:\FIR Clarity finally backend\django\django\myproject\django"
   ..\.venv\Scripts\python.exe manage.py runserver 0.0.0.0:8000
   ```
2. Start the React + Vite web application:
   ```bash
   cd "C:\FIR Clarity finally backend\web-app"
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

## Production Build
```bash
cd "C:\FIR Clarity finally backend\web-app"
npm run build
```

## Known Limitations
- **CORS**: The existing Django `settings.py` does not include `django-cors-headers`. During development, `vite.config.ts` proxies `/api` and `/media` to `VITE_BACKEND_ORIGIN` (`http://127.0.0.1:8000`). In production, serve the built `dist/` behind the same origin/reverse proxy (e.g., Nginx) or enable CORS on Django.
- **`get-ipc-details/`**: Called by the Android `FirSummaryActivity`, but not present in `myapp/urls.py`; the web app falls back to built-in IPC term descriptions when the endpoint is unavailable.
- **Premium Plan**: Matches the Android UI-only implementation without payment gateway integration.
