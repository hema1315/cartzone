const express = require("express");
const {
  getAllUsers,
  register,
  getUser,
  login,
  getCountUsers,
  delUser,
  updateUser,
  addToCart,
  delFromCart,
  delOneFromCart,
  ClearCart,
} = require("../controllers/users");
const authJwt = require("../helpers/jwt");
const isAdmin = require("../helpers/adminAuth");
const multer = require("multer");
const path = require("path");
const rateLimit = require("express-rate-limit");

const fileTypeMap = {
  "image/png": "png",
  "image/jpg": "jpg",
  "image/jpeg": "jpeg",
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const isValid = fileTypeMap[file.mimetype];
    let uploadErr = new Error("Invalid image type");
    if (isValid) {
      uploadErr = null;
    }
    cb(uploadErr, "public/uploads");
  },
  filename: function (req, file, cb) {
    const filename = path
      .basename(file.originalname, path.extname(file.originalname))
      .replace(/\s/g, "_");

    const ext = fileTypeMap[file.mimetype];
    cb(null, filename + "-" + Date.now() + "." + ext);
  },
});
const uploadOptions = multer({ storage: storage });

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: {
    message: "Too many login attempts, please try again after 15 minutes",
  },
});

router.get("/get/count", authJwt(), isAdmin(), getCountUsers);

router.put(
  "/:id",
  authJwt(),
  uploadOptions.single("profileImage"),

  updateUser
);
router.put("/cart/:id", authJwt(), addToCart);
router.put("/cart/del/:id", authJwt(), delFromCart);
router.put("/cart/delone/:id", authJwt(), delOneFromCart);
router.put("/cart/clear/:id", authJwt(), ClearCart);

router.get("/", authJwt(), getAllUsers);
router.get("/:id", authJwt(), getUser);
router.delete("/:id", authJwt(), isAdmin(), delUser);

router.post("/register", register);
router.post("/login", loginLimiter, login);

module.exports = router;
