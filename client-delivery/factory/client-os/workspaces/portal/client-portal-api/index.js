#!/usr/bin/env node
/**
 * branded+flow Client Portal API
 * 
 * Backend for the branded+flow client portal.
 * Provides client authentication, project data, deliverables, and content generation.
 * 
 * Architecture:
 * - Frontend: company/client-portal/ (React + Vite) → Netlify
 * - Backend: systems/client-portal-api/ (Express) → Render
 * - Auth: Netlify Identity (JWT validation)
 * - Data: MCP server (https://brandedflow.onrender.com)
 */

import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";

const PORT = process.env.PORT || process.env.CLIENT_PORTAL_API_PORT || 4002;
const MCP_SERVER_URL = process.env.MCP_SERVER_URL || "https://brandedflow.onrender.com";
const MCP_API_KEYS = (process.env.MCP_API_KEYS || process.env.MCP_API_KEY || "")
  .split(",")
  .map((k) => k.trim())
  .filter(Boolean);
const NETLIFY_JWT_SECRET = process.env.NETLIFY_JWT_SECRET || "";
const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || "";
const CLOUDINARY_UPLOAD_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET || "";

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

function parseDataUri(dataUri) {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUri || "");
  if (!match) {
    return null;
  }
  return {
    mimeType: match[1],
    base64Data: match[2],
  };
}

async function uploadToCloudinary({
  dataUri,
  fileName,
  folder,
}) {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error("Cloudinary is not configured (set CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET)");
  }

  const form = new FormData();
  form.append("file", dataUri);
  form.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  if (folder) {
    form.append("folder", folder);
  }
  if (fileName) {
    form.append("public_id", fileName.replace(/\.[^/.]+$/, ""));
  }

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUDINARY_CLOUD_NAME)}/auto/upload`,
    {
      method: "POST",
      body: form,
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Cloudinary upload failed (${response.status}): ${errorText}`);
  }

  return response.json();
}

// --- Middleware: Auth ---
async function authenticateClient(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid authorization header" });
  }

  const token = authHeader.substring(7);
  
  try {
    // Verify Netlify Identity JWT
    const decoded = jwt.verify(token, NETLIFY_JWT_SECRET);
    req.user = decoded;
    
    const email = decoded.email;
    if (!email) {
      return res.status(403).json({ error: "No email found in token" });
    }
    
    // Look up client_id from Airtable Portal Users table
    const userLookup = await callMCP("get-client-id-by-email", { email });
    
    if (!userLookup.success) {
      return res.status(403).json({ 
        error: "User not authorized for portal access",
        details: userLookup.error,
        hint: userLookup.hint,
      });
    }
    
    req.clientId = userLookup.data.client_id;
    req.portalUser = userLookup.data;
    
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token", details: err.message });
  }
}

// --- MCP Proxy ---
async function callMCP(automation, params = {}) {
  if (MCP_API_KEYS.length === 0) {
    throw new Error("MCP_API_KEY not configured");
  }

  const response = await fetch(`${MCP_SERVER_URL}/run`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": MCP_API_KEYS[0],
    },
    body: JSON.stringify({ automation, params }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`MCP error: ${response.status} ${text}`);
  }

  const result = await response.json();
  if (!result.ok) {
    throw new Error(result.error || "MCP automation failed");
  }

  return result.result || result;
}

// --- Health Check ---
app.get("/health", (req, res) => {
  res.json({
    ok: true,
    service: "brandedflow-client-portal-api",
    version: "0.1.0",
    mcp: MCP_SERVER_URL,
    auth: NETLIFY_JWT_SECRET ? "configured" : "missing",
  });
});

// --- Client Data ---

// GET /client - Get current client profile
app.get("/client", authenticateClient, async (req, res) => {
  try {
    const client = await callMCP("get-client", { client_id: req.clientId });
    res.json({ ok: true, client });
  } catch (err) {
    console.error("GET /client error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// GET /client/projects - Get client projects
app.get("/client/projects", authenticateClient, async (req, res) => {
  try {
    // Call MCP to get projects for this client
    const projects = await callMCP("list-client-projects", { client_id: req.clientId });
    res.json({ ok: true, projects });
  } catch (err) {
    console.error("GET /client/projects error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// GET /client/deliverables - Get client deliverables
app.get("/client/deliverables", authenticateClient, async (req, res) => {
  try {
    const deliverables = await callMCP("list-client-deliverables", { client_id: req.clientId });
    res.json({ ok: true, deliverables });
  } catch (err) {
    console.error("GET /client/deliverables error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// GET /client/communications - Get client communications history
app.get("/client/communications", authenticateClient, async (req, res) => {
  try {
    const communications = await callMCP("list-client-communications", { client_id: req.clientId });
    res.json({ ok: true, communications });
  } catch (err) {
    console.error("GET /client/communications error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// --- Content Generation ---

// POST /generate - Generate content (calls invoke-llm MCP)
app.post("/generate", authenticateClient, async (req, res) => {
  try {
    const { prompt, topic, ...rest } = req.body;
    
    if (!prompt && !topic) {
      return res.status(400).json({ ok: false, error: "Missing prompt or topic" });
    }

    const result = await callMCP("invoke-llm", {
      prompt: prompt || topic,
      client_id: req.clientId,
      ...rest,
    });

    res.json({ ok: true, data: result.data || result });
  } catch (err) {
    console.error("POST /generate error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// --- File Upload ---

// POST /upload - Upload file to Cloudinary
app.post("/upload", authenticateClient, async (req, res) => {
  try {
    const { file_data, file_name, folder } = req.body || {};
    const parsed = parseDataUri(file_data);

    if (!parsed) {
      return res.status(400).json({
        ok: false,
        error: "Missing or invalid file_data. Expected a data URI (data:<mime>;base64,<payload>).",
      });
    }

    const uploadResult = await uploadToCloudinary({
      dataUri: file_data,
      fileName: file_name || "upload",
      folder: folder || `clients/${req.clientId}`,
    });

    res.json({
      ok: true,
      file: {
        url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
        format: uploadResult.format,
        bytes: uploadResult.bytes,
        mime_type: parsed.mimeType,
      },
    });
  } catch (err) {
    console.error("POST /upload error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`✓ branded+flow Client Portal API`);
  console.log(`  Port: ${PORT}`);
  console.log(`  MCP: ${MCP_SERVER_URL}`);
  console.log(`  Auth: ${NETLIFY_JWT_SECRET ? "✓" : "✗ (set NETLIFY_JWT_SECRET)"}`);
  console.log(
    `  Cloudinary: ${
      CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET
        ? "✓"
        : "✗ (set CLOUDINARY_CLOUD_NAME + CLOUDINARY_UPLOAD_PRESET)"
    }`
  );
});
