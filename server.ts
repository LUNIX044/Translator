import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Load environment variables
dotenv.config();

let aiClient: GoogleGenAI | null = null;

// Lazy initialization of the Gemini SDK client
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is not configured in the Secrets manager.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use JSON parsing middleware
  app.use(express.json());

  // API Route: Translate input text to a list of target languages
  app.post("/api/translate", async (req, res) => {
    try {
      const { text, sourceLang, targetLangs } = req.body;

      if (!text || !sourceLang || !targetLangs || !Array.isArray(targetLangs) || targetLangs.length === 0) {
        return res.status(400).json({ error: "Missing required request body: text, sourceLang, or targetLangs list." });
      }

      // Lazily obtain client to prevent crashing on boot if key is not yet set
      const ai = getGeminiClient();

      const promptMessage = `Translate the following text from its native language "${sourceLang}" simultaneously into the following list of target languages: [${targetLangs.join(", ")}].
      Input text to translate: "${text}"
      
      For each target language, provide:
      1. 'lang': The name of the target language.
      2. 'text': The accurate, natural, and neatly Translated text.
      3. 'pronunciation': A phonetic or romanized pronunciation guide for speakers of the native language (e.g., e.g. "An-nyeong-ha-se-yo" or "Konnichiwa" if foreign text is Korean or Japanese, etc.).`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptMessage,
        config: {
          systemInstruction: "You are a professional polyglot and high-fidelity translator. You specialize in translating words, phrases, and entire sentences accurately, naturally, and contextually. Always return response in structured JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    lang: { type: Type.STRING, description: "The name of the target language" },
                    text: { type: Type.STRING, description: "The translated text" },
                    pronunciation: { type: Type.STRING, description: "A phonetic or romanized guide for the user." }
                  },
                  required: ["lang", "text", "pronunciation"]
                }
              }
            },
            required: ["translations"]
          }
        }
      });

      let rawText = response.text ? response.text.trim() : "{}";
      
      // Clean up markdown block wraps if they were accidentally appended
      if (rawText.startsWith("```")) {
        rawText = rawText.replace(/^```(?:json)?/, "").replace(/```$/, "").trim();
      }
      
      let parsedData;
      try {
        parsedData = JSON.parse(rawText || "{}");
      } catch (jsonErr) {
        console.error("Gemini output was not valid JSON:", rawText);
        throw new Error("AI가 생성한 번역 결과가 유효한 JSON 형식이 아닙니다.");
      }
      
      return res.json(parsedData);
    } catch (err: any) {
      console.error("Translation API Error:", err);
      return res.status(500).json({
        error: err.message || "An unexpected translation error occurred.",
        isConfigError: err.message?.includes("GEMINI_API_KEY")
      });
    }
  });

  // Serve static assets/Vite frontend
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
