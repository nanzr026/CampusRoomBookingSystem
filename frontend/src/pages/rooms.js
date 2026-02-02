import { useEffect, useState } from "react";
import { io } from "socket.io-client"; // 1. Import Socket.io
import axios from "../utils/axiosinstance";
import "../styles/rooms.css";

// Initialize socket connection
const socket = io("http://localhost:5000");

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchRooms();

    // 2. REAL-TIME LISTENERS
    
    // When a room is booked...
    socket.on("room_booked", (data) => {
      // Go through the current list of rooms
      setRooms((prevRooms) =>
        prevRooms.map((room) => {
          // If this is the room that was just booked, mark it as unavailable
          if (room._id === data.roomId) {
            return { ...room, isAvailable: false };
          }
          return room;
        })
      );
    });

    // When a booking is cancelled...
    socket.on("room_available", (data) => {
      setRooms((prevRooms) =>
        prevRooms.map((room) => {
          // If this is the room that was cancelled, mark it as available
          if (room._id === data.roomId) {
            return { ...room, isAvailable: true };
          }
          return room;
        })
      );
    });

    // Cleanup listeners when leaving the page
    return () => {
      socket.off("room_booked");
      socket.off("room_available");
    };
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/rooms", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRooms(res.data);
    } catch (err) {
      console.error(err);
      // alert("Failed to load rooms"); // Optional: Commented out to reduce noise
    }
  };

  return (
    <div className="rooms-page">
      {/* HERO SECTION */}
      <section className="rooms-hero">
        <h1>Smart Campus Room Management</h1>
        <p>
          Manage classrooms, labs, seminar halls, and conference rooms effortlessly.
          View availability in real time and optimize space usage across your campus.
        </p>
      </section>

      {/* INFO STRIP */}
      <div className="rooms-note">
        View all rooms and their current availability status in one place.
      </div>

      {/* ROOMS GRID */}
      <div className="rooms-grid">
        {rooms.map((room) => (
          <div key={room._id} className="room-card">
            <div className="room-header">
              <h3 className="room-name">{room.name}</h3>
              
              {/* The class and text below now update automatically! */}
              <span
                className={`badge ${
                  room.isAvailable ? "available" : "booked"
                }`}
              >
                {room.isAvailable ? "Available" : "Booked"}
              </span>
            </div>

            <div className="room-info">📍 {room.location}</div>
            <div className="room-info">👥 Capacity: {room.capacity}</div>

            <p className="room-desc">
              Ideal for lectures, meetings, exams, and collaborative sessions.
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Rooms;