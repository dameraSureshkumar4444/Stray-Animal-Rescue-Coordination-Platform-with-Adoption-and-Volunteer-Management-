import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const AdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const token = localStorage.getItem('token');


  const loadRequests = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/messages', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRequests(res.data);
    } catch (err) {
      console.error('Error loading requests:', err);
    }
  }, [token]);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (isMounted) {
        await loadRequests();
      }
    };

    fetchData();

    return () => {
      isMounted = false; 
    };
  }, [loadRequests]);

  const updateStatus = async (id, status) => {
    try {
      const res = await axios.put(`http://localhost:5000/api/admin/request-status/${id}`, 
        { status }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.message);
      loadRequests(); 
    } catch (err) {
      console.error('Error updating status:', err);
      alert("Failed to update status.");
    }
  };

  return (
    <>
      <Navbar role="admin" />
      <main>
        <h2>Adoption Applications</h2>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: 'rgba(255,255,255,0.05)' }}>
              <tr>
                <th style={{ padding: '15px' }}>Adopter</th>
                <th>Pet Name</th>
                <th>Message</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody style={{ textAlign: 'center' }}>
              {requests.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '30px' }}>No pending applications.</td>
                </tr>
              ) : (
                requests.map(req => (
                  <tr key={req.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '15px' }}>{req.adopter_name}</td>
                    <td>{req.pet_name}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--muted)', maxWidth: '250px' }}>
                      {req.message}
                    </td>
                    <td>
                      <span className={`status-badge status-${req.status}`}>
                        {req.status.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: '5px', justifyContent: 'center', padding: '10px' }}>
                      <button 
                        className="btn" 
                        style={{ padding: '5px 10px', fontSize: '0.75rem', background: 'var(--success)' }}
                        onClick={() => updateStatus(req.id, 'accepted')}
                      >
                        Accept
                      </button>
                      <button 
                        className="btn" 
                        style={{ padding: '5px 10px', fontSize: '0.75rem', background: 'var(--danger)' }}
                        onClick={() => updateStatus(req.id, 'revoked')}
                      >
                        Revoke
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
};

export default AdminRequests;