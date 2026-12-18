import nodemailer from "nodemailer";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const requests = new Map();

function sendJson(res, status, body) {
  res.status(status).setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  return res.json(body);
}

function clean(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { message: "Method not allowed." });
  }

  const ip = (req.headers["x-forwarded-for"] || "unknown").toString().split(",")[0].trim();
  const now = Date.now();
  const recent = (requests.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    return sendJson(res, 429, { message: "Too many enquiries. Please try again later." });
  }
  recent.push(now);
  requests.set(ip, recent);

  const body = req.body && typeof req.body === "object" ? req.body : {};
  // Quietly accept bot submissions that fill the hidden honeypot.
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

  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_APP_PASSWORD, CONTACT_TO_EMAIL } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_APP_PASSWORD || !CONTACT_TO_EMAIL) {
    console.error("Email service is missing one or more required environment variables.");
    return sendJson(res, 503, { message: "The enquiry service is temporarily unavailable. Please email us directly." });
  }

  const port = Number(SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: SMTP_SECURE ? SMTP_SECURE === "true" : port === 465,
    auth: { user: SMTP_USER, pass: SMTP_APP_PASSWORD.replace(/\s/g, "") },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  const text = [
    "New website enquiry — VirtuVision Infotech",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Service: ${service}`,
    "",
    "Project details:",
    projectBrief,
  ].join("\n");

  try {
    await transporter.sendMail({
      from: `VirtuVision Website <${SMTP_USER}>`,
      to: CONTACT_TO_EMAIL,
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
}
