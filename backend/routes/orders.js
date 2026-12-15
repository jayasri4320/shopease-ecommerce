
const express = require("express");
const mongoose = require("mongoose");
const auth = require("../middleware/auth");
const Product = require("../models/Product");

const router = express.Router();

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin privileges required."
    });
  }
  next();
}

// Order schema
const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product"
    },
    name: String,
    price: Number,
    quantity: Number
  }],
  total: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    default: "Processing",
    enum: ["Processing", "Shipped", "Delivered", "Cancelled"]
  }
}, { timestamps: true });

const Order =
  mongoose.models.Order ||
  mongoose.model("Order", orderSchema);

// CREATE ORDER - Logged-in customer
router.post("/", auth, async (req, res) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty."
      });
    }

    let total = 0;
    const orderItems = [];

    for (const item of items) {
      if (
        !mongoose.Types.ObjectId.isValid(item.productId) ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1
      ) {
        return res.status(400).json({
          message: "Invalid product or quantity."
        });
      }

      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          message: "Product not found."
        });
      }

      if (product.stock < Number(item.quantity)) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}.`
        });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: Number(item.quantity)
      });

      total += product.price * Number(item.quantity);
    }

    // Reduce stock only after all products have been checked.
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.product,
          stock: { $gte: item.quantity }
        },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updated) {
        return res.status(409).json({
          message: `Stock changed for ${item.name}. Please refresh your cart.`
        });
      }
    }

    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      total,
      status: "Processing"
    });

    res.status(201).json({
      message: "Order placed successfully.",
      order
    });

  } catch (error) {
    console.error("Create order error:", error.message);
    res.status(500).json({
      message: "Could not place your order."
    });
  }
});

// GET MY ORDERS - Logged-in customer
router.get("/my", auth, async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: "Could not load your orders."
    });
  }
});

// GET ALL ORDERS - Admin only
router.get("/all", auth, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// UPDATE ORDER STATUS - Admin only
router.put("/:id/status", auth, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid order ID."
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate("user", "name email");

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    res.json({
      message: "Order status updated successfully.",
      order
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;
