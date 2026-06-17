const Products = require("../modules/productsSchema");
const Categories = require("../modules/categoriesSchema");
const mongoose = require("mongoose");
const multer = require("multer");

const getAllProduct = async (req, res) => {
  try {
    let filter;
    if (req.query.categories) {
      filter = { category: req.query.categories };
      if (!mongoose.isValidObjectId(req.query.categories)) {
        return res.status(400).json({
          message: "Invalid Category Id",
        });
      }
    }

    const products = await Products.find(filter, {
      __v: false,
    }).populate("category");
    res.status(200).json({
      data: {
        products,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const getProduct = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid Product Id",
      });
    }
    const Product = await Products.findById(id, {
      __v: false,
    }).populate("category");

    if (!Product) {
      return res.status(404).json({
        message: "Product is Not Found",
      });
    }
    res.status(200).json({
      data: {
        Product,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};
const addProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      countInStock,
      description,
      richDescription,
      images,
      brand,
      rating,
      numReviews,
      isFeatured,
      dataCreated,
      category,
    } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    if (!category) {
      return res.status(400).json({ message: "Category ID is required" });
    }

    const productCategory = await Categories.findById(category);
    const basePath = `${req.protocol}://${req.get("host")}/public/uploads/`;

    if (!productCategory) {
      return res.status(400).json({
        message: "Invalid Category",
      });
    }

    const newProduct = await Products.create({
      name,
      price,
      image: `${basePath}${req.file.filename}`,
      countInStock,
      description,
      richDescription,
      images,
      brand,
      rating,
      numReviews,
      isFeatured,
      dataCreated,
      category,
    });
    res.status(201).json({
      data: {
        newProduct,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid Product Id",
      });
    }
    const updateOne = await Products.findByIdAndUpdate(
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
        message: "Product is Not Found",
      });
    }
    res.status(200).json({
      message: "Product Updated Successfully",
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

const delProduct = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid Product Id",
      });
    }
    const deleteProduct = await Products.deleteOne({ _id: id });

    if (deleteProduct.deletedCount == 0) {
      return res.status(404).json({
        message: "Product is Not Found",
      });
    }
    res.status(200).json({
      message: "Product Deleted Successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const getCount = async (req, res) => {
  try {
    const productsCount = await Products.countDocuments();
    res.status(200).json({
      productsCount,
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};
const getFeatured = async (req, res) => {
  try {
    const count = req.params.count ? +req.params.count : 0;
    const featuredProducts = await Products.find({ isFeatured: true }).limit(
      count
    );
    res.status(200).json({
      featuredProducts,
    });
  } catch (error) {
    res.status(500).json({
      message: "Something Went Wrong",
      error: error.message,
    });
  }
};

const addGallery = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid Product Id",
      });
    }
    if (!req.files) {
      return res.status(400).json({ message: "Image is required" });
    }
    const files = req.files;
    const imagesPaths = [];
    const basePath = `${req.protocol}://${req.get("host")}/public/uploads/`;
    files.map((file) => {
      imagesPaths.push(`${basePath}${file.filename}`);
    });

    const updateOne = await Products.findByIdAndUpdate(
      id,
      {
        images: imagesPaths,
      },
      {
        new: true,
      }
    );
    if (!updateOne) {
      return res.status(404).json({
        message: "Product is Not Found",
      });
    }
    res.status(200).json({
      message: "Product Updated Successfully",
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
const getProductsByCategory = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid Product Id",
      });
    }
    const category = await Categories.findById(id);
    if (!category) {
      return res.status(404).json({
        message: "No category found",
      });
    }
    const products = await Products.find({ category: id });

    res.status(200).json({
      data: {
        products,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

module.exports = {
  getAllProduct,
  addProduct,
  getProduct,
  updateProduct,
  delProduct,
  getCount,
  getFeatured,
  addGallery,
  getProductsByCategory,
};
