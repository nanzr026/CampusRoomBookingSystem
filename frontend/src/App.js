import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { io } from 'socket.io-client';
import "./App.css";

// Page Imports
import Home from "./pages/home";
import Login from "./pages/login";
import SignUp from "./pages/signup";
import Rooms from "./pages/rooms";
import Booking from "./pages/booking";
import AdminRooms from "./pages/adminrooms";
import Contact from "./pages/contact";

// Initialize socket connection
const socket = io('http://localhost:5000');

function App() {
  useEffect(() => {
    // 1. Listener: When a room is BOOKED
    socket.on('room_booked', (data) => {
      const name = data.roomName || "Unknown Room";
      alert(`🔴 UPDATE: Room "${name}" has just been booked and is no longer available.`);
    });

    // 2. Listener: When a booking is CANCELLED
    socket.on('room_available', (data) => {
      const name = data.roomName || "Unknown Room";
      alert(`🟢 UPDATE: Room "${name}" is available again!`);
    });

    // Cleanup listeners on unmount
    return () => {
      socket.off('room_booked');
      socket.off('room_available');
    };
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signin" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/home" element={<Home />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin/rooms" element={<AdminRooms />} />
      </Routes>
    </Router>
  );
}

export default App;