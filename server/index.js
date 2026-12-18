import express from "express";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// Load .env first, then .env.local overrides it when present.
dotenv.config({ path: resolve(projectRoot, ".env") });
dotenv.config({ path: resolve(projectRoot, ".env.local"), override: true });

const app = express();
const PORT = Number(process.env.EMAIL_SERVER_PORT || 5000);
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const requests = new Map();

app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));

function sendJson(res, status, body) {
  res.set("Cache-Control", "no-store");
  return res.status(status).json(body);
}
function clean(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

app.get("/api/health", (_req, res) => sendJson(res, 200, { status: "ok" }));

app.post("/api/send-enquiry", async (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const recent = (requests.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    return sendJson(res, 429, { message: "Too many enquiries. Please try again later." });
  }
  recent.push(now);
  requests.set(ip, recent);

  const body = req.body && typeof req.body === "object" ? req.body : {};
  if (clean(body.companyWebsite, 200)) {
    return sendJson(res, 200, { message: "Your enquiry has been received." });
  }

  const name = clean(body.person, 90);
  const email = clean(body.email, 254);
  const service = clean(body.service, 120);
  const projectBrief = clean(body.brief, 1400);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!name || !emailPattern.test(email) || !service || !projectBrief) {
    return sendJson(res, 400, { message: "Please complete all fields with a valid email address." });
  }

  const required = ["SMTP_HOST", "SMTP_USER", "SMTP_APP_PASSWORD", "CONTACT_TO_EMAIL"];
  const missing = required.filter((key) => !process.env[key]?.trim());
  if (missing.length) {
    console.error("Email configuration missing:", missing.join(", "));
    return sendJson(res, 503, { message: "Email is not configured. Check the required values in your .env.local or .env file." });
  }

  const port = Number(process.env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE
      ? process.env.SMTP_SECURE.toLowerCase() === "true"
      : port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_APP_PASSWORD.replace(/\s/g, ""),
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  const text = [
    "New website enquiry — VirtuVision Infotech", "",
    `Name: ${name}`, `Email: ${email}`, `Service: ${service}`, "",
    "Project details:", projectBrief,
  ].join("\n");

  try {
    await transporter.sendMail({
      from: `VirtuVision Website <${process.env.SMTP_USER}>`,
      to: process.env.CONTACT_TO_EMAIL,
      replyTo: { name, address: email },
      subject: `New project enquiry: ${service}`,
      text,
      html: `<h2>New website enquiry</h2><p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Service:</strong> ${escapeHtml(service)}</p><p><strong>Project details:</strong></p><p>${escapeHtml(projectBrief).replace(/\n/g, "<br>")}</p>`,
    });
    return sendJson(res, 200, { message: "Thanks! Your enquiry has been sent. Our team will get back to you soon." });
  } catch (error) {
    console.error("Unable to send website enquiry:", error?.message || error);
    return sendJson(res, 502, { message: "We couldn't send your enquiry right now. Please try again or email us directly." });
  }
});

app.all("/api/send-enquiry", (req, res) => {
  res.set("Allow", "POST");
  return sendJson(res, 405, { message: "Method not allowed." });
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Local email API listening at http://127.0.0.1:${PORT}`);
  console.log("SMTP configuration:", ["SMTP_HOST", "SMTP_USER", "SMTP_APP_PASSWORD", "CONTACT_TO_EMAIL"]
    .map((key) => `${key}=${process.env[key]?.trim() ? "set" : "missing"}`).join(", "));
});
