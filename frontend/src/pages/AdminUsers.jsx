import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const AdminUsers = () => {
  const [users, setUsers] = useState({ pending: [], active: [] });
  const token = localStorage.getItem('token');


  const fetchUsers = useCallback(async () => {
    try {
      const [p, a] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/pending-users', { headers: { Authorization: `Bearer ${token}` }}),
        axios.get('http://localhost:5000/api/admin/active-users', { headers: { Authorization: `Bearer ${token}` }})
      ]);
      setUsers({ pending: p.data, active: a.data });
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  }, [token]);


  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      if (isMounted) {
        await fetchUsers();
      }
    };

    loadData();

    return () => {
      isMounted = false; 
    };
  }, [fetchUsers]);

  const handleStatus = async (id, action) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/user-status/${id}`, 
        { action }, 
        { headers: { Authorization: `Bearer ${token}` }}
      );
      fetchUsers();
    } catch (err) {
      console.error("Status update failed:", err);
      alert("Failed to update user status.");
    }
  };

  return (
    <>
      <Navbar role="admin" />
      <main>
        <h2>User Management</h2>
        
        <h3>Pending Approvals ({users.pending.length})</h3>
        <div className="user-grid">
          {users.pending.length === 0 ? (
            <p className="muted">No pending approvals at this time.</p>
          ) : (
            users.pending.map(u => (
              <div key={u.id} className="card user-card">
                <h4>{u.full_name}</h4>
                <p>{u.email}</p>
                <p className="muted">Joined: {new Date(u.created_at).toLocaleDateString()}</p>
                <button className="btn" onClick={() => handleStatus(u.id, 'approve')}>
                  Approve Access
                </button>
              </div>
            ))
          )}
        </div>

        <h3 style={{marginTop: '40px'}}>Active Users Management</h3>
        <div className="card" style={{padding: 0, overflow: 'hidden'}}>
          <table style={{width: '100%', borderCollapse: 'collapse'}}>
            <thead style={{background: 'rgba(255,255,255,0.05)'}}>
              <tr>
                <th style={{padding: '12px', textAlign: 'left'}}>Name</th>
                <th style={{textAlign: 'left'}}>Email</th>
                <th style={{textAlign: 'left'}}>Role</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.active.map(u => (
                <tr key={u.id} style={{borderBottom: '1px solid var(--border)'}}>
                  <td style={{padding: '12px'}}>{u.full_name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className="status-badge" style={{background: '#334155'}}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                  <td style={{textAlign: 'center'}}>
                    <button 
                      className="btn" 
                      style={{background: 'var(--danger)', fontSize: '0.8rem', padding: '5px 12px'}} 
                      onClick={() => handleStatus(u.id, 'revoke')}
                    >
                      Revoke
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
};

export default AdminUsers;