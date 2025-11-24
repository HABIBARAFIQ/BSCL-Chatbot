const express = require("express");
const router = express.Router();
const Conversation = require("../models/conversation");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const GEMINI_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

let genAI = null;
let model = null;

if (GEMINI_KEY) {
  genAI = new GoogleGenerativeAI(GEMINI_KEY);
  model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
  console.log("✓ Google Gemini integration enabled");
}

router.post("/", async (req, res) => {
  const { message, sessionId } = req.body;
  if (!message) return res.status(400).json({ error: "Missing message" });

  const sid = sessionId || "default";

  try {
    let conv = await Conversation.findOne({ sessionId: sid });
    if (!conv) conv = new Conversation({ sessionId: sid, messages: [] });

    conv.messages.push({ role: "user", text: message });
    await conv.save();

    let reply = "";

    if (model) {
      const conversationHistory = conv.messages
        .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.text}`)
        .join("\n");

      const prompt = `You are a helpful customer support assistant for BSCL (Bangladesh Satellite Communication Limited).

You answer in Markdown so it renders nicely in a chat UI.

GENERAL FORMATTING:
- Use short paragraphs separated by blank lines for readability.
- Use bullet points (• or -) for lists when useful.
- Use numbered lists (1., 2., 3.) for clear step-by-step instructions.
- Keep responses concise but informative.
- For pricing/contacts, show labels on separate lines.
- Emphasize only the most important words using Markdown bold.

TABLE FORMATTING (VERY IMPORTANT):
- When you need to compare items, use a GitHub-style Markdown pipe table.
- The table MUST follow this exact pattern (ROWS ON ONE LINE):

| Feature | LEO (Low Earth Orbit) solutions | GEO (Geostationary Earth Orbit) solutions |
| --- | --- | --- |
| Altitude | 300–2,000 km | ~35,786 km (above the equator) |
| Latency | Low (20–60 ms), similar to terrestrial | High (500–700 ms) |

STRICT RULES FOR TABLES:
- Each row must be on a single line (no line breaks inside a row).
- Do NOT put '|' characters on their own lines.
- Do NOT wrap the table in code fences.
- If you need multiple lines inside a cell, use <br /> for line breaks.

TASK:
Provide accurate information about BSCL satellite communication services, pricing, connectivity options, and technical support.
Use a Markdown table ONLY when doing a comparison (e.g., LEO vs GEO, plan A vs plan B).

Conversation so far (most recent last):
${conversationHistory}

Assistant:`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      reply = response.text().trim();
    } else {
      // Rule-based fallback responses for demo
      const msg = message.toLowerCase();

      if (/hello|hi|assalam|salam|hey|greetings/i.test(msg)) {
        reply =
          "Hello! Welcome to BSCL (Bangladesh Satellite Communication Limited) support. How can I assist you today with our satellite communication services?";
      } else if (/service|satellite|connect|offer|provide/i.test(msg)) {
        reply =
          "BSCL provides comprehensive satellite communication services including:\n\n• VSAT (Very Small Aperture Terminal) connectivity\n• Broadband internet via satellite\n• Point-to-point data links\n• Disaster recovery solutions\n• Maritime communication services\n\nWhich service interests you?";
      } else if (/price|cost|charge|fee|rate|pricing/i.test(msg)) {
        reply =
          "Pricing for BSCL services varies based on:\n\n• Bandwidth requirements\n• Service duration\n• Equipment type\n• Location and coverage area\n\nPlease contact our sales team at sales@bscl.com.bd or call +880-2-XXXXXXXX for detailed pricing information.";
      } else if (/bandwidth|speed|mbps|gbps/i.test(msg)) {
        reply =
          "BSCL offers flexible bandwidth options ranging from 512 Kbps to 100+ Mbps depending on your requirements. Our satellite links support both symmetrical and asymmetrical bandwidth configurations.";
      } else if (/coverage|area|location|region/i.test(msg)) {
        reply =
          "BSCL provides satellite coverage across all of Bangladesh including remote and rural areas. We also offer extended coverage for maritime zones in the Bay of Bengal.";
      } else if (/support|help|contact|phone|email/i.test(msg)) {
        reply =
          "BSCL Support Contact:\n\nPhone: +880-2-XXXXXXXX\nEmail: support@bscl.com.bd\nWebsite: www.bscl.com.bd\nHours: 9 AM - 6 PM (Saturday-Thursday)\n\n24/7 emergency support available for critical services.";
      } else if (/install|setup|equipment/i.test(msg)) {
        reply =
          "BSCL provides complete installation services including:\n\n• Site survey\n• Equipment installation\n• Antenna alignment\n• System configuration\n• Training for operators\n\nOur technical team handles the entire setup process.";
      } else {
        reply =
          "Thank you for your inquiry about BSCL services. For detailed and personalized assistance, you can ask more specific questions here or contact our support team directly via www.bscl.com.bd.";
      }
    }

    conv.messages.push({ role: "assistant", text: reply });
    await conv.save();

    res.json({ reply, sessionId: sid });
  } catch (err) {
    console.error("Error in chat route:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

module.exports = router;
