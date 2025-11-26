import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Dashboard from '../components/Dashboard';

const Home = () => {
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      console.error("No token found");
      return;
    }
    axios.get("https://team-dashboard1.onrender.com/api/auth/profile", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((res) => {
        setProfile(res.data);
      })
      .catch((err) => {
        console.error(error);
      });

  }, [])


  return (
    <>
      <div>
        <Navbar />
        <Dashboard/>
      </div>
    </>
  )
}

export default Home;
