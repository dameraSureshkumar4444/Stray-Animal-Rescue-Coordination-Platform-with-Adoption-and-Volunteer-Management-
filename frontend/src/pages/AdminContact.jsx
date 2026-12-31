import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const AdminContact = () => {
  const [contacts, setContacts] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  
  
  const chatEndRef = useRef(null);
  const token = localStorage.getItem('token');


  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

 
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  
  useEffect(() => {
    axios.get('http://localhost:5000/api/admin/support-users', { 
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setContacts(res.data))
    .catch(err => console.error("Error fetching contacts:", err));
  }, [token]);

  
  useEffect(() => {
    if (selectedUser) {
      
      axios.get(`http://localhost:5000/api/support/history?user_id=${selectedUser.id}`, { 
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => setMessages(res.data));

     
      const interval = setInterval(() => {
        axios.get(`http://localhost:5000/api/support/history?user_id=${selectedUser.id}`, { 
          headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => setMessages(res.data));
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [selectedUser, token]);

  const sendReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;

    try {
      await axios.post('http://localhost:5000/api/support/send', 
        { recipient_id: selectedUser.id, message: reply }, 
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setReply('');
      
      const res = await axios.get(`http://localhost:5000/api/support/history?user_id=${selectedUser.id}`, { 
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(res.data);
    } catch (err) {
      console.error("Error sending reply:", err);
    }
  };

  return (
    <>
      <Navbar role="admin" />
      <main className="chat-container">
       
        <div className="sidebar card">
          <h3>Inquiries</h3>
          {contacts.length > 0 ? (
            contacts.map(c => (
              <div 
                key={c.id} 
                className={`contact-item ${selectedUser?.id === c.id ? 'active' : ''}`} 
                onClick={() => setSelectedUser(c)}
              >
                <strong>{c.full_name}</strong>
                <small>{c.email}</small>
              </div>
            ))
          ) : <p className="muted">No recent inquiries.</p>}
        </div>

      
        <div className="chat-window card">
          {selectedUser ? (
            <>
              <h3>Chat with {selectedUser.full_name}</h3>
              <div className="message-list">
                {messages.map(m => (
                  <div key={m.id} className={`message ${m.sender_role === 'admin' ? 'sent' : 'received'}`}>
                    {m.message}
                  </div>
                ))}
               
                <div ref={chatEndRef} />
              </div>
              <form onSubmit={sendReply} className="chat-input">
                <input 
                  value={reply} 
                  onChange={(e) => setReply(e.target.value)} 
                  placeholder="Type a reply..." 
                  required
                />
                <button type="submit" className="btn">Send</button>
              </form>
            </>
          ) : (
            <div className="empty-chat">
              <p>Select a contact from the sidebar to view message history</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
};

export default AdminContact;