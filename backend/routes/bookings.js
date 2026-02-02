const express = require("express");
const router = express.Router();
const Booking = require("../models/booking");
const Room = require("../models/room");
const authMiddleware = require("../middleware/authmiddleware");
const adminMiddleware = require("../middleware/adminmiddleware");

// ------------------------------------
// GET user bookings (STUDENT)
// ------------------------------------
router.get("/", authMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id })
      .populate("roomId", "name location")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (err) {
    console.error("Get Bookings Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// ------------------------------------
// GET ALL BOOKINGS (ADMIN ONLY)
// ------------------------------------
router.get("/all", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("roomId", "name location")
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (err) {
    console.error("Admin Get Bookings Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// ------------------------------------
// CREATE booking (STUDENT)
// ------------------------------------
router.post("/", authMiddleware, async (req, res) => {
  const { roomId, date, time } = req.body;

  if (!roomId || !date || !time) {
    return res.status(400).json({
      msg: "roomId, date and time are required"
    });
  }

  try {
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ msg: "Room not found" });
    }

    if (!room.isAvailable) {
      return res.status(400).json({ msg: "Room is already booked" });
    }

    const booking = new Booking({
      roomId,
      date,
      time,
      userId: req.user.id
    });

    await booking.save();

    // Mark room as unavailable
    room.isAvailable = false;
    await room.save();

    // Real-time update
    req.io.emit("room_booked", {
      roomId: room._id,
      roomName: room.name,
      bookedBy: req.user.id
    });

    res.status(201).json({
      msg: "Room booked successfully",
      booking
    });
  } catch (err) {
    console.error("Create Booking Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// ------------------------------------
// CANCEL booking (STUDENT - OWN BOOKING)
// ------------------------------------
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ msg: "Booking not found" });
    }

    if (booking.userId.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Not authorized" });
    }

    const room = await Room.findById(booking.roomId);

    if (room) {
      room.isAvailable = true;
      await room.save();

      req.io.emit("room_available", {
        roomId: room._id,
        roomName: room.name
      });
    }

    await booking.deleteOne();

    res.json({ msg: "Booking cancelled successfully" });
  } catch (err) {
    console.error("Cancel Booking Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// ------------------------------------
// CANCEL booking (ADMIN ONLY - ANY BOOKING)
// ------------------------------------
router.delete("/admin/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ msg: "Booking not found" });
    }

    const room = await Room.findById(booking.roomId);
    if (room) {
      room.isAvailable = true;
      await room.save();

      req.io.emit("room_available", {
        roomId: room._id,
        roomName: room.name
      });
    }

    await booking.deleteOne();

    res.json({ msg: "Booking cancelled by admin" });
  } catch (err) {
    console.error("Admin Cancel Booking Error:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
