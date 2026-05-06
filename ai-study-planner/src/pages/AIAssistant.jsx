import { useState, useRef, useEffect } from 'react';
import Layout from '../components/Layout';
import { sendAIChat } from '../api/api';

const SUGGESTIONS = [
  'Tugas mana yang harus saya kerjakan dulu?',
  'Tugas saya yang deadline paling dekat apa?',
  'Subject mana yang progress-nya paling sedikit?',
  'Berapa banyak tugas yang belum selesai?',
];

export default function AIAssistant() {
  const userId = parseInt(localStorage.getItem('userId'));
  const name = localStorage.getItem('name') || 'Student';
  const initial = name.charAt(0).toUpperCase();

  const [messages, setMessages] = useState([
    {
      role: 'ai',
      content: `Halo ${name}! 👋 Saya AI Assistant Study Planner kamu. Saya bisa membantu kamu dengan informasi seputar tugas, deadline, progress belajar, dan rekomendasi belajar berdasarkan data kamu. Tanyakan apa saja!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (question) => {
    const q = (question || input).trim();
    if (!q || loading) return;
    setInput('');

    setMessages(prev => [...prev, { role: 'user', content: q }]);
    setLoading(true);

    try {
      const res = await sendAIChat({ userId, question: q });
      const data = res.data;
      if (data.success) {
        setMessages(prev => [...prev, { role: 'ai', content: data.answer }]);
      } else {
        setMessages(prev => [...prev, {
          role: 'ai',
          error: true,
          content: `❌ ${data.message || 'Gagal menghubungi AI'}\n\nDetail: ${data.error || '-'}`,
        }]);
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Unknown error';
      const errDetail = err.response?.data?.error || '';
      setMessages(prev => [...prev, {
        role: 'ai',
        error: true,
        content: `❌ Gagal menghubungi AI\n\nMessage: ${errMsg}${errDetail ? `\nDetail: ${errDetail}` : ''}`,
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <Layout>
      <div className="page-enter" style={{ height: 'calc(100vh - 56px)', display: 'flex', flexDirection: 'column' }}>
        <div className="page-header" style={{ marginBottom: '16px' }}>
          <div className="page-title">🤖 AI Assistant</div>
          <div className="page-subtitle">Tanya AI tentang tugas & progress belajarmu</div>
        </div>

        <div className="glass-card chat-wrapper" style={{ flex: 1, padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Messages */}
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-bubble-wrap ${msg.role === 'user' ? 'user' : ''}`}>
                <div className={`chat-avatar ${msg.role === 'ai' ? 'ai' : 'user'}`}>
                  {msg.role === 'ai' ? '🤖' : initial}
                </div>
                <div className={`chat-bubble ${msg.role === 'ai' ? 'ai' : 'user'} ${msg.error ? 'error' : ''}`}
                  style={{ whiteSpace: 'pre-wrap' }}>
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat-bubble-wrap">
                <div className="chat-avatar ai">🤖</div>
                <div className="chat-bubble ai thinking">
                  <div className="thinking-dots">
                    <span></span><span></span><span></span>
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                    AI sedang berpikir...
                  </span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Suggestions */}
          {messages.length <= 1 && (
            <div style={{ padding: '0 20px 12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '12px' }}
                  onClick={() => sendMessage(s)}
                  disabled={loading}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="chat-input-area">
            <textarea
              ref={textareaRef}
              className="chat-input"
              placeholder="Tugas mana yang harus saya kerjakan dulu?"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={loading}
            />
            <button
              className="chat-send-btn"
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              title="Kirim (Enter)"
            >
              ➤
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
