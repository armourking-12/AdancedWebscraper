// <-- FIX: Safely unwrap the module to support both new ESM and old CommonJS formats
const scrapeModule = require('website-scraper');
const scrape = scrapeModule.default || scrapeModule; 

const cheerio = require('cheerio');
const fs = require('fs-extra');
const path = require('path');
const crypto = require('crypto');

async function scrapeWebsite(url) {
    try {
        // 1. Create a unique temporary folder for this specific generation task
        const siteId = crypto.randomBytes(8).toString('hex');
        const downloadPath = path.join(__dirname, 'temp', siteId, 'public');

        console.log(`[SCRAPER] Commencing deep mirror download of ${url}...`);

        // 2. The Professional Mirror Strategy
        await scrape({
            urls: [url],
            directory: downloadPath,
            sources: [
                { selector: 'img', attr: 'src' },
                { selector: 'link[rel="stylesheet"]', attr: 'href' },
                { selector: 'script', attr: 'src' }
            ],
            recursive: false, // Set to true if you want multi-page scraping later
            request: {
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            }
        });

        console.log(`[SCRAPER] Website assets downloaded successfully to temporary storage.`);

        // 3. Find the main HTML file that was just downloaded
        const htmlFiles = await fs.readdir(downloadPath);
        const indexFile = htmlFiles.find(f => f.endsWith('.html')) || 'index.html';
        const rawHtml = await fs.readFile(path.join(downloadPath, indexFile), 'utf8');

        // 4. Clean a copy of the HTML strictly for the AI's context window
        const ai$ = cheerio.load(rawHtml);
        ai$('script, style, svg, img, iframe, noscript, link, footer, nav, head, meta').remove();
        
        ai$('*').each((i, el) => {
            for (let attr in el.attribs) {
                if (!['id', 'class', 'name', 'type', 'action', 'method'].includes(attr)) {
                    ai$(el).removeAttr(attr);
                }
            }
        });

        const structuralElements = [];
        ai$('form, input, button, select, textarea, h1, h2, h3, table, .card').each((i, el) => {
            structuralElements.push(ai$.html(el));
        });

        let cleanedHtml = structuralElements.join('\n');
        if (cleanedHtml.length > 8000) cleanedHtml = cleanedHtml.substring(0, 8000) + "\n<!-- Truncated -->";

        // Return the path to the perfect downloaded folder AND the cleaned AI string
        return { 
            frontendFolderPath: downloadPath, 
            cleanedHtml 
        };

    } catch (error) {
        throw new Error(`Professional Scraping failed: ${error.message}`);
    }
}

module.exports = { scrapeWebsite };