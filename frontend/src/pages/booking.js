import { useState, useEffect } from "react";
import axios from "../utils/axiosinstance";
import "../styles/booking.css";

const Booking = () => {
  const [allRooms, setAllRooms] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [roomId, setRoomId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [capacity, setCapacity] = useState("");
  const [features, setFeatures] = useState([]);
  const [bookings, setBookings] = useState([]);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchRooms();
    fetchBookings();
  }, []);


  const fetchRooms = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/rooms", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setAllRooms(res.data);
      setAvailableRooms(res.data.filter((r) => r.isAvailable));
    } catch (err) {
      console.error("Error fetching rooms:", err);
    }
  };

  const fetchBookings = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/bookings", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBookings(res.data);
    } catch (err) {
      console.error("Error fetching bookings:", err);
    }
  };

 

  const getRoomName = (booking) => {
    // If backend already populated room
    if (booking.room?.name) return booking.room.name;

    // If backend sends only room id
    const room = allRooms.find((r) => r._id === booking.room);
    return room ? room.name : "Unknown Room";
  };



  const handleFeatureChange = (feature) => {
    setFeatures((prev) =>
      prev.includes(feature) ? prev.filter((f) => f !== feature) : [...prev, feature]
    );
  };

  const handleBooking = async () => {
    if (!roomId || !date || !time) {
      alert("Please fill all required fields");
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/api/bookings",
        { roomId, date, time, capacity, features },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Room booked successfully!");
      setRoomId("");
      setDate("");
      setTime("");
      setCapacity("");
      setFeatures([]);
      fetchRooms();
      fetchBookings();
    } catch (err) {
      console.error("Booking failed:", err);
      alert("Booking failed. Please try again.");
    }
  };

  const cancelBooking = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/bookings/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchRooms();
      fetchBookings();
    } catch (err) {
      console.error("Cancel failed:", err);
      alert("Could not cancel booking. Try again.");
    }
  };



  return (
    <div className="booking-page">
      {/* LEFT INFO PANEL */}
      <div className="booking-info">
        {/* LOGO TEXT */}
        <div className="logo-text">ARIRANG</div>
      
        <h1>Book a Room</h1>
        <p>
          Simplify campus space management by enabling students and staff to
          reserve rooms instantly with real-time availability.
        </p>

       <ul>
  <li><h3>Centralized room scheduling allows all rooms across the campus to be managed in a single system, reducing confusion and eliminating double bookings.</h3></li>
  <li><h3>Automatic conflict prevention ensures that overlapping bookings are avoided, making scheduling smooth and reliable for students and staff.</h3></li>
  <li><h3>Efficient space utilization tracks room occupancy and usage patterns to make the best use of available spaces, preventing underuse or overcrowding.</h3></li>
  <li><h3>Transparent booking system lets students and staff view all available rooms and bookings in real-time, making the process fair and easy to track.</h3></li>
</ul>

      </div>

      {/* RIGHT FORM PANEL */}
      <div className="booking-card">
        <h2 className="booking-title">Reserve your space</h2>

        <div className="note">
          Select an available room, choose date & time, and confirm your booking.
        </div>

        <div className="form-row">
          <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
            <option value="">Select room</option>
            {availableRooms.map((room) => (
              <option key={room._id} value={room._id}>
                {room.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Capacity"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
          />
        </div>

        <div className="form-row">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>

        <div className="checkbox-group">
          {["Projector", "AC", "Wi-Fi", "Audio System"].map((f) => (
            <label key={f}>
              <input
                type="checkbox"
                checked={features.includes(f)}
                onChange={() => handleFeatureChange(f)}
              />
              {f}
            </label>
          ))}
        </div>

        <button className="book-btn" onClick={handleBooking}>
          Book Room
        </button>

        {/* BOOKINGS LIST */}
        <h3 className="section-title">My Bookings</h3>

        <div className="scroll-box">
          <table className="bookings-table">
            <thead>
              <tr>
                <th>Room</th>
                <th>Date</th>
                <th>Time</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.roomId?.name || "Unknown Room"}</td>
                  <td>{b.date}</td>
                  <td>{b.time}</td>
                  <td>
                    <button className="cancel-btn" onClick={() => cancelBooking(b._id)}>
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Booking;
