const express = require("express");
const {
  getAllProduct,
  addProduct,
  getProduct,
  updateProduct,
  delProduct,
  getCount,
  getFeatured,
  addGallery,
  getProductsByCategory,
} = require("../controllers/products");

const authJwt = require("../helpers/jwt");
const isAdmin = require("../helpers/adminAuth");
const multer = require("multer");
const path = require("path");

const router = express.Router();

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

router.get("/get/count", authJwt(), isAdmin(), getCount);
router.get("/get/featured/:count?", getFeatured);

router.get("/", getAllProduct);
router.post(
  "/",
  authJwt(),
  isAdmin(),
  uploadOptions.single("image"),
  addProduct
);
router.get("/category/:id", getProductsByCategory);

router.get("/:id", getProduct);
router.put("/:id", authJwt(), isAdmin(), updateProduct);
router.delete("/:id", authJwt(), isAdmin(), delProduct);

router.put(
  "/gallery/:id",
  authJwt(),
  uploadOptions.array("images", 5),
  addGallery
);

module.exports = router;
