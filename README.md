# AI-Powered Full-Stack App Generator

Instantly convert any existing website's frontend into a fully functional, AI-generated backend with a single click. This tool scrapes a target URL, analyzes its structure, and builds a complete Node.js, Express, and MongoDB backend, packaged and ready for deployment.

![Project Demo GIF](https://example.com/your-demo.gif) 
<img width="1363" height="635" alt="image" src="https://github.com/user-attachments/assets/682d64c6-06bd-4e71-a094-27fa4f2c68e9" />

---

## ✨ Core Features

*   **One-Click Conversion:** Turn any static or dynamic website into a full-stack application.
*   **Deep Asset Scraping:** Downloads all necessary HTML, CSS, JS, and images to create a perfect mirror of the frontend.
*   **Multi-Provider AI Integration:** Flexibly switch between top AI models like GPT-4o, Claude 3.5 Sonnet, Llama 3.3, and Gemini 2.5 Pro.
*   **Intelligent Code Generation:** The AI analyzes the scraped HTML to understand forms, buttons, and data structures, then generates a modular backend (models, controllers, routes).
*   **Automated Packaging:** Delivers a clean `.zip` file containing the original frontend and the newly generated backend, ready to run.
*   **Robust & Scalable:** Built with modern `async/await`, error handling, rate-limit avoidance, and automatic cleanup of temporary files.

## ⚙️ How It Works

The application follows a sophisticated pipeline to ensure high-quality output:

1.  **Input:** The user provides a target URL, selects an AI provider, and enters their API key via the web interface.
2.  **Scrape:** The server uses `website-scraper` to create a complete, local mirror of the website's frontend assets in a temporary directory.
3.  **Analyze:** The core HTML is cleaned and minified using `cheerio` to isolate its structural essence. To handle large websites, the HTML is split into smaller chunks that fit within the AI's context window.
4.  **Blueprint:** Each chunk is sent to the selected AI, which acts as a "software architect" to build a high-level "architecture blueprint" identifying necessary database models and API endpoints.
5.  **Generate:** The master blueprint is sent to the AI with a final, detailed prompt to generate a complete, modular Express.js backend, including a `package.json` and all necessary files.
6.  **Package & Deliver:** The generated backend code and the scraped frontend assets (placed in a `public` folder) are zipped together using `archiver` and sent directly to the user's browser for download.
7.  **Cleanup:** The server automatically deletes the temporary scraped files to conserve disk space.

## 🛠️ Tech Stack

*   **Backend:** Node.js, Express.js
*   **Scraping & Parsing:** `website-scraper`, `cheerio`
*   **AI Integration:** Native `fetch` for OpenAI, Groq, Mistral, Anthropic (Claude), and Google (Gemini) APIs.
*   **File Handling:** `fs-extra`, `archiver`
*   **Frontend:** React, Vite, Tailwind CSS

## 🚀 Getting Started

Follow these instructions to get the project running on your local machine.

### Prerequisites

*   Node.js (v18.x or later recommended)
*   npm

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/web-scraper-app.git
cd web-scraper-app
```

### 2. Install Dependencies

You'll need to install dependencies for both the server and the client.

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Configure Environment Variables

The server requires API keys to communicate with the AI providers.

1.  Navigate to the `server` directory.
2.  Create a new file named `.env`.
3.  Add your API keys to the `.env` file. You only need to add the keys for the services you intend to use.

```env
# Example .env file in /server

OPENAI_API_KEY="sk-..."
GROQ_API_KEY="gsk_..."
MISTRAL_API_KEY="..."
CLAUDE_API_KEY="sk-ant-..."
GEMINI_API_KEY="..."
# The GROK API key is for x.ai, not to be confused with Groq
GROK_API_KEY="..." 
```

### 4. Run the Application

Open two separate terminal windows.

In the first terminal, run the backend server:
```bash
cd server
npm run dev
# Server will start on http://localhost:5000
```

In the second terminal, run the frontend development server:
```bash
cd client
npm run dev
# Frontend will be available at http://localhost:5173 (or a similar port)
```

## Usage

1.  Open your web browser and navigate to the frontend URL (e.g., `http://localhost:5173`).
2.  Enter the URL of the website you want to convert.
3.  Select your desired AI provider from the dropdown menu.
4.  Enter the corresponding API key in the input field.
5.  Click the "Generate" button and wait for the process to complete.
6.  Your browser will automatically download a `.zip` file containing the full-stack application.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

## 📄 License

This project is licensed under the MIT License. See the LICENSE file for details.

---

*This project was built to explore the powerful intersection of web scraping and generative AI.*
