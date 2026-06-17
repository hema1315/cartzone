const express = require("express");
const app = express();
const mongoose = require("mongoose");
const dotenv = require("dotenv").config();
const url = process.env.MONGO_URL;
const port = process.env.PORT;
const path = require("path");

const cors = require("cors");

const productsRoute = require("./Routes/productsRoute");
const categoriesRoute = require("./Routes/categoriesRouts");
const usersRoute = require("./Routes/usersRoute");
const ordersRoute = require("./Routes/ordersRoute");
const errorHandler = require("./helpers/error");

app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:1234",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

mongoose
  .connect(url, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useFindAndModify: false,
  })
  .then(() => {
    console.log("connected");
  });

app.use(
  "/public/uploads",
  express.static(path.join(__dirname, "public/uploads"))
);

app.use("/api/v1/products", productsRoute);
app.use("/api/v1/categories", categoriesRoute);
app.use("/api/v1/users", usersRoute);
app.use("/api/v1/orders", ordersRoute);

app.use(errorHandler);

app.listen(port, () => {
  console.log(port);
});
