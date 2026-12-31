import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const Contact = () => {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const chatEndRef = useRef(null); 
  const token = localStorage.getItem('token');


  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

 
  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const fetchChat = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/support/history', { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      setMessages(res.data);
    } catch (err) {
      console.error("Error fetching chat:", err);
    }
  }, [token]);


  useEffect(() => {
    let isMounted = true;

    const initChat = async () => {
      if (isMounted) {
        await fetchChat();
      }
    };

    initChat();
    const interval = setInterval(fetchChat, 3000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [fetchChat]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    
    try {
      await axios.post('http://localhost:5000/api/support/send', 
        { message: text }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setText('');
      fetchChat(); 
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  return (
    <>
      <Navbar role="adopter" />
      <main>
        <h2>Contact Support</h2>
        <div className="card" style={{ maxWidth: 'auto', margin: '0 auto' }}>
          <div style={{ 
            height: '400px', 
            overflowY: 'auto', 
            marginBottom: '20px', 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '10px', 
            padding: '10px' 
          }}>
            {messages.map(m => (
              <div 
                key={m.id} 
                className={`chat-bubble chat-${m.sender_role}`} 
                style={{ 
                  alignSelf: m.sender_role === 'adopter' ? 'flex-end' : 'flex-start',
                  background: m.sender_role === 'adopter' ? 'var(--primary)' : '#333',
                  padding: '10px 15px', 
                  borderRadius: '15px', 
                  maxWidth: '80%',
                  color: '#fff'
                }}
              >
                {m.message}
              </div>
            ))}
            
            <div ref={chatEndRef} />
          </div>
          <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px' }}>
            <input 
              value={text} 
              onChange={(e) => setText(e.target.value)} 
              placeholder="Type a message..." 
              required
            />
            <button type="submit" className="btn" style={{ width: '80px', height: '40px', marginTop: '10px',borderRadius: '5px' }}>Send</button>
          </form>
        </div>
      </main>
    </>
  );
};

export default Contact;