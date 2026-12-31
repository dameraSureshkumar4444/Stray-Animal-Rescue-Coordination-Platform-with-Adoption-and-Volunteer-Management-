import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-wrapper">
     
      <header className="home-header">
        <div className="nav-container">
          <h1 className="logo">🐾 StrayRescue</h1>
          <div className="auth-buttons">
            <Link to="/login" className="btn btn-outline">Login</Link>
            <Link to="/register" className="btn">Register</Link>
          </div>
        </div>
      </header>

      
      <section className="hero">
        <div className="hero-content">
          <h1>Every Pet Deserves a <span className="highlight">Loving Home</span></h1>
          <p>Connecting abandoned stray animals with compassionate families. Start your journey of companionship today.</p>
          <Link to="/register" className="btn btn-large">Join Our Community</Link>
        </div>
      </section>

     
      <main className="home-main">
        <div className="section-title">
          <h2>About The Project</h2>
          <p>Our platform streamlines the adoption process through technology.</p>
        </div>

        <div className="home-grid">
          <div className="info-card">
            <div className="icon">🐕</div>
            <h3>Find Pets</h3>
            <p>Browse through our geo-tagged listings to find available pets near your location.</p>
          </div>

          <div className="info-card">
            <div className="icon">💬</div>
            <h3>Real-time Chat</h3>
            <p>Directly interact with shelter admins through our integrated support system.</p>
          </div>

          <div className="info-card">
            <div className="icon">📋</div>
            <h3>Easy Applications</h3>
            <p>Submit adoption requests and track their status from your personal dashboard.</p>
          </div>

          <div className="info-card">
            <div className="icon">🛡️</div>
            <h3>Admin Approval</h3>
            <p>A secure environment where every adopter is verified by our administrative team.</p>
          </div>
        </div>
      </main>

     
      <footer className="home-footer">
        <p>&copy; 2026 Stray Animal Adoption System. All Rights Reserved. Built with ❤️ for animals.</p>
      </footer>
    </div>
  );
};

export default Home;