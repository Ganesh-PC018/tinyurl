import React, { useEffect, useState } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE || 'http://localhost:4000';
const BASE = import.meta.env.VITE_BASE_URL || 'http://localhost:4000';

export default function StatsPage(){
  const { code } = useParams();
  const [link, setLink] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(()=> {
    async function fetchData() {
      setLoading(true);
      try {
        const res = await axios.get(`${API}/api/links/${code}`);
        setLink(res.data);
      } catch (err) {
        setError('Not found');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [code]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6">Error: {error} — <RouterLink to="/">Back</RouterLink></div>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <header className="mb-4">
        <RouterLink to="/" className="text-blue-600">← Back to Dashboard</RouterLink>
      </header>

      <div className="bg-white shadow rounded p-6">
        <h2 className="text-xl font-semibold mb-2">Stats for {link.code}</h2>
        <p className="text-sm text-gray-600 mb-4">Short URL: <a className="text-blue-600" href={`${BASE}/${link.code}`}>{BASE}/{link.code}</a></p>

        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-gray-500">Target URL</dt>
            <dd className="text-sm"><a href={link.url} target="_blank" rel="noreferrer">{link.url}</a></dd>
          </div>

          <div>
            <dt className="text-xs text-gray-500">Clicks</dt>
            <dd className="text-lg font-medium">{link.clicks}</dd>
          </div>

          <div>
            <dt className="text-xs text-gray-500">Created</dt>
            <dd className="text-sm">{new Date(link.createdAt).toLocaleString()}</dd>
          </div>

          <div>
            <dt className="text-xs text-gray-500">Last clicked</dt>
            <dd className="text-sm">{link.lastClickedAt ? new Date(link.lastClickedAt).toLocaleString() : '-'}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
