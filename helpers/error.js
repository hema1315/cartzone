function errorHandler(err, req, res, next) {
  if (err.name == "UnauthorizedError") {
    return res.status(401).json({ error: err.name, message: err.message });
  }
  if (err.name == "ValidationError") {
    return res.status(401).json({ error: err.name, message: err.message });
  }
  res.status(500).json({ error: err.name, message: err.message });
}

module.exports = errorHandler;
