'use client';

import { useEffect, useState } from 'react';
import { useTraces, useSessions } from '@/lib/hooks';

export default function DebugPage() {
  const [apiKey, setApiKey] = useState('');
  const [apiUrl, setApiUrl] = useState('');
  
  const { data: tracesData, isLoading: tracesLoading, error: tracesError } = useTraces({ limit: 5 });
  const { data: sessionsData, isLoading: sessionsLoading, error: sessionsError } = useSessions({ limit: 5 });

  useEffect(() => {
    setApiKey(process.env.NEXT_PUBLIC_API_KEY || 'NOT SET');
    setApiUrl(process.env.NEXT_PUBLIC_API_URL || 'NOT SET');
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Debug Page</h1>
      
      <div style={{ marginBottom: '20px', padding: '15px', background: '#f0f0f0', borderRadius: '8px' }}>
        <h2>Environment Variables</h2>
        <p><strong>API URL:</strong> {apiUrl}</p>
        <p><strong>API Key:</strong> {apiKey}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={{ padding: '15px', background: '#e8f5e9', borderRadius: '8px' }}>
          <h3>Traces (via useTraces hook)</h3>
          {tracesLoading && <p>Loading...</p>}
          {tracesError && <p style={{ color: 'red' }}>Error: {tracesError.message}</p>}
          {tracesData && (
            <div>
              <p><strong>Total:</strong> {tracesData.pagination?.total}</p>
              <p><strong>Count:</strong> {tracesData.data?.length}</p>
              <p><strong>Has More:</strong> {String(tracesData.pagination?.has_more)}</p>
              <hr />
              <p><strong>First 3 traces:</strong></p>
              <ul>
                {tracesData.data?.slice(0, 3).map((t: any) => (
                  <li key={t.trace_id}>{t.name} - {t.status}</li>
                ))}
              </ul>
            </div>
          )}
          {!tracesLoading && !tracesError && !tracesData && <p>No data returned</p>}
        </div>

        <div style={{ padding: '15px', background: '#e3f2fd', borderRadius: '8px' }}>
          <h3>Sessions (via useSessions hook)</h3>
          {sessionsLoading && <p>Loading...</p>}
          {sessionsError && <p style={{ color: 'red' }}>Error: {sessionsError.message}</p>}
          {sessionsData && (
            <div>
              <p><strong>Total:</strong> {sessionsData.pagination?.total}</p>
              <p><strong>Count:</strong> {sessionsData.data?.length}</p>
              <p><strong>Has More:</strong> {String(sessionsData.pagination?.has_more)}</p>
              <hr />
              <p><strong>First 3 sessions:</strong></p>
              <ul>
                {sessionsData.data?.slice(0, 3).map((s: any) => (
                  <li key={s.session_id}>{s.name} - {s.trace_count} traces</li>
                ))}
              </ul>
            </div>
          )}
          {!sessionsLoading && !sessionsError && !sessionsData && <p>No data returned</p>}
        </div>
      </div>

      <div style={{ marginTop: '20px', padding: '15px', background: '#fff3e0', borderRadius: '8px' }}>
        <h3>Raw Data</h3>
        <details>
          <summary>Traces Response</summary>
          <pre style={{ overflow: 'auto', maxHeight: '300px' }}>
            {JSON.stringify(tracesData, null, 2)}
          </pre>
        </details>
        <details>
          <summary>Sessions Response</summary>
          <pre style={{ overflow: 'auto', maxHeight: '300px' }}>
            {JSON.stringify(sessionsData, null, 2)}
          </pre>
        </details>
      </div>
    </div>
  );
}
