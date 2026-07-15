const express = require('express');
const cors = require('cors');
const archiver = require('archiver');
const fs = require('fs-extra'); // <-- NEW: For handling the downloaded folders
const path = require('path');   // <-- NEW: For resolving folder paths
const { scrapeWebsite } = require('./scraper'); 
const { generateBackend } = require('./generator');

const app = express();

// Increased limit to handle larger AI JSON payloads safely
app.use(express.json({ limit: '50mb' }));

// Update the origin URL when you host your React frontend publicly
app.use(cors({
    origin: '*' 
}));

app.post('/api/generate', async (req, res) => {
    const { url, apiKey, provider } = req.body;

    if (!url || !apiKey || !provider) {
        return res.status(400).json({ error: "Missing url, provider, or apiKey." });
    }

    try {
        console.log(`[${provider.toUpperCase()}] Step 1: Initiating deep asset mirror for: ${url}`);
        
        // <-- UPDATED: We now receive the folder path where the real assets were downloaded
        const { frontendFolderPath, cleanedHtml } = await scrapeWebsite(url);

        console.log(`[${provider.toUpperCase()}] Step 2: Processing full-stack system layout...`);
        
        const generatedData = await generateBackend(cleanedHtml, apiKey, provider);

        console.log(`[${provider.toUpperCase()}] Step 3: Compiling Full-Stack zip container...`);
        
        res.setHeader('Content-Type', 'application/zip');
        res.setHeader('Content-Disposition', `attachment; filename="${provider}-fullstack.zip"`);

        const archive = archiver('zip', { zlib: { level: 9 } });
        archive.on('error', (err) => { throw err; });
        archive.pipe(res);

        // Add the AI-generated Backend Files safely
        if (generatedData && generatedData.files) {
            generatedData.files.forEach(file => {
                archive.append(file.code, { name: file.filename });
            });
        }

        // <-- UPDATED: Zip the ENTIRE mirrored frontend folder (HTML, CSS, JS, Images) into the 'public' directory!
        archive.directory(frontendFolderPath, 'public');

        await archive.finalize();
        console.log(`Success: Full-Stack Zip transfer complete.`);

        // <-- NEW: Server cleanup. Delete the heavy temporary assets so your server doesn't run out of space!
        const tempParentDir = path.join(frontendFolderPath, '..');
        await fs.remove(tempParentDir);
        console.log(`[CLEANUP] Temporary asset storage cleared.`);

    } catch (error) {
        console.error("Pipeline failure:", error.message);
        if (!res.headersSent) {
            res.status(500).json({ error: error.message || "Processing failed." });
        }
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running smoothly on port ${PORT}`));