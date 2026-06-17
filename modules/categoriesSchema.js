const mongoose = require("mongoose");
const { Schema } = mongoose;

const categoriesSchema = new Schema({
  name: { type: String, required: true },

  icon: { type: String },

  color: { type: String },
});

categoriesSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

categoriesSchema.set("toJSON", {
  virtuals: true,
});

module.exports = mongoose.model("Categories", categoriesSchema);
