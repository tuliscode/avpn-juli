import { GoogleGenAI } from "@google/genai";
import 'dotenv/config';
import express from 'express';
import multer from 'multer';

const app = express();
const upload = multer();
const port = 3000;

const apiKey = process.env.GEMINI_API_KEY;
const model = 'gemini-3.5-flash-lite'
// console.log(apiKey);

const ai = new GoogleGenAI({
    apiKey,
});

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hello kamu!')
})

app.post('/generate-text', async (req, res) => {
  try{
    const {promt} = req.body;

    const response = await ai.models.generateContent({
      model,
      contents : promt,
    });

    res.status(200).json({
      result:response.text,
    });
  }catch(error){
    console.log(error);
    res.status(500).json({
      message: 'Something went wrong',
    });
  }
});

app.post('/generate-from-file', upload.single('file'), async(req, res) => {
    try {
      const {promt} = req.body;
      const base64File = req.file.buffer.toString('base64');

      const response = await ai.models.generateContent({
        model,
        contents: [
          {text: promt, type: 'text'},
          {inlineData: {data:base64File, mimeType: req.file.mimetype},},
        ],
      });

      res.status(200).json({
      result:response.text,
    });

    } catch (error) {
       console.log(error);
       res.status(500).json({
      message: 'Something went wrong',
    });
    }
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})