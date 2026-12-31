import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const AdopterDashboard = () => {
  const [pets, setPets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedPet, setSelectedPet] = useState({ id: '', name: '' });
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('token');


  const fetchPets = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/pets', { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      setPets(res.data);
    } catch (err) {
      console.error("Error fetching pets:", err); 
    }
  }, [token]);


  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      if (isMounted) {
        await fetchPets();
      }
    };

    loadData();

    return () => {
      isMounted = false; 
    };
  }, [fetchPets]);

  const openModal = (id, name) => { 
    setSelectedPet({ id, name }); 
    setShowModal(true); 
  };

  const submitApplication = async () => {
    if (!message.trim()) {
      alert("Please provide a message.");
      return;
    }

    try {
      await axios.post('http://localhost:5000/api/messages', 
        { pet_id: selectedPet.id, message }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Application submitted!");
      setShowModal(false);
      setMessage('');
    } catch (err) {
      console.error("Submission error:", err);
      alert("Failed to submit application.");
    }
  };

  return (
    <>
      <Navbar role="adopter" />
      <main>
        <h2>Find Your New Best Friend</h2>
        <div className="pet-grid">
          {pets.length === 0 ? (
            <p className="muted" style={{ textAlign: 'center', width: '100%', padding: '40px' }}>
              No pets available for adoption right now.
            </p>
          ) : (
            pets.map(pet => (
              <div key={pet.id} className="pet-card">
                <div className="pet-header">
                  <img 
                    src={pet.photo1 ? `http://localhost:5000/uploads/${pet.photo1}` : '/no-image.png'} 
                    className="pet-main-img" 
                    alt={pet.name} 
                  />
                </div>
                <div className="pet-body">
                  <h3 style={{ color: 'var(--primary)' }}>{pet.name}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>📍 {pet.location || 'Unknown Location'}</p>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', margin: '10px 0', fontSize: '0.85rem' }}>
                    <span><b>Breed:</b> {pet.breed}</span>
                    <span><b>Age:</b> {pet.age}</span>
                    <span><b>Gender:</b> {pet.gender}</span>
                    <span><b>Vaccinated:</b> {pet.vaccinated ? 'Yes' : 'No'}</span>
                  </div>
                  
                  <p className="pet-desc">{pet.description}</p>
                  <button onClick={() => openModal(pet.id, pet.name)} className="btn" style={{ width: '100%',height: '40px', marginTop: '10px' }}>
                    Adopt {pet.name}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

       
        {showModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.85)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card" style={{ width: '90%', maxWidth: '500px' }}>
              <h3>Apply for {selectedPet.name}</h3>
              <textarea 
                placeholder="Tell us why you want to adopt..." 
                rows="5" 
                value={message} 
                onChange={(e) => setMessage(e.target.value)} 
                required
              />
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button className="btn" style={{ flex: 1 }} onClick={submitApplication}>Submit</button>
                <button className="btn" style={{ flex: 1, background: '#444' }} onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
};

export default AdopterDashboard;