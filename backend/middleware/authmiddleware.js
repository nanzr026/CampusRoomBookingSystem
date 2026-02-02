const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  try {
    // Get token from header
    const token = req.header("Authorization");

    if (!token) {
      return res.status(401).json({
        msg: "No token, authorization denied"
      });
    }

    // Remove "Bearer " if present
    const actualToken = token.startsWith("Bearer ")
      ? token.slice(7)
      : token;

    // Verify token
    const decoded = jwt.verify(actualToken, process.env.JWT_SECRET);

    /*
      decoded should look like:
      {
        id: user._id,
        role: user.role,
        iat: ...
      }
    */

    req.user = {
      id: decoded.id,
      role: decoded.role
    };

    next();
  } catch (err) {
    return res.status(401).json({
      msg: "Token is not valid"
    });
  }
};

module.exports = auth;
