# VirtuVision Infotech Website

React + Vite frontend with a local Express/Nodemailer email service.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Install and run
```bash
npm install
```

Create `.env.local` in the project root (same folder as package.json). Copy the variable names from `.env.example` and add your real Gmail SMTP values. For Gmail, use a Google App Password with 2-Step Verification enabled, not your normal account password.

Start the frontend and email API in two separate terminals:
```bash
npm run dev
npm run email-server
``

Open http://localhost:5173. Vite forwards `/api` requests to the local email service on port 5000. Check http://127.0.0.1:5000/api/health for the API health response.

The email server prints which required SMTP settings are set or missing, without printing secret values. If any are missing, verify the filename is exactly `.env.local` (or `.env`) and restart the email server.

## Production on Vercel
The `api/send-enquiry.js` serverless function uses the same SMTP variable names. Configure them in Vercel Project Settings → Environment Variables, then redeploy. Do not use VITE_ prefixes for secrets.

## Build
```bash
npm run build
npm run preview
```
