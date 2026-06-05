import { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./App.css";
import Dashboard from "./Dashboard";

function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I'm CareCall, your medical scheduling assistant. What's your name and how can I help you today?",
      booking: null,
    },
  ]);
  const [input, setInput] = useState("");
  const [patientName, setPatientName] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input, booking: null };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post("http://127.0.0.1:8000/chat", {
        message: input,
        patient_name: patientName || "",
      });

      const { reply, booking_confirmed } = res.data;

      if (booking_confirmed?.patient && !patientName) {
        setPatientName(booking_confirmed.patient);
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: reply, booking: booking_confirmed },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I'm having trouble connecting. Please try again.",
          booking: null,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (window.location.pathname === "/dashboard") {
    return <Dashboard />;
  }

  return (
    <div className="app">
      <div className="sidebar">
        <div className="logo">🏥 CareCall</div>
        <p className="tagline">AI-powered patient scheduling</p>
        <div className="divider" />
        <div className="info-block">
          <p className="info-label">Available Doctors</p>
          <p className="info-item">👨‍⚕️ Dr. Patel</p>
          <p className="info-item">👩‍⚕️ Dr. Kim</p>
          <p className="info-item">👨‍⚕️ Dr. Johnson</p>
        </div>
        <div className="divider" />
        <div className="info-block">
          <p className="info-label">Clinic Hours</p>
          <p className="info-item">Mon–Fri</p>
          <p className="info-item">9am – 5pm</p>
        </div>
        {patientName && (
          <>
            <div className="divider" />
            <div className="info-block">
              <p className="info-label">Current Patient</p>
              <p className="info-item">👤 {patientName}</p>
            </div>
          </>
        )}
        <div className="divider" />
        <a href="/dashboard" className="dash-link">📊 View Dashboard</a>
      </div>

      <div className="chat-container">
        <div className="chat-header">
          <div className="status-dot" />
          <span>CareCall Assistant</span>
        </div>

        <div className="messages">
          {messages.map((msg, i) => (
            <div key={i} className={`message-row ${msg.role}`}>
              <div className={`bubble ${msg.role}`}>
                <p>{msg.content}</p>
                {msg.booking?.confirmed && (
                  <div className="booking-card">
                    <p className="booking-title">✅ Appointment Confirmed</p>
                    <p>👤 {msg.booking.patient}</p>
                    <p>👨‍⚕️ {msg.booking.doctor}</p>
                    <p>📅 {msg.booking.day} at {msg.booking.time}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="message-row assistant">
              <div className="bubble assistant typing">
                <span /><span /><span />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="input-row">
          <textarea
            className="input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Type your message... (Enter to send)"
            rows={1}
          />
          <button className="send-btn" onClick={sendMessage} disabled={loading}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;