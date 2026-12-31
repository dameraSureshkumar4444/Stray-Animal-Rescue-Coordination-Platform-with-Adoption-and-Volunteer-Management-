import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/login', { username, password });
      
    
      localStorage.setItem('token', response.data.token);

     
      if (response.data.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/adopter/dashboard');
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <main>
      <div className="card" style={{ maxWidth: '400px', margin: '2rem auto' }}>
        <h2>Login</h2>
        <form onSubmit={handleLogin}>
          <input 
            type="text" 
            placeholder="Username" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            required 
          />
          <input
            type="password" 
            placeholder="Password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
         <center> <button type="submit" className="btn" style={{backgroundColor:"#2e8f4c", height:"40px", width:"100px", borderRadius:"6px"}}>LOGIN</button></center>
        </form>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          New user? <Link to="/register">Register as Adopter</Link>
        </p>
      </div>
    </main>
  );
};

export default Login;