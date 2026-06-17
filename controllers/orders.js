const Orders = require("../modules/ordersSchema");
const OrderItem = require("../modules/orderItem");
const Users = require("../modules/usersSchema");
const mongoose = require("mongoose");

const getAllOrders = async (req, res) => {
  try {
    const orders = await Orders.find({}, { __v: false })
      .populate("user", "name")
      .populate({
        path: "orderItems",
        populate: { path: "product", populate: "category" },
      })
      .sort({ dateOrdered: -1 });
    res.status(200).json({
      data: {
        orders,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getOrder = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid Order Id",
      });
    }
    const Order = await Orders.findById(id, {
      __v: false,
    })
      .populate("user", "name")
      .populate({
        path: "orderItems",
        populate: { path: "product", populate: "category" },
      });

    if (!Order) {
      return res.status(404).json({
        message: "Order is Not Found",
      });
    }
    res.status(200).json({
      data: {
        Order,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const addOrder = async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress1,
      shippingAddress2,
      city,
      zip,
      country,
      phone,
      status,
      user,
    } = req.body;

    const orderItemsIds = await Promise.all(
      orderItems.map(async (order) => {
        let newOrderItem = await OrderItem.create({
          quantity: order.quantity,
          product: order.product,
        });
        return newOrderItem._id;
      })
    );
    const totalPrice = await Promise.all(
      orderItemsIds.map(async (orderId) => {
        const order = await OrderItem.findById(orderId).populate(
          "product",
          "price"
        );
        let total = +order.quantity * +order.product.price;
        return total;
      })
    );
    const total = totalPrice.reduce((a, b) => {
      return a + b;
    });

    const newOrder = await Orders.create({
      orderItems: orderItemsIds,
      shippingAddress1,
      shippingAddress2,
      city,
      zip,
      country,
      phone,
      status,
      totalPrice: Number(total),
      user,
    });
    res.status(201).json({
      data: {
        newOrder,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const updateOrder = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid Order Id",
      });
    }
    const updateOne = await Orders.findByIdAndUpdate(
      id,
      { $set: req.body },
      {
        new: true,
        runValidators: true,
        projection: { __v: false },
      }
    );
    if (!updateOne) {
      return res.status(404).json({
        message: "Order is Not Found",
      });
    }
    res.status(200).json({
      message: "Order Updated Successfully",
      data: {
        updateOne,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const delOrder = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid Order Id",
      });
    }
    const deleteOrder = await Orders.findByIdAndDelete(id);

    if (!deleteOrder) {
      return res.status(404).json({
        message: "Order is Not Found",
      });
    }
    if (deleteOrder.orderItems) {
      await Promise.all(
        deleteOrder.orderItems.map(async (itemId) => {
          await OrderItem.findByIdAndDelete(itemId);
        })
      );
    }

    res.status(200).json({
      message: "Order Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const totalSales = async (req, res) => {
  try {
    const allSales = await Orders.aggregate([
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]);
    if (allSales.length < 1) {
      return res.status(200).json({
        TotalSales: 0,
      });
    }
    res.status(200).json({
      TotalSales: allSales.pop().total,
    });
  } catch (err) {
    return res.status(500).json({
      message: "The orders sales can't be generated",
      error: err.message,
    });
  }
};

const getCount = async (req, res) => {
  try {
    const orderCount = await Orders.countDocuments((count) => count);
    res.status(200).json({
      orderCount,
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid User Id",
      });
    }
    const userExists = await Users.findById(id);
    if (!userExists) {
      return res.status(404).json({ message: "User Not Found" });
    }

    const userOrders = await Orders.find({ user: id }).populate({
      path: "orderItems",
      populate: { path: "product", populate: "category" },
    });
    if (userOrders.length === 0) {
      return res.status(200).json({
        message: "This user has no orders yet",
        data: { userOrders: [] },
      });
    }
    res.status(200).json({
      data: {
        userOrders,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

module.exports = {
  getAllOrders,
  addOrder,
  getOrder,
  delOrder,
  updateOrder,
  totalSales,
  getCount,
  getUserOrders,
};
