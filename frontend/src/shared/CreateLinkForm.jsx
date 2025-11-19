import React, { useState } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

export default function CreateLinkForm({ onCreated }){
  const [url, setUrl] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  async function handleSubmit(e){
    e.preventDefault();
    setMessage(null);
    if (!url.trim()) { setMessage({ type: 'error', text: 'URL required' }); return; }
    setLoading(true);
    try {
      const res = await axios.post(`${API}/api/links`, { url: url.trim(), code: code ? code.trim() : undefined });
      setUrl('');
      setCode('');
      setMessage({ type: 'success', text: `Created ${res.data.code}` });
      if (onCreated) onCreated(res.data);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setMessage({ type: 'error', text: err.response.data.error });
      } else {
        setMessage({ type: 'error', text: 'Failed to create link' });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form 
  onSubmit={handleSubmit} 
  className="bg-white shadow rounded p-4 flex flex-wrap gap-3 items-end"
>
  <div className="flex-grow min-w-[40%]">
    <label className="text-sm text-gray-600">Target URL</label>
    <input 
      value={url} 
      onChange={e => setUrl(e.target.value)} 
      placeholder="https://example.com/long-url" 
      className="w-full mt-1 p-2 border rounded"
    />
  </div>

  <div className="flex-grow min-w-[20%] max-w-[250px]">
    <label className="text-sm text-gray-600">Custom code (optional)</label>
    <input 
      value={code} 
      onChange={e => setCode(e.target.value)} 
      placeholder="6-8 chars" 
      className="w-full mt-1 p-2 border rounded"
    />
  </div>

  <div>
    <button 
      disabled={loading} 
      className="px-4 py-2 bg-blue-600 text-white rounded"
    >
      {loading ? 'Creating...' : 'Create'}
    </button>
  </div>

  {message && (
    <div className={`w-full mt-2 text-sm ${message.type === 'error' ? 'text-red-600' : 'text-green-700'}`}>
      {message.text}
    </div>
  )}
</form>

  );
}
