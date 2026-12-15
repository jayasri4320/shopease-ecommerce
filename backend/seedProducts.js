require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Product = require("./models/Product");

const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;
const products = [
  { name: "Nova Wireless Headphones", category: "Electronics", price: 2499, stock: 18, description: "Immersive everyday audio with a clean, comfortable over-ear fit.", image: photo("photo-1505740420928-5e560c06d30e") },
  { name: "Pulse Smart Watch", category: "Electronics", price: 3299, stock: 14, description: "A sleek companion for your notifications, routines and daily goals.", image: photo("photo-1523275335684-37898b6baf30") },
  { name: "Everyday Laptop", category: "Electronics", price: 48999, stock: 7, description: "A modern workspace essential for study, work and creativity.", image: photo("photo-1496181133206-80ce9b88a853") },
  { name: "Instant Camera", category: "Electronics", price: 5999, stock: 9, description: "Capture little moments and turn them into keepsakes.", image: photo("photo-1516035069371-29a1b244cc32") },
  { name: "Classic Street Sneakers", category: "Fashion", price: 2199, stock: 22, description: "Easy-to-style everyday sneakers with a timeless silhouette.", image: photo("photo-1542291026-7eec264c27ff") },
  { name: "Soft Knit Sweater", category: "Fashion", price: 1799, stock: 16, description: "A cosy layering piece made for relaxed days and cool evenings.", image: photo("photo-1576566588028-4147f3842f27") },
  { name: "Minimal Crossbody Bag", category: "Fashion", price: 1499, stock: 12, description: "A compact carry-all that keeps your daily essentials close.", image: photo("photo-1548036328-c9fa89d128fa") },
  { name: "Everyday Sunglasses", category: "Fashion", price: 999, stock: 25, description: "A versatile finishing touch for sunny-day plans.", image: photo("photo-1511499767150-a48a237f0083") },
  { name: "Ceramic Table Lamp", category: "Home & Kitchen", price: 1899, stock: 10, description: "Warm ambient lighting to make your favourite corner feel special.", image: photo("photo-1507473885765-e6ed057f782c") },
  { name: "Nordic Lounge Chair", category: "Home & Kitchen", price: 8999, stock: 4, description: "A simple statement seat for a calm, comfortable space.", image: photo("photo-1503602642458-232111445657") },
  { name: "Stoneware Dinner Set", category: "Home & Kitchen", price: 2499, stock: 11, description: "An understated tableware set for everyday meals and hosting.", image: photo("photo-1490312278390-ab64016e0aa9") },
  { name: "Brew Coffee Maker", category: "Home & Kitchen", price: 3499, stock: 8, description: "Bring a comforting café-style ritual into your morning routine.", image: photo("photo-1495474472287-4d71bcdd2085") },
  { name: "Daily Glow Skincare Set", category: "Beauty", price: 1599, stock: 20, description: "A simple self-care set for a fresh-feeling daily routine.", image: photo("photo-1608248543803-ba4f8c70ae0b") },
  { name: "Botanical Eau de Parfum", category: "Beauty", price: 2299, stock: 13, description: "A graceful fragrance pick for everyday moments and evenings out.", image: photo("photo-1594035910387-fea47794261f") },
  { name: "Silk Touch Hair Brush", category: "Beauty", price: 599, stock: 30, description: "A practical grooming essential for your daily getting-ready routine.", image: photo("photo-1522335789203-aabd1fc54bc9") },
  { name: "Hydrating Face Cream", category: "Beauty", price: 849, stock: 19, description: "A lightweight-feel moisturiser to complete your skincare shelf.", image: photo("photo-1556228578-0d85b1a4d571") }
];

async function seed() {
  try {
    await connectDB();
    const operations = products.map(product => ({
      updateOne: { filter: { name: product.name }, update: { $set: product }, upsert: true }
    }));
    const result = await Product.bulkWrite(operations);
    console.log(`Product catalogue ready. Added: ${result.upsertedCount}; updated: ${result.modifiedCount}. Total seed items: ${products.length}.`);
  } catch (error) {
    console.error("Could not seed products:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
seed();
