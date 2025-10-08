import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';

import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';

const app = express();
const upload = multer();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

//Set your default Gemini Model Here
const GeminiModel = "gemini-2.5-flash";

app.use(express.json());

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});


function extractText(resp)
{
    try{
        const text = 
            resp?.response?.candidates[0]?.content?.parts[0]?.text ??
            resp?.candidates[0]?.content?.parts[0]?.text ??
            resp?.response?.candidates?.[0]?.content?.text;

        return text ?? JSON.stringify(resp,null,2);
    }
    catch(error){
        console.error('Error extracting text:', error);
        return JSON.stringify(resp,null,2);
    }
}

app.post('/generate-text',async(req,res)=>{

    try{
        const {prompt} = req.body;
        const response = await ai.models.generateContent({
            model:GeminiModel,
            contents: prompt
        });
        res.json({ result: extractText(response)});
    }

    catch(error){
        res.status(500).json({ error:error.message});
    }
})

app.post('/generate-from-image',upload.single('image'),async(req,res)=>{
    try{
        const {prompt} = req.body;
        const imageBase64 = req.file.buffer.toString('base64');
        const response = await ai.models.generateContent({
            model:GeminiModel,
            contents: [
                {text : prompt},
                {inlineData : {mimeType: req.file.mimetype, data: imageBase64}}
            ]
        });
        res.json({ result: extractText(response)});
    }
    catch(error){
        res.status(500).json({ error:error.message});
    }
})

app.post('/generate-from-document',upload.single('document'),async(req,res)=>{
    try{
        const {prompt} = req.body;
        const documentBase64 = req.file.buffer.toString('base64');
        const response = await ai.models.generateContent({
            model:GeminiModel,
            contents: [
                {text : prompt || "Generate a summary of the document"},
                {inlineData : {mimeType: req.file.mimetype, data: documentBase64}}
            ]
        });
        res.json({ result: extractText(response)});
    }
    catch(error){
        res.status(500).json({ error:error.message});
    }
})

app.post('/generate-from-audio',upload.single('audio'),async(req,res)=>{
    try{
        const {prompt} = req.body;
        const audioBase64 = req.file.buffer.toString('base64');
        const response = await ai.models.generateContent({
            model:GeminiModel,
            contents: [
                {text : prompt || "Generate a summary of the audio"},
                {inlineData : {mimeType: req.file.mimetype, data: audioBase64}}
            ]
        });
        res.json({ result: extractText(response)});
    }
    catch(error){
        res.status(500).json({ error:error.message});
    }
})
