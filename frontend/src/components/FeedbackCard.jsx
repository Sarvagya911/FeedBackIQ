import React, { useState } from "react";

const STAMP_TEXT = {
  public: "→ PUBLIC",
  private: "→ PRIVATE",
  pending: "→ PENDING",
};

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function FeedbackCard({ item, onStatusChange }) {
  const [updating, setUpdating] = useState(false);
  const sentiment = item.sentiment || "neutral";
  const routed = item.routedTo || "pending";

  async function handleChange(e) {
    setUpdating(true);
    try {
      await onStatusChange(item._id, e.target.value);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className={`ticket ${sentiment}`}>
      <span className={`stamp ${routed}`}>{STAMP_TEXT[routed] || STAMP_TEXT.pending}</span>

      <div className="ticket-top">
        <span className={`sentiment-chip ${sentiment}`}>{sentiment}</span>
        {item.category && <span className="category-tag">#{item.category}</span>}
        <span className="ticket-time mono">{timeAgo(item.createdAt)}</span>
      </div>

      <div className="ticket-phone mono">{item.customerPhone}</div>

      <p className="ticket-message">{item.rawMessage}</p>
      {item.summary && <p className="ticket-summary">{item.summary}</p>}

      <div className="ticket-bottom">
        <select
          className="status-select"
          value={item.status}
          onChange={handleChange}
          disabled={updating}
        >
          <option value="new">New</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>
    </div>
  );
}
