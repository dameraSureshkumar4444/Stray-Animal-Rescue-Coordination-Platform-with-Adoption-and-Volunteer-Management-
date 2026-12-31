import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    full_name: '',
    email: '',
    phone: ''
  });
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/register', formData);
      alert(response.data.message);
      navigate('/login');
    } catch (err) {
      alert(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <main>
      <div className="card" style={{ maxWidth: '400px', margin: '2rem auto' }}>
        <h2>Register as Adopter</h2>
        <form onSubmit={handleRegister}>
          <input type="text" placeholder="Username" required 
            onChange={(e) => setFormData({...formData, username: e.target.value})} />
          <input type="password" placeholder="Password" required 
            onChange={(e) => setFormData({...formData, password: e.target.value})} />
          <input type="text" placeholder="Full Name" required 
            onChange={(e) => setFormData({...formData, full_name: e.target.value})} />
          <input type="email" placeholder="Email" required 
            onChange={(e) => setFormData({...formData, email: e.target.value})} />
          <input type="tel" placeholder="Phone (optional)" 
            onChange={(e) => setFormData({...formData, phone: e.target.value})} />
          <center><button type="submit" className="btn" style={{backgroundColor:"#2e8f4c",height:"40px",width:"100px",borderRadius:"6px"}}>REGISTER</button></center>
        </form>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </main>
  );
};

export default Register;