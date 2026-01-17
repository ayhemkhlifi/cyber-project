import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE = '/api';

const STEPS = [
  'Footprinting',
  'Scanning',
  'Exploitation',
  'Post-Exploitation',
  'Persistence',
  'Reporting'
];

function App() {
  const [targetUrl, setTargetUrl] = useState('');
  const [scanId, setScanId] = useState(null);
  const [scanData, setScanData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const startScan = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setScanData(null);
    
    try {
      const response = await axios.post(`${API_BASE}/scan`, {
        target_url: targetUrl
      });
      setScanId(response.data.scan_id);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to start scan');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!scanId) return;

    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`${API_BASE}/status/${scanId}`);
        setScanData(response.data);
        
        if (response.data.status === 'completed' || response.data.status === 'failed') {
          setLoading(false);
          clearInterval(interval);
        }
      } catch (err) {
        setError('Failed to fetch status');
        setLoading(false);
        clearInterval(interval);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [scanId]);

  const resetScan = () => {
    setScanId(null);
    setScanData(null);
    setTargetUrl('');
    setError('');
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1 className="logo">🔒 FUSE</h1>
          <p className="tagline">Automated Penetration Testing Platform</p>
        </header>

        {!scanId && (
          <div className="scan-form-container">
            <form onSubmit={startScan} className="scan-form">
              <div className="form-group">
                <label htmlFor="target">Target URL</label>
                <input
                  id="target"
                  type="text"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="https://example.com"
                  required
                  className="input"
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Starting...' : 'Start Pentest'}
              </button>
            </form>
          </div>
        )}

        {error && (
          <div className="error-box">
            <strong>Error:</strong> {error}
            <button onClick={resetScan} className="btn-link">Try Again</button>
          </div>
        )}

        {scanData && (
          <div className="scan-results">
            <div className="results-header">
              <h2>Scan Results</h2>
              <button onClick={resetScan} className="btn btn-secondary">New Scan</button>
            </div>

            <div className="status-bar">
              <div className="status-info">
                <span className={`status-badge ${scanData.status}`}>
                  {scanData.status.toUpperCase()}
                </span>
                <span className="vulns-count">
                  {scanData.vulns} Vulnerabilities Found
                </span>
              </div>
            </div>

            <div className="steps-progress">
              {STEPS.map((step, index) => (
                <div 
                  key={index} 
                  className={`step ${index <= scanData.step ? 'active' : ''} ${index === scanData.step && scanData.status === 'running' ? 'current' : ''}`}
                >
                  <div className="step-number">{index + 1}</div>
                  <div className="step-name">{step}</div>
                </div>
              ))}
            </div>

            <div className="logs-container">
              <h3>Scan Logs</h3>
              <div className="logs">
                {scanData.logs.map((log, index) => (
                  <div key={index} className="log-entry">
                    {log}
                  </div>
                ))}
              </div>
            </div>

            {scanData.results && (
              <div className="findings">
                {scanData.results.open_ports && scanData.results.open_ports.length > 0 && (
                  <div className="finding-card">
                    <h3>🔓 Open Ports</h3>
                    <div className="port-list">
                      {scanData.results.open_ports.map(port => (
                        <span key={port} className="port-badge">{port}</span>
                      ))}
                    </div>
                  </div>
                )}

                {scanData.results.headers && (
                  <div className="finding-card">
                    <h3>📋 HTTP Headers</h3>
                    <div className="headers-list">
                      {Object.entries(scanData.results.headers).slice(0, 10).map(([key, value]) => (
                        <div key={key} className="header-item">
                          <span className="header-key">{key}:</span>
                          <span className="header-value">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {scanData.results.ai_report && scanData.status === 'completed' && (
                  <div className="finding-card report-card">
                    <h3>📊 AI-Generated Report</h3>
                    <div className="report-content">
                      {scanData.results.ai_report}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {!scanId && !loading && (
          <div className="features">
            <h3>Pentest Workflow</h3>
            <div className="features-grid">
              {STEPS.map((step, index) => (
                <div key={index} className="feature-card">
                  <div className="feature-number">{index + 1}</div>
                  <div className="feature-name">{step}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
