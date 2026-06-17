const Users = require("../modules/usersSchema");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

const getAllUsers = async (req, res) => {
  try {
    const users = await Users.find({}, { __v: false, passwordHash: false });
    res.status(200).json({
      data: {
        users,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getUser = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid User Id",
      });
    }
    const user = await Users.findById(id, {
      __v: false,
      passwordHash: false,
    });

    if (!user) {
      return res.status(404).json({
        message: "User is Not Found",
      });
    }

    res.status(200).json({
      data: {
        user,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      street,
      apartment,
      city,
      zip,
      country,
      phone,
      isAdmin,
    } = req.body;

    if (!email || !password || !name) {
      return res
        .status(400)
        .json({ message: "Email and password and name are required" });
    }

    const existUser = await Users.findOne({ email });
    if (existUser) {
      return res.status(400).json({
        message: "User already existed",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await Users.create({
      name,
      email,
      passwordHash: hashedPassword,
      street,
      apartment,
      city,
      zip,
      country,
      phone,
      isAdmin,
    });

    const secretKey = process.env.SECRET_KEY;

    const token = jwt.sign(
      {
        id: user.id,
        isAdmin: user.isAdmin,
      },
      secretKey,
      { expiresIn: "1d" }
    );

    res.status(201).json({
      message: "registered successfully",
      data: {
        user,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password and name are required" });
    }

    const user = await Users.findOne({ email });

    if (!user) {
      return res
        .status(400)
        .json({ message: "Email or password is incorrect" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Email or password is incorrect" });
    }
    const secretKey = process.env.SECRET_KEY;

    const token = jwt.sign(
      {
        id: user.id,
        isAdmin: user.isAdmin,
      },
      secretKey,
      { expiresIn: "1d" }
    );

    res.status(201).json({
      message: "Logged in successfully",
      data: {
        user,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const delUser = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid User Id",
      });
    }
    const deleteUser = await Users.deleteOne({ _id: id });

    if (deleteUser.deletedCount == 0) {
      return res.status(404).json({
        message: "User is Not Found",
      });
    }
    res.status(200).json({
      message: "User Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const getCountUsers = async (req, res) => {
  try {
    const usersCount = await Users.countDocuments((count) => count);
    res.status(200).json({
      usersCount,
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};
const updateUser = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid User Id",
      });
    }
    if (req.user.id !== id) {
      return res.status(403).json({
        message: "You are not allowed to update this user",
      });
    }

    const currentUser = await Users.findById(id);
    if (!currentUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    let isMatch = false;
    if (req.body.password) {
      isMatch = await bcrypt.compare(
        req.body.password,
        currentUser.passwordHash
      );
    }

    const basePath = `${req.protocol}://${req.get("host")}/public/uploads/`;
    const updateData = {};

    if (req.body.name && req.body.name !== currentUser.name) {
      updateData.name = req.body.name;
    }

    if (req.body.email && req.body.email !== currentUser.email) {
      updateData.email = req.body.email;
    }
    if (!isMatch && req.body.password) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(req.body.password, salt);
      updateData.passwordHash = hashedPassword;
    }

    if (req.file) {
      updateData.profileImage = `${basePath}${req.file.filename}`;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No changes detected",
      });
    }

    const user = await Users.findByIdAndUpdate(id, updateData, { new: true });

    res.status(200).json({
      message: "user updated successfully",
      data: { user },
    });
    console.log(req.body.password);
    console.log(currentUser);
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const addToCart = async (req, res) => {
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: "Invalid User Id",
    });
  }

  if (req.user.id !== id) {
    return res.status(403).json({
      message: "You are not allowed to update this user",
    });
  }

  const userExists = await Users.findOne({
    _id: id,
    "cart.product": req.body.product,
  });

  if (userExists) {
    const user = await Users.findOneAndUpdate(
      { _id: id, "cart.product": req.body.product },
      { $inc: { "cart.$.quantity": 1 } },
      { new: true }
    );
    return res.status(200).json({ cart: user });
  }
  const user = await Users.findByIdAndUpdate(
    id,
    { $push: { cart: { product: req.body.product } } },
    { new: true }
  );

  res.status(200).json({ cart: user });
};

const delFromCart = async (req, res) => {
  const id = req.params.id;

  if (req.user.id !== id) {
    return res.status(403).json({
      message: "You are not allowed to update this user",
    });
  }

  const userBefore = await Users.findById(id);
  if (!userBefore) {
    return res.status(404).json({ message: "User not found" });
  }

  const productExists = userBefore.cart.some(
    (item) => item.product.toString() === req.body.product
  );

  if (!productExists) {
    return res.status(404).json({ message: "No product found" });
  }

  const user = await Users.findByIdAndUpdate(
    id,
    {
      $pull: {
        cart: { product: req.body.product },
      },
    },
    { new: true }
  );

  res.status(200).json({ cart: user });
};

const delOneFromCart = async (req, res) => {
  try {
    const id = req.params.id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid User Id" });
    }

    if (req.user.id !== id) {
      return res.status(403).json({ message: "You are not allowed to update this user" });
    }

    const user = await Users.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const cartItem = user.cart.find(
      (item) => item.product.toString() === req.body.product
    );

    if (!cartItem) return res.status(404).json({ message: "Product not in cart" });

    let updatedUser;

    if (cartItem.quantity <= 1) {
      updatedUser = await Users.findByIdAndUpdate(
        id,
        { $pull: { cart: { product: req.body.product } } },
        { new: true }
      );
    } else {
      updatedUser = await Users.findOneAndUpdate(
        { _id: id, "cart.product": req.body.product },
        { $inc: { "cart.$.quantity": -1 } },
        { new: true }
      );
    }

    res.status(200).json({ cart: updatedUser.cart });
  } catch (error) {
    res.status(500).json({ message: "Something Went Wrong", error: error.message });
  }
};

const ClearCart = async (req, res) => {
  try {
    const id = req.params.id;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid User Id",
      });
    }

    if (req.user.id !== id) {
      return res.status(403).json({
        message: "You are not allowed to update this user",
      });
    }

    const userExists = await Users.findById(id);
    if (!userExists) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (userExists.cart.length === 0) {
      return res.status(400).json({
        message: "Cart is already empty",
      });
    }

    const user = await Users.findByIdAndUpdate(
      id,
      { $set: { cart: [] } },
      { new: true }
    );

    res.status(200).json({
      message: "Cart cleared successfully",
      cart: user.cart,
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

module.exports = {
  getAllUsers,
  getUser,
  register,
  login,
  getCountUsers,
  delUser,
  updateUser,
  addToCart,
  delFromCart,
  delOneFromCart,
  ClearCart,
};
