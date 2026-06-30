import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Admin.css";
const URL = import.meta.env.VITE_BACKEND_URL;

const PRODUCT_NAMES = [
  "AC Kit",
  "Easy Solar",
  "Eco System",
  "EPSN",
  "Flyer",
  "IoTFIY Gateway",
  "IoTFIY (General)",
  "Mushaba Rag",
  "PackTrack",
  "PoleKit",
  "SalesHub",
  "Social App",
  "Studio",
  "Tour",
];

export default function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);

  // Authentication Handler
  const handleLogin = (e) => {
    e.preventDefault();
    if (email === "iotfiysolutions@gmail.com" && password === "Growmore1") {
      setIsLoggedIn(true);
      setError("");
      fetchLeads();
    } else {
      setError("Invalid admin credentials");
    }
  };

  // Fetch Leads
  const fetchLeads = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${URL}/api/leads/all`);
      if (data.success) {
        setLeads(data.leads || []);
      } else {
        setLeads([]);
      }
    } catch (err) {
      console.error("Failed to fetch leads", err);
      if (err.response?.status === 404) {
        setLeads([]);
      } else {
        setError("Failed to fetch leads. Check backend connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  /** Build a human-readable product summary for a lead row */
  function productSummary(products) {
    if (!Array.isArray(products)) return "—";
    const active = products
      .map((count, i) => (count > 0 ? `${PRODUCT_NAMES[i]}: ${count}` : null))
      .filter(Boolean);
    return active.length ? active.join(", ") : "—";
  }

  // Download CSV
  const handleDownloadCSV = () => {
    if (leads.length === 0) return;

    // Base columns
    const headers = [
      "Date", "Name", "Company", "Designation", "Email", "Phone",
      "Nucleus Count",
      ...PRODUCT_NAMES,
    ];

    const rows = leads.map((lead) => {
      const products = Array.isArray(lead.iotfiy_products)
        ? lead.iotfiy_products
        : Array(PRODUCT_NAMES.length).fill(0);

      return [
        new Date(lead.createdAt).toLocaleDateString(),
        `"${(lead.name || "").replace(/"/g, '""')}"`,
        `"${(lead.company || "").replace(/"/g, '""')}"`,
        `"${(lead.designation || "").replace(/"/g, '""')}"`,
        `"${(lead.email || "").replace(/"/g, '""')}"`,
        `"${(lead.phone || "").replace(/"/g, '""')}"`,
        lead.nucleus_distribution_count || 0,
        ...PRODUCT_NAMES.map((_, i) => products[i] || 0),
      ];
    });

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `leads_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isLoggedIn) {
    return (
      <div className="admin-login-wrapper">
        <div className="admin-login-glass">
          <div className="admin-login-header">
            <img src="/IOTFIY.jpeg" alt="Logo" className="admin-logo" />
            <h2>Admin Portal</h2>
            <p>Access dashboard and leads</p>
          </div>
          <form onSubmit={handleLogin} className="admin-login-form">
            <div className="input-group">
              <label>Email ID</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            {error && <div className="admin-error">{error}</div>}
            <button type="submit" className="admin-btn-primary">
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-wrapper">
      <nav className="admin-navbar">
        <div className="navbar-brand">
          <img src="/IOTFIY.jpeg" alt="Logo" className="navbar-logo" />
          <span>IoTFIY Admin</span>
        </div>
        <button className="admin-btn-outline" onClick={() => setIsLoggedIn(false)}>
          Logout
        </button>
      </nav>

      <main className="admin-main">
        <header className="dashboard-header">
          <div>
            <h1>Leads Dashboard</h1>
            <p>View all captured leads from conversational sessions</p>
          </div>
          <div style={{ display: "flex", gap: "1rem" }}>
            <button className="admin-btn-outline" onClick={handleDownloadCSV} disabled={leads.length === 0}>
              Download CSV
            </button>
            <button className="admin-btn-primary" onClick={fetchLeads} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh Data"}
            </button>
          </div>
        </header>

        <div className="table-container glass">
          {loading && leads.length === 0 ? (
            <div className="admin-loading">Loading leads...</div>
          ) : leads.length === 0 ? (
            <div className="admin-empty">No leads found.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Name</th>
                  <th>Company</th>
                  <th>Designation</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Nucleus&nbsp;Count</th>
                  <th>Products Asked</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead._id}>
                    <td>{new Date(lead.createdAt).toLocaleDateString()}</td>
                    <td className="font-medium text-white">{lead.name || "—"}</td>
                    <td>{lead.company || "—"}</td>
                    <td>{lead.designation || "—"}</td>
                    <td>{lead.email || "—"}</td>
                    <td>{lead.phone || "—"}</td>
                    <td>
                      <span className="badge badge-purple">
                        {lead.nucleus_distribution_count || 0}
                      </span>
                    </td>
                    <td>
                      <span
                        className="badge badge-blue"
                        title={productSummary(lead.iotfiy_products)}
                        style={{ cursor: "help", maxWidth: 220, display: "inline-block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                      >
                        {productSummary(lead.iotfiy_products)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
