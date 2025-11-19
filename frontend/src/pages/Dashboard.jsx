import React, { useEffect, useState } from 'react';
import axios from 'axios';
import CreateLinkForm from '../shared/CreateLinkForm';
import { Link as RouterLink } from 'react-router-dom';

const API = import.meta.env.VITE_API_BASE || 'http://localhost:4000';
const BASE = import.meta.env.VITE_BASE_URL || 'http://localhost:4000';

export default function Dashboard(){
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLinks = async ()=> {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${API}/api/links`);
      setLinks(res.data);
    } catch (err) {
      setError('Failed to load links');
    } finally {
      setLoading(false);
    }
  };

  useEffect(()=> { fetchLinks(); }, []);

  async function handleDelete(code) {
    if (!confirm(`Delete link ${code}? This cannot be undone.`)) return;
    try {
      await axios.delete(`${API}/api/links/${code}`);
      setLinks(prev => prev.filter(l => l.code !== code));
    } catch (err) {
      alert('Delete failed');
    }
  }

  function copyShort(code) {
    const short = `${BASE}/${code}`;
    navigator.clipboard.writeText(short).then(()=> {
      alert('Copied: ' + short);
    });
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">TinyLink</h1>
        <nav>
          <a className="text-sm text-gray-600" href="/healthz">Health</a>
        </nav>
      </header>

      <section className="mb-6">
        <CreateLinkForm onCreated={(newLink)=> setLinks(prev => [newLink, ...prev])}/>
      </section>

      <section className="bg-white shadow rounded p-4">
        <h2 className="font-medium mb-3">Links</h2>
        {loading && <p>Loading...</p>}
        {error && <p className="text-red-600">{error}</p>}
        {!loading && links.length === 0 && <p className="text-gray-500">No links yet</p>}

        {links.length > 0 && (
          <div className="overflow-auto">
            <table className="w-full text-left">
              <thead className="text-sm text-gray-500">
                <tr>
                  <th className="py-2">Code</th>
                  <th className="py-2">Target URL</th>
                  <th className="py-2">Clicks</th>
                  <th className="py-2">Last Clicked</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {links.map(l => (
                  <tr key={l.code} className="border-t">
                    <td className="py-2">
                      <RouterLink to={`/code/${l.code}`} className="text-blue-600">{l.code}</RouterLink>
                    </td>
                    <td className="py-2 max-w-md truncate" title={l.url}>
                      <a href={l.url} target="_blank" rel="noreferrer" className="text-sm text-gray-700">{l.url}</a>
                    </td>
                    <td className="py-2">{l.clicks}</td>
                    <td className="py-2">{l.lastClickedAt ? new Date(l.lastClickedAt).toLocaleString() : '-'}</td>
                    <td className="py-2">
                      <button onClick={()=> copyShort(l.code)} className="mr-2 px-2 py-1 bg-gray-100 rounded text-sm">Copy</button>
                      <button onClick={()=> handleDelete(l.code)} className="px-2 py-1 bg-red-50 text-red-600 rounded text-sm">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
