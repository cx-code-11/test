import React, { useEffect, useState } from 'react';

const Dashboard = ({ setAuth }) => {
  const [name, setName] = useState('');

  const getProfile = async () => {
    try {
      const response = await fetch('http://localhost:5000/dashboard', {
        method: 'GET',
        headers: { jwt_token: localStorage.token }
      });

      const parseData = await response.json();
      setName(parseData.user_name);
    } catch (err) {
      console.error(err.message);
    }
  };

  const logout = async (e) => {
    e.preventDefault();
    try {
      localStorage.removeItem('token');
      setAuth(false);
    } catch (err) {
      console.error(err.message);
    }
  };

  useEffect(() => {
    getProfile();
  }, []);

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        <h1 className="welcome-text">Dashboard</h1>
        <p className="user-info">Welcome back, <strong>{name}</strong>!</p>
        <p className="user-info" style={{fontSize: '0.9rem', marginBottom: '3rem'}}>
          You've successfully built an authenticated React application. 
          The backend is securely running via JWT + Express, storing passwords securely in PostgreSQL.
        </p>
        <button onClick={(e) => logout(e)} className="btn-logout">
          Logout
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
