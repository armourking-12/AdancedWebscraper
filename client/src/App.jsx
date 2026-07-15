import React, { useState } from 'react';

export default function App() {
  const [url, setUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [provider, setProvider] = useState('openai'); // Default to OpenAI
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!url || !apiKey || !provider) return;

    setLoading(true);
    setError('');
    setStatusText(`Connecting to ${provider.toUpperCase()} engine...`);

    try {
      // Points to your local Express server endpoint
      const response = await fetch('http://localhost:5000/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, apiKey, provider }) 
      });

      if (!response.ok) {
        const errPayload = await response.json();
        throw new Error(errPayload.error || 'Server processing error occurred.');
      }

      setStatusText('Assembling your custom zip container...');

      // Transform raw server response buffer into downloadable binary data blob
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      
      const hiddenLink = document.createElement('a');
      hiddenLink.href = downloadUrl;
      hiddenLink.download = `${provider}-fullstack.zip`;
      document.body.appendChild(hiddenLink);
      hiddenLink.click();
      
      // Clean up memory allocation references
      hiddenLink.remove();
      window.URL.revokeObjectURL(downloadUrl);
      setStatusText('Success! Check your downloads.');
    } catch (err) {
      setError(err.message || 'Something went sideways. Please confirm inputs.');
      setStatusText('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500 mb-2">
          Multi-Model AI Engine
        </h1>
        <p className="text-slate-400 text-sm mb-6">
          Paste a target web URL and select your preferred AI engine to compile a custom backend workspace.
        </p>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Target URL</label>
            <input 
              type="url" required value={url} onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/dashboard"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">AI Provider</label>
              <div className="relative">
                <select 
                  value={provider} 
                  onChange={(e) => setProvider(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors cursor-pointer"
                >
                  <option value="openai">OpenAI (GPT-4o)</option>
                  <option value="claude">Anthropic (Claude 3.5)</option>
                  <option value="gemini">Google (Gemini 2.5 Pro)</option>
                  <option value="mistral">Mistral (Large)</option>
                  <option value="groq">Groq (Llama 3.3 70B)</option>
                  <option value="grok">xAI (Grok 4.5)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">API Key</label>
              <input 
                type="password" required value={apiKey} onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste key here..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          {error && <div className="p-3 bg-red-950/50 border border-red-900 text-red-400 text-sm rounded-lg">{error}</div>}
          {statusText && <div className="p-3 bg-slate-950 text-cyan-400 text-xs font-mono rounded-lg border border-slate-800 animate-pulse">⚡ {statusText}</div>}

          <button
            type="submit" disabled={loading}
            className={`w-full font-bold py-4 rounded-lg tracking-wide transition-all ${
              loading ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-95 text-white shadow-lg shadow-indigo-500/10'
            }`}
          >
            {loading ? 'Processing Workspace...' : 'Generate Architecture'}
          </button>
        </form>
      </div>
    </div>
  );
}