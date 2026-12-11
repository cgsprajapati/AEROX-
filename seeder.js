const mongoose = require('mongoose');
const Product = require('./models/Product');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fashion_shoe_store';

const products = [
  {
    name: "Lacoste Classic Green Casual Sneakers",
    brand: "Lacoste",
    mainCategory: "Footwear",
    subCategory: "Sneakers",
    price: 1199,
    mrp: 2499,
    sizes: ["7", "8", "9", "10"],
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"],
    isFeatured: true
  },
  {
    name: "Lacoste Classic Black Casual Sneakers",
    brand: "Lacoste",
    mainCategory: "Footwear",
    subCategory: "Sneakers",
    price: 1199,
    mrp: 2499,
    sizes: ["7", "8", "9", "10"],
    images: ["https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600"],
    isFeatured: true
  },
  {
    name: "Puma Printed Light Blue Court Sneakers",
    brand: "Puma",
    mainCategory: "Footwear",
    subCategory: "Sneakers",
    price: 2399,
    mrp: 4999,
    sizes: ["6", "7", "8", "9", "10"],
    images: ["https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600"],
    isFeatured: false
  },
  {
    name: "Skechers Slip-ins Hyper Burst Black",
    brand: "Skechers",
    mainCategory: "Footwear",
    subCategory: "Sneakers",
    price: 599,
    mrp: 1299,
    sizes: ["7", "8", "9", "10", "11"],
    images: ["https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600"],
    isFeatured: false
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log("🎉 Database Seeded Successfully!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
  } finally {
    mongoose.connection.close();
  }
};

seedDB();