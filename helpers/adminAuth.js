const User = require("../modules/usersSchema");

function isAdmin() {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      if (!user.isAdmin) {
        return res.status(403).json({ message: "Access denied. Admins only." });
      }

      next();
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  };
}

module.exports = isAdmin;
