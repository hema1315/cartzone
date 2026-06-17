const Categories = require("../modules/categoriesSchema");
const mongoose = require("mongoose");

const getAllCategory = async (req, res) => {
  try {
    const categories = await Categories.find({}, { __v: false });
    res.status(200).json({
      data: {
        categories,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};

const getCategory = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid Category Id",
      });
    }
    const Category = await Categories.findById(id, { __v: false });

    if (!Category) {
      return res.status(404).json({
        message: "Category is Not Found",
      });
    }
    res.status(200).json({
      data: {
        Category,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const updateCategory = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid Category Id",
      });
    }
    const updateOne = await Categories.findByIdAndUpdate(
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
        message: "Category is Not Found",
      });
    }
    res.status(200).json({
      message: "Category Updated Successfully",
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
const addCategory = async (req, res) => {
  try {
    const { name, icon, color } = req.body;
    const newCategory = await Categories.create({
      name,
      icon,
      color,
    });

    res.status(201).json({
      message: "Category Added Successfully",
      data: {
        newCategory,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};
const delCategory = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid Category Id",
      });
    }
    const deleteCategory = await Categories.deleteOne({ _id: id });

    if (deleteCategory.deletedCount == 0) {
      return res.status(404).json({
        message: "Category is Not Found",
      });
    }
    res.status(200).json({
      message: "Category Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

module.exports = {
  getAllCategory,
  addCategory,
  updateCategory,
  getCategory,
  delCategory,
};
