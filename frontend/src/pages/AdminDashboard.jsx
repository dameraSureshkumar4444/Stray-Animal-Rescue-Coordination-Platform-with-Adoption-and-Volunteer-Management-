import { useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const AdminDashboard = () => {
  const [petData, setPetData] = useState({
    name: '', age: '', breed: '', gender: 'Male', 
    size: 'Medium', vaccinated: false, location: '', description: ''
  });
  const [files, setFiles] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(petData).forEach(key => formData.append(key, petData[key]));
    for (let i = 0; i < files.length; i++) {
      formData.append('photos', files[i]);
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/pets', formData, {
        headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` }
      });
      alert("Pet added successfully!");
      setPetData({ name: '', age: '', breed: '', gender: 'Male', size: 'Medium', vaccinated: false, location: '', description: '' });
    } catch (err) {
      console.error(err);
      alert("Error adding pet");
    }
  };

  return (
    <>
      <Navbar role="admin" />
      <main className="content-section">
        <h2>Add New Pet for Adoption</h2>
        <div className="card">
          <form onSubmit={handleSubmit} className="admin-form">
            <div className="form-grid">
              <input type="text" placeholder="Pet Name" required onChange={(e) => setPetData({...petData, name: e.target.value})} />
              <input type="text" placeholder="Age (e.g. 2 Years)" onChange={(e) => setPetData({...petData, age: e.target.value})} />
              <input type="text" placeholder="Breed" onChange={(e) => setPetData({...petData, breed: e.target.value})} />
              <input type="text" placeholder="Current Location (City/Shelter)" required onChange={(e) => setPetData({...petData, location: e.target.value})} />
              <select onChange={(e) => setPetData({...petData, gender: e.target.value})}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              <select onChange={(e) => setPetData({...petData, size: e.target.value})}>
                <option value="Small">Small</option>
                <option value="Medium">Medium</option>
                <option value="Large">Large</option>
              </select>
            </div>
            <textarea placeholder="Description" rows="4" onChange={(e) => setPetData({...petData, description: e.target.value})}></textarea>
            <div style={{margin: '10px 0'}}>
              <label><input type="checkbox" onChange={(e) => setPetData({...petData, vaccinated: e.target.checked})}style={{display: 'flex',flexFlow: 'row'}} /> Vaccinated</label>
            </div>
            <input type="file" multiple onChange={(e) => setFiles(e.target.files)} />
            <button type="submit" className="btn">Post Pet Listing</button>
          </form>
        </div>
      </main>
    </>
  );
};

export default AdminDashboard;