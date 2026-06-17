const mongoose = require("mongoose");
const { Schema } = mongoose;

const productsSchema = new Schema({
  name: { type: String, required: true },

  description: { type: String, required: true },

  richDescription: { type: String, default: "" },

  price: { type: Number, required: true },

  countInStock: { type: Number, required: true, min: 0, max: 255 },

  image: {
    type: String,
    default: "",
  },
  images: [
    {
      type: String,
    },
  ],
  brand: {
    type: String,
    default: "",
  },

  rating: {
    type: Number,
    default: 0,
  },
  numReviews: {
    type: Number,
    default: 0,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  dataCreated: {
    type: Date,
    default: Date.now,
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Categories",
    required: true,
  },
});

productsSchema.virtual("id").get(function () {
  return this._id.toHexString();
});


productsSchema.set("toJSON", {
  virtuals: true,
});

module.exports = mongoose.model("Products", productsSchema);
