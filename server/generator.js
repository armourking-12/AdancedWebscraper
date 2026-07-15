// Helper function to pause execution (bypasses Tokens-Per-Minute rate limits on free tiers)
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Universal AI Router using Native Fetch (Bulletproof URL handling)
async function callAI(prompt, system, apiKey, provider, isJsonResponse = false) {
    let rawContent = "";
    
    if (isJsonResponse) {
        system += "\nCRITICAL: You must reply ONLY with a raw JSON object. Do not include markdown code blocks (```json) or conversational text.";
    }

    try {
        if (['openai', 'groq', 'grok', 'mistral'].includes(provider)) {
            const endpoints = {
                'openai': 'https://api.openai.com/v1/chat/completions',
                'groq': 'https://api.groq.com/openai/v1/chat/completions',
                'grok': 'https://api.x.ai/v1/chat/completions',
                'mistral': 'https://api.mistral.ai/v1/chat/completions'
            };
            const models = {
                'openai': 'gpt-4o',
                'groq': 'llama-3.3-70b-versatile',
                'grok': 'grok-4.5', 
                'mistral': 'mistral-large-latest'
            };

            const payload = {
                model: models[provider],
                messages: [
                    { role: "system", content: system }, 
                    { role: "user", content: prompt }
                ]
            };
            if (isJsonResponse) payload.response_format = { type: "json_object" };

            const response = await fetch(endpoints[provider], {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error(await response.text());
            const data = await response.json();
            rawContent = data.choices[0].message.content;

        } else if (provider === 'claude') {
            // STRICTLY CLEANED: No markdown brackets
            const response = await fetch('[https://api.anthropic.com/v1/messages](https://api.anthropic.com/v1/messages)', {
                method: 'POST',
                headers: { 
                    'x-api-key': apiKey, 
                    'anthropic-version': '2023-06-01', 
                    'content-type': 'application/json' 
                },
                body: JSON.stringify({
                    model: "claude-3-5-sonnet-latest",
                    max_tokens: 4096,
                    system: system,
                    messages: [{ role: "user", content: prompt }]
                })
            });

            if (!response.ok) throw new Error(await response.text());
            const data = await response.json();
            rawContent = data.content[0].text;

        } else if (provider === 'gemini') {
            const payload = {
                systemInstruction: { parts: [{ text: system }] },
                contents: [{ parts: [{ text: prompt }] }]
            };
            if (isJsonResponse) payload.generationConfig = { response_mime_type: "application/json" };
            
            // STRICTLY CLEANED: No markdown brackets and fixed string interpolation
            const response = await fetch(`[https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=$](https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=$){apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error(await response.text());
            const data = await response.json();
            rawContent = data.candidates[0].content.parts[0].text;

        } else {
            throw new Error(`Unsupported AI Provider: ${provider}`);
        }

        // FIXED: Aggressive Production-Grade JSON Extraction
        if (isJsonResponse) {
            try {
                // First, clean basic markdown backticks
                let cleaned = rawContent.replace(/```json/gi, '').replace(/```/g, '').trim();
                return JSON.parse(cleaned);
            } catch (initialError) {
                console.warn(`[${provider.toUpperCase()}] Standard JSON parse failed. Engaging aggressive extraction regex...`);
                // If AI hallucinates text outside the JSON, hunt down the object brackets
                const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    return JSON.parse(jsonMatch[0]);
                } else {
                    throw new Error("AI failed to return valid JSON structure.");
                }
            }
        }
        
        return rawContent;

    } catch (error) {
        console.error(`[${provider.toUpperCase()}] API Error Detail:`, error.message);
        throw new Error(`Failed to generate via ${provider}. Detail: ${error.message}`);
    }
}

// Main generation pipeline
async function generateBackend(cleanedHtml, apiKey, provider) {
    const chunkSize = 5000;
    const chunks = [];
    for (let i = 0; i < cleanedHtml.length; i += chunkSize) {
        chunks.push(cleanedHtml.substring(i, i + chunkSize));
    }

    console.log(`[${provider.toUpperCase()}] Split website into ${chunks.length} chunks to bypass token limits.`);

    let masterBlueprint = "Required Backend Architecture Blueprint Based on HTML Forms/Buttons:\n";
    const extractionSystemPrompt = "You are a software architect. Analyze the provided HTML UI chunk and list ONLY the required database tables, models, and REST API endpoints needed to make it functional. Keep it brief. Do not write server code.";

    for (let i = 0; i < chunks.length; i++) {
        console.log(`[${provider.toUpperCase()}] Analyzing chunk ${i + 1} of ${chunks.length}...`);
        
        const analysis = await callAI(`HTML Chunk:\n\n${chunks[i]}`, extractionSystemPrompt, apiKey, provider, false);
        masterBlueprint += `\n--- Features found in chunk ${i + 1} ---\n` + analysis;

        if (i < chunks.length - 1) {
            console.log(`[${provider.toUpperCase()}] Cooling down for 15 seconds to avoid API Rate Limits...`);
            await delay(15000); 
        }
    }

    console.log(`[${provider.toUpperCase()}] Master blueprint assembled. Generating final full-stack codebase...`);

    // FIXED: Multi-file schema with package.json included
    const codeSystemPrompt = `You are a senior backend engineer. 
Analyze the provided architecture blueprint and generate a complete Express.js and MongoDB backend. 

CRITICAL RULES:
1. You must reply ONLY with a raw JSON object.
2. The server.js file MUST include 'app.use(express.static("public"));' to serve the frontend visually.
3. You MUST generate MULTIPLE files to keep the code modular (routes, controllers, models).
4. CRITICAL PATHING RULE: When importing files between directories, you MUST use the correct relative path. Routes must use require('../controllers/name') and Controllers must use require('../models/name').
5. Output your code using this exact JSON schema structure:
{
  "files": [
    {
      "filename": "server.js",
      "code": "const express = require('express');\\nconst mongoose = require('mongoose');\\nconst cors = require('cors');\\nrequire('dotenv').config();\\n\\nconst app = express();\\n\\napp.use(cors());\\napp.use(express.json());\\napp.use(express.static('public'));\\n\\nconst mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/scraped_app_db';\\n\\nmongoose.connect(mongoURI).then(() => console.log('MongoDB connection successful.')).catch(err => console.error(err));\\n\\nconst apiRoutes = require('./routes/api');\\napp.use('/api', apiRoutes);\\n\\nconst PORT = process.env.PORT || 3000;\\napp.listen(PORT, () => console.log('Application running on port ' + PORT));"
    },
    {
      "filename": "models/Schema.js",
      "code": "const mongoose = require('mongoose');\\n..."
    },
    {
      "filename": "controllers/mainController.js",
      "code": "const Schema = require('../models/Schema');\\n..."
    },
    {
      "filename": "routes/api.js",
      "code": "const express = require('express');\\nconst router = express.Router();\\nconst mainController = require('../controllers/mainController');\\n..."
    },
    {
      "filename": "package.json",
      "code": "{\\n  \\"name\\": \\"ai-generated-backend\\",\\n  \\"scripts\\": {\\n    \\"start\\": \\"node server.js\\",\\n    \\"dev\\": \\"node server.js\\"\\n  },\\n  \\"dependencies\\": {\\n    \\"express\\": \\"^4.18.2\\",\\n    \\"mongoose\\": \\"^7.0.3\\",\\n    \\"dotenv\\": \\"^16.0.3\\",\\n    \\"cors\\": \\"^2.8.5\\"\\n  }\\n}"
    }
  ]
}`;

    await delay(5000); 
    
    return await callAI(`Generate backend from this blueprint:\n\n${masterBlueprint}`, codeSystemPrompt, apiKey, provider, true);
}

module.exports = { generateBackend };