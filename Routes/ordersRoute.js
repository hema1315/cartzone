const express = require("express");
const {
  getAllOrders,
  addOrder,
  getOrder,
  delOrder,
  updateOrder,
  totalSales,
  getCount,
  getUserOrders,
} = require("../controllers/orders");
const authJwt = require("../helpers/jwt");
const isAdmin = require("../helpers/adminAuth");

const router = express.Router();

router.post("/", authJwt(), addOrder);
router.get("/user/:id", authJwt(), getUserOrders);

router.get("/", authJwt(), isAdmin(), getAllOrders);
router.get("/get/totalsales", authJwt(), isAdmin(), totalSales);
router.get("/get/count", authJwt(), isAdmin(), getCount);
router.get("/:id", authJwt(), isAdmin(), getOrder);
router.put("/:id", authJwt(), isAdmin(), updateOrder);
router.delete("/:id", authJwt(), isAdmin(), delOrder);

module.exports = router;
