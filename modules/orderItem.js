const mongoose = require("mongoose");
const { Schema } = mongoose;

const orderItemSchema = new Schema({
  quantity: {
    type: Number,
    required: true,
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Products",
    required: true,
  },
});



module.exports = mongoose.model("OrderItem", orderItemSchema);
