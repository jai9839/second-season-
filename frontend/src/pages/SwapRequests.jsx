import React, { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

function SwapCard({ swap, direction, onAccept, onReject, onOpenChat }) {
  const otherUser = direction === "incoming" ? swap.fromUser : swap.toUser;
  return (
    <div className="swap-card">
      <div className="swap-items">
        <div>
          <p className="label">Offered</p>
          <p>{swap.offeredListing?.title}</p>
        </div>
        <span className="swap-arrow">⇄</span>
        <div>
          <p className="label">Requested</p>
          <p>{swap.requestedListing?.title}</p>
        </div>
      </div>
      <p className="note">With: {otherUser?.name}</p>
      {swap.message && <p className="note">"{swap.message}"</p>}
      <span className={`status-badge status-${swap.status}`}>{swap.status}</span>

      <div className="swap-actions">
        {direction === "incoming" && swap.status === "pending" && (
          <>
            <button className="btn-primary-small" onClick={() => onAccept(swap._id)}>
              Accept
            </button>
            <button className="btn-danger-small" onClick={() => onReject(swap._id)}>
              Reject
            </button>
          </>
        )}
        <button className="btn-secondary-small" onClick={() => onOpenChat(swap)}>
          Chat
        </button>
      </div>
    </div>
  );
}

function ChatPanel({ swap, onClose }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  const loadMessages = async () => {
    const { data } = await api.get(`/swaps/${swap._id}/messages`);
    setMessages(data);
  };

  useEffect(() => {
    loadMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [swap._id]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const { data } = await api.post(`/swaps/${swap._id}/messages`, { text });
    setMessages([...messages, data]);
    setText("");
  };

  return (
    <div className="chat-overlay">
      <div className="chat-panel">
        <div className="chat-header">
          <h3>
            Negotiate: {swap.offeredListing?.title} ⇄ {swap.requestedListing?.title}
          </h3>
          <button className="btn-link" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="chat-messages">
          {messages.length === 0 && <p className="note">No messages yet. Say hello!</p>}
          {messages.map((m) => (
            <div
              key={m._id}
              className={`chat-bubble ${m.sender._id === user._id ? "chat-mine" : "chat-theirs"}`}
            >
              <span className="chat-sender">{m.sender.name}</span>
              <p>{m.text}</p>
            </div>
          ))}
        </div>
        <form className="chat-input-row" onSubmit={handleSend}>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message..."
          />
          <button type="submit" className="btn-primary-small">
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default function SwapRequests() {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [tab, setTab] = useState("incoming");
  const [activeChat, setActiveChat] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSwaps = async () => {
    setLoading(true);
    const [inRes, outRes] = await Promise.all([
      api.get("/swaps/incoming"),
      api.get("/swaps/outgoing"),
    ]);
    setIncoming(inRes.data);
    setOutgoing(outRes.data);
    setLoading(false);
  };

  useEffect(() => {
    loadSwaps();
  }, []);

  const handleAccept = async (id) => {
    await api.put(`/swaps/${id}/accept`);
    loadSwaps();
  };

  const handleReject = async (id) => {
    await api.put(`/swaps/${id}/reject`);
    loadSwaps();
  };

  const list = tab === "incoming" ? incoming : outgoing;

  return (
    <div className="page">
      <h1>Swap Requests</h1>

      <div className="tab-row">
        <button
          className={tab === "incoming" ? "tab-active" : "tab"}
          onClick={() => setTab("incoming")}
        >
          Incoming ({incoming.length})
        </button>
        <button
          className={tab === "outgoing" ? "tab-active" : "tab"}
          onClick={() => setTab("outgoing")}
        >
          Outgoing ({outgoing.length})
        </button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : list.length === 0 ? (
        <p>No {tab} swap requests yet.</p>
      ) : (
        <div className="swap-list">
          {list.map((swap) => (
            <SwapCard
              key={swap._id}
              swap={swap}
              direction={tab}
              onAccept={handleAccept}
              onReject={handleReject}
              onOpenChat={setActiveChat}
            />
          ))}
        </div>
      )}

      {activeChat && <ChatPanel swap={activeChat} onClose={() => setActiveChat(null)} />}
    </div>
  );
}
