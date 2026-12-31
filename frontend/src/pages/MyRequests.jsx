import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const MyRequests = () => {
  const [messages, setMessages] = useState([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchRequests = async () => {
      const res = await axios.get('http://localhost:5000/api/adopter/my-messages', { headers: { Authorization: `Bearer ${token}` } });
      setMessages(res.data);
    };
    fetchRequests();
  }, [token]);

  return (
    <>
      <Navbar role="adopter" />
      <main>
        <h2>My Adoption Applications</h2>
        <div className="card" style={{ padding: 0 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: 'rgba(255,255,255,0.05)' }}>
              <tr>
                <th style={{ padding: '15px' }}>Pet Name</th>
                <th>Your Message</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody style={{ textAlign: 'center' }}>
              {messages.map((msg) => (
                <tr key={msg.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '15px' }}><b>{msg.pet_name}</b></td>
                  <td style={{ color: 'var(--muted)' }}>{msg.message}</td>
                  <td><span className={`status-badge status-${msg.status}`}>{msg.status}</span></td>
                  <td>{new Date(msg.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
};

export default MyRequests;