
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || "http://127.0.0.1:5500"
}));

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.send("ShopEase API is running");
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
app.use("/api/orders", require("./routes/orders"));

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server: http://localhost:${PORT}`);
    });
  })
  .catch(error => {
    console.error("Startup failed:", error.message);
    process.exit(1);
  });
