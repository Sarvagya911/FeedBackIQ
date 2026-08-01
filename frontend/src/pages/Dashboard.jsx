import React, { useEffect, useMemo, useState, useCallback } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import FeedbackCard from "../components/FeedbackCard.jsx";
import RequestFeedbackModal from "../components/RequestFeedbackModal.jsx";

const TABS = [
  { key: "all", label: "All" },
  { key: "private", label: "Needs handling", param: { routedTo: "private" } },
  { key: "public", label: "Public wall", param: { routedTo: "public" } },
  { key: "resolved", label: "Resolved", param: { status: "resolved" } },
];

export default function Dashboard() {
  const { token, user, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getFeedback(token);
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const stats = useMemo(() => {
    const total = items.length;
    const needsAttention = items.filter(
      (i) => i.sentiment === "negative" && i.status !== "resolved"
    ).length;
    const resolved = items.filter((i) => i.status === "resolved").length;
    return { total, needsAttention, resolved };
  }, [items]);

  const filtered = useMemo(() => {
    const tab = TABS.find((t) => t.key === activeTab);
    if (!tab?.param) return items;
    return items.filter((i) =>
      Object.entries(tab.param).every(([k, v]) => i[k] === v)
    );
  }, [items, activeTab]);

  async function handleStatusChange(id, status) {
    const updated = await api.updateStatus(token, id, status);
    setItems((prev) => prev.map((i) => (i._id === id ? updated : i)));
  }

  async function handleSendRequest(phone) {
    await api.requestFeedback(token, phone);
    setToast(`Feedback request sent to ${phone}`);
  }

  return (
    <div className="shell">
      <aside className="rail">
        <div>
          <div className="rail-mark">
            FeedbackIQ<span className="dot">.</span>
          </div>
          <div className="rail-business">{user?.businessName}</div>
        </div>
        <nav className="rail-nav">
          <div className="rail-nav-item">Inbox</div>
        </nav>
        <div className="rail-spacer" />
        <button className="rail-logout" onClick={logout}>
          Sign out
        </button>
      </aside>

      <main className="main">
        <div className="main-head">
          <div>
            <h1 className="main-title">Inbox</h1>
            <p className="main-title-sub">
              Every WhatsApp reply lands here, sorted and stamped for routing.
            </p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Request feedback
          </button>
        </div>

        <div className="stat-strip">
          <div className="stat">
            <span className="stat-num">{stats.total}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat">
            <span className={`stat-num ${stats.needsAttention > 0 ? "warn" : ""}`}>
              {stats.needsAttention}
            </span>
            <span className="stat-label">Needs attention</span>
          </div>
          <div className="stat">
            <span className="stat-num">{stats.resolved}</span>
            <span className="stat-label">Resolved</span>
          </div>
        </div>

        <div className="tabs">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={`tab ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && <div className="form-error">{error}</div>}

        {loading ? (
          <div className="empty">Loading feedback…</div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            Nothing here yet. Send a feedback request to a customer, or wait for a WhatsApp
            reply to come in.
          </div>
        ) : (
          <div className="feed">
            {filtered.map((item) => (
              <FeedbackCard key={item._id} item={item} onStatusChange={handleStatusChange} />
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <RequestFeedbackModal onClose={() => setShowModal(false)} onSend={handleSendRequest} />
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
