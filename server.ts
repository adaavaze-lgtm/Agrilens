import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Resolve CWD paths safely
const DATA_DIR = path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(process.cwd(), "data", "uploads");
const SCANS_FILE = path.join(DATA_DIR, "scans.json");

// Create required directories on startup
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(SCANS_FILE)) {
  fs.writeFileSync(SCANS_FILE, JSON.stringify([], null, 2));
}

// Increase payload limit for base64 images
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Serve uploaded plant images statically
app.use("/uploads", express.static(UPLOADS_DIR));

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Interface for scans
interface Scan {
  id: string;
  timestamp: string;
  imageUrl: string;
  plantType: string;
  status: "Healthy" | "Diseased";
  diseaseName: string | null;
  symptoms: string[];
  confidence: "High" | "Medium" | "Low";
  organicRemedy: string;
  chemicalRemedy: string;
  prevention: string;
  rawMarkdown: string;
}

// -------------------------------------------------------------
// API ENDPOINTS
// -------------------------------------------------------------

// Retrieve scan history
app.get("/api/scans", async (req, res) => {
  try {
    const data = await fs.promises.readFile(SCANS_FILE, "utf-8");
    const scans = JSON.parse(data);
    res.json(scans);
  } catch (error: any) {
    console.error("Failed to read scans history:", error);
    res.status(500).json({ error: "Failed to read scans history." });
  }
});

// Delete a single scan
app.delete("/api/scans/:id", async (req, res) => {
  try {
    const data = await fs.promises.readFile(SCANS_FILE, "utf-8");
    const scans: Scan[] = JSON.parse(data);
    const updatedScans = scans.filter((s) => s.id !== req.params.id);
    await fs.promises.writeFile(SCANS_FILE, JSON.stringify(updatedScans, null, 2));
    res.json({ success: true });
  } catch (error: any) {
    console.error("Failed to delete scan:", error);
    res.status(500).json({ error: "Failed to delete scan." });
  }
});

// Clear all scan history
app.delete("/api/scans", async (req, res) => {
  try {
    await fs.promises.writeFile(SCANS_FILE, JSON.stringify([], null, 2));
    res.json({ success: true });
  } catch (error: any) {
    console.error("Failed to clear scan history:", error);
    res.status(500).json({ error: "Failed to clear scan history." });
  }
});

// Submit a new scan for analysis
app.post("/api/scans", async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "No image data provided" });
    }

    // Parse base64 image data
    const match = image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: "Invalid image format. Expected base64 Data URL." });
    }

    const mimeType = match[1];
    const base64Data = match[2];
    const extension = mimeType.split("/")[1] || "jpg";
    const filename = `scan_${Date.now()}.${extension}`;
    const filepath = path.join(UPLOADS_DIR, filename);

    // Save the image file locally
    await fs.promises.writeFile(filepath, Buffer.from(base64Data, "base64"));
    const imageUrl = `/uploads/${filename}`;

    // Initialize Gemini
    const ai = getGeminiClient();

    // Prepare prompt according to plant pathologist rules
    const promptText = `
You are AgriLens AI, an expert plant pathologist. Analyze this plant photo.
First, determine if the image actually contains a plant leaf, stem, or plant part.
If it is NOT a plant, set isPlant to false, and populate the unrecognizedMessage with a polite message.

If it IS a plant:
1. Identify the plant species and state its common name.
2. Formulate a health assessment (Healthy or Diseased).
3. If it is Diseased:
   - Identify the suspected disease name.
   - List 2-3 key visible symptoms observed (such as chlorosis, mildew, spots, wilting).
   - Estimate your confidence level (High, Medium, or Low).
4. Provide actionable remedies: 2-3 organic remedies, 1 chemical/standard remedy, and 1 preventative tip.

In all cases (if a plant is detected), you MUST generate the rawMarkdown text EXACTLY conforming to this layout:
### 🌿 Plant Identification
* **Plant Type:** [Common Name]
* **Status:** [Healthy / Diseased]

### 🔍 Diagnosis
* **Suspected Disease:** [Disease Name or None if healthy]
* **Key Symptoms Observed:** [Key Symptoms, e.g. spotty chlorosis, necrotic margins]
* **Confidence Level:** [High/Medium/Low]

### 🛠️ Recommended Action Plan
* **Organic Remedy:** [Tip]
* **Chemical/Standard Remedy:** [Tip]
* **Prevention:** [Tip]

Make sure your tone is highly supportive, professional, and easily understandable for farmers or hobbyist gardeners.
If the image quality is too low to make a solid diagnosis, set isLowQuality to true, but still output your best guess and explicitly state in rawMarkdown and remedies that the user should provide a closer, clearer photo under better lighting.
`;

    const imagePart = {
      inlineData: {
        mimeType,
        data: base64Data,
      },
    };

    const textPart = {
      text: promptText,
    };

    // Call Gemini with schema configuration
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isPlant: {
              type: Type.BOOLEAN,
              description: "Whether the image contains a plant or plant parts.",
            },
            isLowQuality: {
              type: Type.BOOLEAN,
              description: "Whether the image is too blurry, dark, or low quality to make a definitive diagnosis.",
            },
            plantType: {
              type: Type.STRING,
              description: "Common name of the plant species, or 'Unknown' if not a plant.",
            },
            status: {
              type: Type.STRING,
              description: "Either 'Healthy' or 'Diseased'.",
            },
            diseaseName: {
              type: Type.STRING,
              description: "Suspected disease name, or null/empty if healthy.",
            },
            symptoms: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 2-3 key visible symptoms observed.",
            },
            confidence: {
              type: Type.STRING,
              description: "Confidence level of diagnosis: High, Medium, or Low.",
            },
            organicRemedy: {
              type: Type.STRING,
              description: "An immediate organic or natural treatment remedy.",
            },
            chemicalRemedy: {
              type: Type.STRING,
              description: "A chemical or standard commercial treatment remedy.",
            },
            prevention: {
              type: Type.STRING,
              description: "A preventative care or cultivation tip.",
            },
            rawMarkdown: {
              type: Type.STRING,
              description: "Verbatim markdown formatted EXACTLY as requested in instructions.",
            },
            unrecognizedMessage: {
              type: Type.STRING,
              description: "A polite message if the image is NOT a plant, asking to upload a clear photo of a plant leaf or stem.",
            },
          },
          required: [
            "isPlant",
            "isLowQuality",
            "plantType",
            "status",
            "diseaseName",
            "symptoms",
            "confidence",
            "organicRemedy",
            "chemicalRemedy",
            "prevention",
            "rawMarkdown",
          ],
        },
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response from Gemini API");
    }

    const result = JSON.parse(responseText.trim());

    if (!result.isPlant) {
      // Clean up the saved file since it's not a plant
      try {
        await fs.promises.unlink(filepath);
      } catch (e) {
        // ignore
      }
      return res.json({
        isPlant: false,
        message: result.unrecognizedMessage || "This image does not appear to contain a plant. Please upload a clear photo of a plant leaf, stem, or branch.",
      });
    }

    const newScan: Scan = {
      id: `scan_${Date.now()}`,
      timestamp: new Date().toISOString(),
      imageUrl,
      plantType: result.plantType,
      status: result.status === "Healthy" ? "Healthy" : "Diseased",
      diseaseName: result.diseaseName || null,
      symptoms: result.symptoms || [],
      confidence: result.confidence || "Medium",
      organicRemedy: result.organicRemedy || "",
      chemicalRemedy: result.chemicalRemedy || "",
      prevention: result.prevention || "",
      rawMarkdown: result.rawMarkdown || "",
    };

    // Save scan to history database (JSON file)
    const fileContent = await fs.promises.readFile(SCANS_FILE, "utf-8");
    const scans: Scan[] = JSON.parse(fileContent);
    scans.unshift(newScan); // Add to beginning
    await fs.promises.writeFile(SCANS_FILE, JSON.stringify(scans, null, 2));

    res.json({
      isPlant: true,
      scan: newScan,
      isLowQuality: result.isLowQuality,
    });
  } catch (error: any) {
    console.error("Pathology analysis failed:", error);
    res.status(500).json({ error: error.message || "Failed to analyze plant image." });
  }
});

// Interactive follow-up expert chat
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, currentScan } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid chat history provided" });
    }

    const ai = getGeminiClient();

    let contextPrompt = "You are AgriLens AI, an expert plant pathologist and agricultural advisor. Answer the user's questions about gardening, crop disease, and preventative plant care in a supportive, professional, and practical tone.";
    
    if (currentScan) {
      contextPrompt += `\n\nCurrently, you are discussing a scanned plant of type "${currentScan.plantType}". This plant's diagnosis is "${currentScan.status === "Healthy" ? "Healthy" : currentScan.diseaseName}". Key symptoms: ${currentScan.symptoms.join(", ")}. Organic remedy: ${currentScan.organicRemedy}. Chemical remedy: ${currentScan.chemicalRemedy}. Prevention: ${currentScan.prevention}. Use this specific scan context to answer the user's questions directly.`;
    }

    // Format messages for Gemini Chat API
    // We can use a direct generateContent with a chat log, or the chats API.
    // Let's build a clean combined prompt or use chats API
    const formattedHistory = messages.map((m: any) => {
      return `${m.role === "user" ? "User" : "AgriLens AI"}: ${m.content}`;
    }).join("\n");

    const chatPrompt = `${contextPrompt}\n\nChat History:\n${formattedHistory}\n\nAgriLens AI:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatPrompt,
    });

    const reply = response.text || "I apologize, I wasn't able to process that question. Could you try rephrasing it?";
    res.json({ reply });
  } catch (error: any) {
    console.error("Chat failure:", error);
    res.status(500).json({ error: error.message || "Failed to consult AgriLens AI." });
  }
});

// -------------------------------------------------------------
// VITE DEV SERVER & STATIC ASSETS HANDLERS
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite HMR middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
