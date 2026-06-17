const express = require("express");
const {
  getAllCategory,
  addCategory,
  delCategory,
  getCategory,
  updateCategory,
} = require("../controllers/categories");
const authJwt = require("../helpers/jwt");
const isAdmin = require("../helpers/adminAuth");

const router = express.Router();

router.get("/", getAllCategory);
router.post("/", authJwt(), isAdmin(), addCategory);

router.get("/:id", getCategory);
router.put("/:id", authJwt(), isAdmin(), updateCategory);
router.delete("/:id", authJwt(), isAdmin(), delCategory);

module.exports = router;
