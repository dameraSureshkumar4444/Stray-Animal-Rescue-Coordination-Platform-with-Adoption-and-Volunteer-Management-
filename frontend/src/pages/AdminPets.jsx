import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const AdminPets = () => {
  const [pets, setPets] = useState([]);
  const token = localStorage.getItem('token');

 
  const loadPets = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/admin/pets-list', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPets(res.data);
    } catch (err) {
      console.error('Error loading pets:', err);
    }
  }, [token]);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      await loadPets();
    };

    if (isMounted) {
      fetchData();
    }

    return () => {
      isMounted = false; 
    };
  }, [loadPets]);

  const deletePet = async (id) => {
    if (!window.confirm("Are you sure you want to remove this pet?")) return;

    try {
      const res = await axios.delete(`http://localhost:5000/api/admin/delete-pet/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(res.data.message);
      loadPets(); 
    } catch (err) {
      console.error('Error deleting pet:', err);
      alert("Failed to remove pet.");
    }
  };

  return (
    <>
      <Navbar role="admin" />
      <main>
        <h2>All Registered Pets</h2>
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#252525', color: 'var(--muted)' }}>
                <th style={{ padding: '12px' }}>Photo</th>
                <th>Name</th>
                <th>Breed</th>
                <th>Status</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pets.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                    No pets found in database.
                  </td>
                </tr>
              ) : (
                pets.map(pet => (
                  <tr key={pet.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px' }}>
                      <img 
                        src={pet.photo1 ? `http://localhost:5000/uploads/${pet.photo1}` : '/no-image.png'} 
                        alt="pet" 
                        style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }}
                      />
                    </td>
                    <td><strong>{pet.name}</strong></td>
                    <td>{pet.breed || 'Unknown'}</td>
                    <td>
                      <span className={`status-badge status-${pet.status}`}>
                        {pet.status.toUpperCase()}
                      </span>
                    </td>
                    <td>{pet.location || 'N/A'}</td>
                    <td>
                      <button 
                        className="btn btn-remove" 
                        onClick={() => deletePet(pet.id)}
                        style={{ backgroundColor: 'var(--danger)', padding: '5px 10px', fontSize: '0.8rem' }}
                      >
                        Remove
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

export default AdminPets;