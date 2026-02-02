import { Link } from "react-router-dom";
import { useEffect } from "react";
import axios from "../utils/axiosinstance";

import pic1 from "../assets/pic1.jpg";
import pic2 from "../assets/pic2.jpg";
import pic3 from "../assets/pic3.jpg";


export default function Home() {
   useEffect(() => {
    axios
      .get("/auth/me")
      .then((res) => {
        console.log("Logged-in user:", res.data);
      })
      .catch((err) => {
        console.log("Not logged in / token invalid");
      });
  }, []);
  return (
    <>
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo">ARIRANG<div style={{ color: "white", fontSize: "14px" }}>Campus Room Booking</div></div>

        <ul className="nav-links">
          <li><Link to="/rooms">Available Rooms</Link></li>
          <li><Link to="/booking">Booking</Link></li>
          <li><Link to="/contact">Contact Us</Link></li>

        </ul>

        <div className="nav-actions">
          <Link to="/signup" className="btn-outline">Sign in</Link>
          <Link to="/rooms" className="btn-primary">Book a Room</Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <h1>
          The Smart Platform for <br />
          Campus Room Booking
        </h1>

        <p>
          Discover available rooms, book instantly, and manage your bookings
          with ease — all in one unified campus platform.
        </p>

        <div className="hero-buttons">
          <Link to="/booking" className="btn-primary">Book a Room</Link>
          <Link to="/rooms" className="btn-outline">Campus Rooms</Link>
          
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section">
        <h2 className="features-title">Why Use Campus Booking?</h2>

        {/* Feature 1 */}
        <div className="feature-row">
          <img src={pic1} alt="Smart Booking" />
          <div className="feature-text">
            <h3>Smart Room Booking</h3>
            <p>
              Book classrooms, labs, and seminar halls instantly without
              paperwork or manual approvals.
            </p>
          </div>
        </div>

        {/* Feature 2 */}
        <div className="feature-row reverse">
          <img src={pic2} alt="Live Availability" />
          <div className="feature-text">
            <h3>Live Room Availability</h3>
            <p>
              View real-time room availability and avoid clashes or double
              bookings effortlessly.
            </p>
          </div>
        </div>

        {/* Feature 3 */}
        <div className="feature-row">
          <img src={pic3} alt="Manage Bookings" />
          <div className="feature-text">
            <h3>Easy Booking Management</h3>
            <p>
              Track, manage, and cancel your bookings from a single
              unified dashboard.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
