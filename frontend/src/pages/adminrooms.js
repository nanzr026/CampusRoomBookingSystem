import { useState, useEffect } from "react";
import axios from "../utils/axiosinstance";


const AdminRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("");
  const [location, setLocation] = useState("");
  const [editingRoom, setEditingRoom] = useState(null);

  const token = localStorage.getItem("token");

  // Fetch all rooms
  const fetchRooms = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/rooms", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRooms(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch rooms");
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // Add new room
  const handleAddRoom = async () => {
    if (!name || !capacity || !location) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/api/rooms",
        { name, capacity, location },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.msg || "Room added successfully");
      setRooms([...rooms, res.data.room]);
      setName("");
      setCapacity("");
      setLocation("");
    } catch (err) {
      console.error(err);
      alert("Failed to add room");
    }
  };

  // Delete room
  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/rooms/${roomId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Room deleted successfully");
      setRooms(rooms.filter((r) => r._id !== roomId));
    } catch (err) {
      console.error(err);
      alert("Failed to delete room");
    }
  };

  // Edit room
  const handleEditRoom = (room) => {
    setEditingRoom(room);
    setName(room.name);
    setCapacity(room.capacity);
    setLocation(room.location);
  };

  const handleUpdateRoom = async () => {
    if (!name || !capacity || !location) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res = await axios.put(
        `http://localhost:5000/api/rooms/${editingRoom._id}`,
        { name, capacity, location },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.msg || "Room updated successfully");
      setRooms(
        rooms.map((r) => (r._id === editingRoom._id ? res.data.room : r))
      );
      setEditingRoom(null);
      setName("");
      setCapacity("");
      setLocation("");
    } catch (err) {
      console.error(err);
      alert("Failed to update room");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Admin Room Management</h2>

      {/* --- Room Form --- */}
      <div style={{ marginBottom: "20px" }}>
        <input
          placeholder="Room Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          placeholder="Capacity"
          type="number"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
        />
        <input
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        {editingRoom ? (
          <button onClick={handleUpdateRoom}>Update Room</button>
        ) : (
          <button onClick={handleAddRoom}>Add Room</button>
        )}
      </div>

      {/* --- Room Table --- */}
      <table border="1" cellPadding="5">
        <thead>
          <tr>
            <th>Name</th>
            <th>Capacity</th>
            <th>Location</th>
            <th>Available</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((room) => (
            <tr key={room._id}>
              <td>{room.name}</td>
              <td>{room.capacity}</td>
              <td>{room.location}</td>
              <td>{room.isAvailable ? "Yes" : "No"}</td>
              <td>
                <button onClick={() => handleEditRoom(room)}>Edit</button>
                <button onClick={() => handleDeleteRoom(room._id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminRooms;
