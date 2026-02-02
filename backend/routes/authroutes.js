const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authcontroller");

router.post("/register", register);
router.post("/login", login);
const auth = require("../middleware/authmiddleware");

// Protected route to test JWT
router.get("/me", auth, (req, res) => {
  res.json({
    msg: "You are authorized!",
    user: req.user
  });
});


module.exports = router;
