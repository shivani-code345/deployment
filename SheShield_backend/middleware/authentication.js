const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  const token = req.header("x-auth-token");
  if (!token) {
    return res.status(401).json({ message: "No token, authorization denied." });
  }
  try {
    // We use our JWT_SECRET to decode the token
    console.log("SECRET KEY USED FOR VERIFYING (in auth.js):", process.env.JWT_SECRET);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // The decoded payload contains the user's ID. We add it to the request object.
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ message: "Token is not valid." });
  }
};