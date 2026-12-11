const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Razorpay = require('razorpay');
require('dotenv').config();

// Models
const Product = require('./models/Product');
const Order = require('./models/Order');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Razorpay Instance Setup (Test Keys)
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_1DP51P51P51P51',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'Whx0x0x0x0x0x0x0x0x0x0x0'
});

// ==================== PAYMENT ROUTE ====================

// 1. Create Razorpay Payment Order
app.post('/api/payment/create-order', async (req, res) => {
    try {
        const { amount } = req.body;
        const options = {
            amount: Number(amount) * 100, // Amount in paise
            currency: "INR",
            receipt: `receipt_${Date.now()}`
        };

        const paymentOrder = await razorpay.orders.create(options);
        res.status(200).json(paymentOrder);
    } catch (error) {
        console.error("❌ Razorpay Order Creation Error:", error);
        res.status(500).json({ message: 'Failed to create payment order', error: error.message });
    }
});

// ==================== PRODUCT ROUTES ====================

// 2. Add New Product
app.post('/api/products', async (req, res) => {
    try {
        const newProduct = new Product(req.body);
        const savedProduct = await newProduct.save();
        res.status(201).json(savedProduct);
    } catch (error) {
        res.status(400).json({ message: 'Failed to add product', error: error.message });
    }
});

// 3. Get All Products
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching products', error: error.message });
    }
});

// ==================== ORDER ROUTES ====================

// 4. Create New Order API (Saves after Payment/COD)
app.post('/api/orders', async (req, res) => {
    try {
        console.log("📥 Incoming Order Data:", req.body);
        const newOrder = new Order(req.body);
        await newOrder.save();
        res.status(201).json({ message: 'Order placed successfully!', order: newOrder });
    } catch (error) {
        console.error("❌ ORDER SAVE ERROR:", error);
        res.status(500).json({ error: 'Failed to place order', details: error.message });
    }
});

// 5. Get All Orders API (Admin view)
app.get('/api/orders', async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch orders" });
    }
});

// Test Route
app.get('/', (req, res) => {
    res.send('AEROX Shoe Store API is Running...');
});

// Server & DB Setup
const PORT = process.env.PORT || 8000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fashion_shoe_store';

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB Database Connected Successfully!');
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => console.error('❌ Database Connection Error:', err));