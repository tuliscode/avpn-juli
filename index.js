import { GoogleGenAI } from "@google/genai";
import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import cors from 'cors';

const app = express();
const upload = multer();
const port = 3000;

// Inisialisasi API Key & Model terbaru yang aktif
const apiKey = process.env.GEMINI_API_KEY;
const model = 'gemini-3.6-flash';

const ai = new GoogleGenAI({
  apiKey,
});

// Middleware
app.use(cors());
app.use(express.json());

// Menyajikan file statis dari folder 'public' (HTML, CSS, JS frontend)
app.use(express.static('public'));

// 1. Endpoint Teks Saja
app.post('/generate-text', async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ message: 'Prompt tidak boleh kosong' });
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    res.status(200).json({
      result: response.text,
    });
  } catch (error) {
    console.error('Error pada /generate-text:', error);
    res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
});

// 2. Endpoint Upload File (Gambar/Dokumen) + Teks
app.post('/generate-from-file', upload.single('file'), async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'File wajib diunggah' });
    }

    const base64File = req.file.buffer.toString('base64');

    const response = await ai.models.generateContent({
      model,
      contents: [
        { text: prompt || '', type: 'text' },
        { inlineData: { data: base64File, mimeType: req.file.mimetype } },
      ],
    });

    res.status(200).json({
      result: response.text,
    });
  } catch (error) {
    console.error('Error pada /generate-from-file:', error);
    res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
});

// 3. Endpoint Chat (Mengingat Riwayat Percakapan)
app.post('/api/chat', async (req, res) => {
  try {
    const { conversation } = req.body;

    if (!Array.isArray(conversation)) {
      return res.status(400).json({ message: 'Conversation must be an array' });
    }

    // Format percakapan agar sesuai dengan format Gemini SDK
    // Ubah role 'bot' dari frontend menjadi 'model'
    const contents = conversation.map(({ role, text }) => ({
      role: role === 'bot' ? 'model' : role,
      parts: [{ text }],
    }));

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: "Jawab hanya menggunakan bahasa Indonesia.",
        temperature: 0.2,
      },
    });

    res.status(200).json({
      result: response.text,
    });
  } catch (error) {
    console.error('Error pada /api/chat:', error);
    res.status(500).json({ message: 'Something went wrong', error: error.message });
  }
});

// Jalankan Server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});