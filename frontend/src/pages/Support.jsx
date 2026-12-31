import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const Support = () => {
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const token = localStorage.getItem('token');

  const loadChat = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/support/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChatHistory(res.data);
    } catch (err) {
      console.error("Chat load error", err);
    }
  }, [token]);

  useEffect(() => {
    let isMounted = true;

    const initLoad = async () => {
      if (isMounted) {
        await loadChat();
      }
    };

    initLoad();
    const interval = setInterval(() => {
      if (isMounted) loadChat();
    }, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [loadChat]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    try {
      await axios.post('http://localhost:5000/api/support/send',
        { message },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage('');
      loadChat();
    } catch (err) {
      console.error("Send message error", err);
      alert("Failed to send message");
    }
  };

  return (
    <>
      <Navbar role="adopter" />
      <main>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '30px' }}>
          <div>
            <h2>Contact Support</h2>
            <div className="card">
              <form onSubmit={sendMessage}>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your inquiry here..."
                  rows="6" required
                  style={{ resize: 'none' }}
                />
                <button type="submit" className="btn" style={{ width: '100%', marginTop: '15px' }}>Send Inquiry</button>
              </form>
            </div>
          </div>
          <div>
            <h2>Conversation History</h2>
            <div id="chatBox" style={{ height: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {chatHistory.map((chat) => (
                <div key={chat.id} className={`chat-bubble chat-${chat.sender_role}`}>
                  {chat.message}
                  <span className="chat-time">{new Date(chat.created_at).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default Support;