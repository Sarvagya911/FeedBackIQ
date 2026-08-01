const jwt = require("jsonwebtoken");

// "Middleware" is a function that runs BEFORE the actual route handler.
// This one checks: does the request have a valid JWT token?
// If yes -> attach the user's id to req.userId and let it continue.
// If no  -> reject the request with 401 Unauthorized.
function protect(req, res, next) {
  const authHeader = req.headers.authorization; // expected format: "Bearer <token>"

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next(); // proceed to the actual route handler
  } catch (err) {
    return res.status(401).json({ message: "Not authorized, token invalid" });
  }
}

module.exports = { protect };
