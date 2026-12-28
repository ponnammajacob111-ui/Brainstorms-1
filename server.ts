import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini API client
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });

// API Routes
app.post('/api/tutor', async (req, res) => {
  try {
    const { message, history, context } = req.body;
    
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in environment secrets.' });
    }

    const systemInstruction = `You are Brainy, an expert virtual AI tutor for Brainstorms Education (brainstorms.co.in). 
You help students with CBSE, ICSE, NCERT, CUET, Olympiads, and competitive exam preparation. 
Be encouraging, clear, pedagogical, and concise. Format mathematical formulas with markdown/LaTeX style when helpful.
Context: ${context || 'General study help'}`;

    const contents = [
      ...(history || []).map((h: any) => ({
        role: h.role,
        parts: [{ text: h.text }]
      })),
      { role: 'user', parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error('Tutor API Error:', error);
    res.status(500).json({ error: error.message || 'Failed to get response from AI tutor.' });
  }
});

app.post('/api/generate-test', async (req, res) => {
  try {
    const { subject, topic, difficulty, numQuestions = 5 } = req.body;
    
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in environment secrets.' });
    }

    const prompt = `Generate a high-quality multiple choice test for ${subject} on topic "${topic}" with ${numQuestions} questions at ${difficulty || 'medium'} difficulty.
Return STRICT JSON format adhering to this exact TypeScript structure:
{
  "title": "String",
  "subject": "String",
  "questions": [
    {
      "id": 1,
      "question": "Question text",
      "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "correctIndex": 0,
      "explanation": "Detailed explanation..."
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.4,
      }
    });

    const data = JSON.parse(response.text || '{}');
    res.json(data);
  } catch (error: any) {
    console.error('Generate Test Error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate test.' });
  }
});

app.post('/api/smart-search', async (req, res) => {
  try {
    const { query, items } = req.body; // items: array of { id, title, description, category }
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
    }

    // Use Gemini embedding or intelligent ranking
    const prompt = `Given the search query "${query}", rank and filter the following educational courses/exams by relevance and semantic match. Return a JSON array of matched item IDs ordered from most relevant to least relevant.
Items: ${JSON.stringify(items)}
Return ONLY a JSON array of IDs: [1, 3, 2]`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      }
    });

    const rankedIds = JSON.parse(response.text || '[]');
    res.json({ rankedIds });
  } catch (error: any) {
    console.error('Smart Search Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/study-plan', async (req, res) => {
  try {
    const { exam, days, currentLevel } = req.body;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
    }

    const prompt = `Create a detailed ${days || 7}-day study roadmap for a student preparing for ${exam || 'CUET/CBSE'} whose current preparation level is ${currentLevel || 'intermediate'}.
Return STRICT JSON format:
{
  "examName": "String",
  "totalDays": 7,
  "roadmap": [
    {
      "day": 1,
      "focusTopic": "String",
      "tasks": ["Task 1", "Task 2"],
      "practiceTestRecommended": "String"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.5,
      }
    });

    const plan = JSON.parse(response.text || '{}');
    res.json(plan);
  } catch (error: any) {
    console.error('Study Plan API Error:', error);
    res.status(500).json({ error: error.message });
  }
});

const DOWNLOAD_FILES: Record<string, string> = {
  'brainstorms-full-site-source.zip': 'brainstorms-full-site-source.zip',
  'brainstorms-pwa-files.zip': 'brainstorms-pwa-files.zip',
  'brainstorms-android-apk-builder.zip': 'brainstorms-android-apk-builder.zip',
  'brainstorms-ios-app-builder.zip': 'brainstorms-ios-app-builder.zip',
  'brainstorms-windows-app-builder.zip': 'brainstorms-windows-app-builder.zip',
  'brainstorms-macos-app-builder.zip': 'brainstorms-macos-app-builder.zip',
};

app.get('/api/download/:filename', (req, res) => {
  const safeName = DOWNLOAD_FILES[req.params.filename];
  if (!safeName) {
    return res.status(404).json({ error: 'Download bundle not found.' });
  }
  const baseDir = process.env.NODE_ENV === 'production'
    ? path.resolve(__dirname, 'dist', 'downloads')
    : path.resolve(__dirname, 'public', 'downloads');
  const filePath = path.join(baseDir, safeName);
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(filePath, (err) => {
    if (err && !res.headersSent) {
      res.status(404).json({ error: 'Bundle file missing on server.' });
    }
  });
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
