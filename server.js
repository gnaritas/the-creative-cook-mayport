#!/usr/bin/env node
/* The Creative Cook — Atlantic Beach FL — static + funnel + Brevo relay.
   Clone of the mozza-paninoteca lineage (canonical OPEN/CLICK/CONTACT lines,
   query stripped before path resolution, railpack node pin). */
const http = require("http");
const fs = require("fs");
const path = require("path");

const SITE = "the-creative-cook-mayport";
const PUBLIC = path.join(__dirname, "public");
const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const LANEBOX = "jarvis+websites@onsmalltalk.com";

const GIF = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2"
};

function uaOf(req) {
  return String(req.headers["user-agent"] || "").slice(0, 60);
}

function qOf(req) {
  // plain node http has no req.query — parse from req.url (canonical funnel rule)
  return new URLSearchParams((req.url || "").split("?")[1] || "");
}

function sendHtml(res, code, html) {
  res.writeHead(code, {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(html);
}

function page404(res) {
  sendHtml(res, 404, '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Page not found — The Creative Cook</title></head><body><h1>That page isn\'t here.</h1><p>The Creative Cook — butcher shoppe, chef\'s table and boutique grocery — Atlantic Beach, Florida. <a href="/">Back to the front page</a>.</p></body></html>');
}

function readBody(req, limit, cb) {
  let size = 0;
  const chunks = [];
  req.on("data", (c) => {
    size += c.length;
    if (size > limit) {
      req.destroy();
      cb(new Error("BODY_TOO_LARGE"), null);
      return;
    }
    chunks.push(c);
  });
  req.on("end", () => cb(null, Buffer.concat(chunks).toString("utf8")));
  req.on("error", (e) => cb(e, null));
}

async function relayToBrevo(fields) {
  const subject = ("[The Creative Cook site] " + fields.purpose + " from " + fields.name).slice(0, 140);
  const text =
    "Purpose: " + fields.purpose +
    "\nName: " + fields.name +
    "\nPhone: " + (fields.phone || "(not given)") +
    "\nEmail: " + fields.email +
    "\n\n" + fields.message;
  const html = "<p><b>Purpose:</b> " + fields.purpose + "</p><p><b>Name:</b> " + fields.name +
    "</p><p><b>Phone:</b> " + (fields.phone || "(not given)") + "</p><p><b>Email:</b> " + fields.email +
    "</p><p>" + fields.message.replace(/\n/g, "<br>") + "</p>";
  try {
    const r = await fetch(BREVO_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "api-key": process.env.BREVO_API_KEY || "" },
      body: JSON.stringify({
        to: [{ email: LANEBOX, name: "The Creative Cook site" }],
        sender: { name: "The Creative Cook site form", email: LANEBOX },
        replyTo: { name: fields.name, email: fields.email },
        subject,
        textContent: text,
        htmlContent: html
      })
    });
    if (!r.ok) {
      const body = (await r.text()).slice(0, 200);
      return { ok: false, why: "BREVO_" + r.status + " " + body };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, why: "FETCH_" + String(e && e.message || e).slice(0, 120) };
  }
}

const server = http.createServer(async (req, res) => {
  let u;
  try { u = new URL(req.url, "http://local"); } catch (e) { return page404(res); }
  const p = decodeURIComponent(u.pathname);

  res.setHeader("x-robots-tag", "noindex, nofollow");

  // funnel: pixel open — logs ONLY on this route
  if (req.method === "GET" && p === "/open") {
    const t = qOf(req).get("t") || "none";
    console.log("OPEN " + SITE + " " + JSON.stringify({ t, ua: uaOf(req), ts: new Date().toISOString() }));
    res.writeHead(200, {
      "content-type": "image/gif",
      "cache-control": "no-store",
      "content-length": GIF.length
    });
    res.end(GIF);
    return;
  }

  // funnel: clicks — any GET carrying utm_
  if ((req.method === "GET" || req.method === "HEAD") && [...qOf(req).keys()].some((k) => k.startsWith("utm_"))) {
    const q = qOf(req);
    console.log("CLICK " + SITE + " " + JSON.stringify({
      c: q.get("utm_content") || "", path: p, ua: uaOf(req), ts: new Date().toISOString()
    }));
  }

  if (req.method === "GET" && p === "/healthz") {
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify({ ok: true, site: SITE, ts: new Date().toISOString() }));
    return;
  }

  // contact form relay
  if (req.method === "POST" && p === "/contact") {
    readBody(req, 1e6, async (err, raw) => {
      if (err) { sendHtml(res, 400, "<!doctype html><title>Missing fields</title><p>That submission was too large. Try the <a href=\"/contact\">contact page</a>.</p>"); return; }
      const q = new URLSearchParams(raw);
      const fields = {
        name: (q.get("name") || "").trim(),
        phone: (q.get("phone") || "").trim(),
        email: (q.get("email") || "").trim(),
        purpose: (q.get("purpose") || "A note for The Creative Cook").trim().slice(0, 60),
        message: (q.get("message") || "").trim()
      };
      const t = q.get("t") || "";
      if (!fields.name || !fields.email || !fields.message) {
        sendHtml(res, 400, "<!doctype html><title>Missing fields</title><p>Please add your name, email, and a short message, then try the <a href=\"/contact\">contact page</a> again.</p>");
        return;
      }
      console.log("CONTACT " + SITE + " " + JSON.stringify({
        name: fields.name.slice(0, 80),
        phone: !!fields.phone,
        email: !!fields.email,
        message: !!fields.message,
        purpose: fields.purpose,
        t,
        ua: uaOf(req),
        ts: new Date().toISOString()
      }));
      const relay = await relayToBrevo(fields);
      if (relay.ok) {
        res.writeHead(303, { location: "/thanks", "cache-control": "no-store" });
        res.end();
      } else {
        console.log("MAILERR " + relay.why);
        sendHtml(res, 502, "<!doctype html><title>Message not delivered</title><h1>We couldn't send that right now.</h1><p>Try again in a minute, or call The Creative Cook directly — the number is on the <a href=\"/contact\">contact page</a>. <a href=\"/\">Back to the front page</a>.</p>");
      }
    });
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    sendHtml(res, 405, "<!doctype html><title>Method not allowed</title><p>Use GET.</p>");
    return;
  }

  // static
  let f = p === "/" ? "/index.html"
    : p.endsWith("/") ? p.slice(0, -1) + ".html"
    : /\.[a-z0-9]+$/.test(p) ? p : p + ".html";
  const full = path.join(PUBLIC, path.normalize(f));
  if (!full.startsWith(PUBLIC + path.sep) && full !== path.join(PUBLIC, "index.html")) { return page404(res); }
  fs.readFile(full, (e, b) => {
    if (e) { page404(res); return; }
    const ext = path.extname(full).toLowerCase();
    const isHtml = ext === ".html";
    res.writeHead(isHtml ? (p === "/404" ? 404 : 200) : 200, {
      "content-type": MIME[ext] || "application/octet-stream",
      "cache-control": ext === ".html" ? "no-store" : "public, max-age=300"
    });
    res.end(req.method === "HEAD" ? undefined : b);
  });
});

server.listen(process.env.PORT || 8080, () => console.log(SITE + " listening on " + (process.env.PORT || 8080)));
