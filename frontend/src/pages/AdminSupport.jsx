import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const AdminSupport = () => {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchUsers = async () => {
      const res = await axios.get('http://localhost:5000/api/admin/support-users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    };
    fetchUsers();
  }, [token]);

  const loadUserChat = async (userId) => {
    setSelectedUserId(userId);
    const res = await axios.get(`http://localhost:5000/api/support/history?user_id=${userId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setMessages(res.data);
  };

  const sendReply = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/support/admin-send', 
      { user_id: selectedUserId, message: reply },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setReply('');
    loadUserChat(selectedUserId);
  };

  return (
    <>
      <Navbar role="admin" />
      <main style={{ display: 'flex', gap: '20px' }}>
        <div style={{ width: '30%' }}>
          <h2>Inquiries</h2>
          <div className="card" style={{ padding: '10px' }}>
            {users.map(u => (
              <div key={u.user_id} onClick={() => loadUserChat(u.user_id)} 
                   style={{ padding: '10px', cursor: 'pointer', borderBottom: '1px solid #333' }}>
                {u.full_name}
              </div>
            ))}
          </div>
        </div>
        <div style={{ width: '70%' }}>
          <h2>Chat</h2>
          {selectedUserId && (
            <div className="card">
              <div style={{ height: '300px', overflowY: 'auto', marginBottom: '20px' }}>
                {messages.map(m => (
                  <div key={m.id} className={`chat-bubble chat-${m.sender_role}`}>{m.message}</div>
                ))}
              </div>
              <form onSubmit={sendReply} style={{ display: 'flex', gap: '10px' }}>
                <input value={reply} onChange={e => setReply(e.target.value)} placeholder="Type reply..." />
                <button type="submit" className="btn">Send</button>
              </form>
            </div>
          )}
        </div>
      </main>
    </>
  );
};

export default AdminSupport;