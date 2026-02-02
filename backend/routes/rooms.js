const express = require("express");
const router = express.Router();
const Room = require("../models/room");
const authMiddleware = require("../middleware/authmiddleware");
const adminMiddleware = require("../middleware/adminmiddleware");

// ------------------------------------
// GET all rooms (STUDENT + ADMIN)
// ------------------------------------
router.get("/", authMiddleware, async (req, res) => {
  try {
    const rooms = await Room.find();
    res.status(200).json(rooms);
  } catch (err) {
    console.error("Get Rooms Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// ------------------------------------
// CREATE a new room (ADMIN ONLY)
// ------------------------------------
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  const { name, capacity, location } = req.body;

  if (!name || !capacity || !location) {
    return res.status(400).json({
      msg: "Please provide name, capacity, and location"
    });
  }

  try {
    const room = new Room({
      name,
      capacity,
      location,
      isAvailable: true
    });

    await room.save();

    res.status(201).json({
      msg: "Room created successfully",
      room
    });
  } catch (err) {
    console.error("Create Room Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// ------------------------------------
// UPDATE a room (ADMIN ONLY)
// ------------------------------------
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const updatedRoom = await Room.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updatedRoom) {
      return res.status(404).json({ msg: "Room not found" });
    }

    res.json({
      msg: "Room updated successfully",
      room: updatedRoom
    });
  } catch (err) {
    console.error("Update Room Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// ------------------------------------
// DELETE a room (ADMIN ONLY)
// ------------------------------------
router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const deletedRoom = await Room.findByIdAndDelete(req.params.id);

    if (!deletedRoom) {
      return res.status(404).json({ msg: "Room not found" });
    }

    res.json({
      msg: "Room deleted successfully"
    });
  } catch (err) {
    console.error("Delete Room Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
