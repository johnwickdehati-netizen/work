import React from "react";

// This is a minimal PWA entry point for mobile platforms.
// It connects to the same backend API as the main app, but can be customized for mobile UX.

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

export default function MobileApp() {
  // Example: Fetch reports from backend
  const [reports, setReports] = React.useState([]);
  React.useEffect(() => {
    fetch(`${API_BASE_URL}/reports/`)
      .then((res) => res.json())
      .then((data) => setReports(data.reports || []));
  }, []);

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16 }}>
      <h1>Argus Mobile PWA</h1>
      <p>This is a mobile-optimized PWA connecting to your backend.</p>
      <h2>Live Reports</h2>
      <ul>
        {reports.map((r, i) => (
          <li key={i}>
            <b>{r.description}</b><br />
            <small>Lat: {r.latitude}, Lng: {r.longitude}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}
