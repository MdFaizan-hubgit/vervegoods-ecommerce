process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_vervegoods';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const app = require('../app');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Address = require('../models/Address');
const Review = require('../models/Review');

const TEST_MONGO_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/vervegoods_test';

let server;
let baseUrl;
let adminToken;
let customerToken;
let categoryId;
let productId;
let orderId;

const apiRequest = async (path, { method = 'GET', body, token } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  return { status: res.status, data };
};

test.before(async () => {
  await mongoose.connect(TEST_MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
    Cart.deleteMany({}),
    Wishlist.deleteMany({}),
    Address.deleteMany({}),
    Review.deleteMany({}),
  ]);

  const adminHash = await bcrypt.hash('Admin@123', 10);
  await User.create({
    name: 'Test Admin',
    email: 'admin@test.com',
    passwordHash: adminHash,
    role: 'admin',
  });

  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('1. Health endpoint returns 200', async () => {
  const { status, data } = await apiRequest('/health');
  assert.equal(status, 200);
  assert.equal(data.success, true);
});

test('2. Auth registration, validation, duplicate check & login', async () => {
  // Invalid short password
  const invalid = await apiRequest('/auth/register', {
    method: 'POST',
    body: { name: 'Riya', email: 'riya@test.com', password: '123' },
  });
  assert.equal(invalid.status, 400);

  // Valid customer registration (role escalation attempt ignored)
  const reg = await apiRequest('/auth/register', {
    method: 'POST',
    body: { name: 'Riya', email: 'riya@test.com', password: 'Password123', role: 'admin' },
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.data.user.role, 'customer');
  assert.equal(reg.data.user.passwordHash, undefined);
  customerToken = reg.data.token;

  // Duplicate email
  const dup = await apiRequest('/auth/register', {
    method: 'POST',
    body: { name: 'Riya Dup', email: 'riya@test.com', password: 'Password123' },
  });
  assert.equal(dup.status, 409);

  // Admin login
  const adminLogin = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email: 'admin@test.com', password: 'Admin@123' },
  });
  assert.equal(adminLogin.status, 200);
  assert.equal(adminLogin.data.user.role, 'admin');
  adminToken = adminLogin.data.token;
});

test('3. Role-based authorization blocks customer from admin routes', async () => {
  const res = await apiRequest('/admin/dashboard', { token: customerToken });
  assert.equal(res.status, 403);

  const prodRes = await apiRequest('/products', {
    method: 'POST',
    token: customerToken,
    body: { name: 'Unauthorized Item' },
  });
  assert.equal(prodRes.status, 403);
});

test('4. Admin creates category and product; public catalogue filters them', async () => {
  const catRes = await apiRequest('/categories', {
    method: 'POST',
    token: adminToken,
    body: { name: 'Audio Gear', description: 'Wireless audio' },
  });
  assert.equal(catRes.status, 201);
  categoryId = catRes.data.category._id;

  const prodRes = await apiRequest('/products', {
    method: 'POST',
    token: adminToken,
    body: {
      name: 'Studio Headphones Pro',
      sku: 'VG-TEST-01',
      description: 'Studio grade wireless noise cancelling headphones.',
      price: 4999,
      stock: 5,
      categoryId,
      variants: { colors: ['Black'], sizes: ['One Size'] },
      isFeatured: true,
    },
  });
  assert.equal(prodRes.status, 201);
  productId = prodRes.data.product._id;

  const listRes = await apiRequest('/products?search=Headphones&category=audio-gear');
  assert.equal(listRes.status, 200);
  assert.equal(listRes.data.products.length, 1);
});

test('5. End-to-end cart, stock validation, order checkout, mock payment, and admin fulfillment', async () => {
  // Exceeding stock fails
  const overStock = await apiRequest('/cart', {
    method: 'POST',
    token: customerToken,
    body: { productId, quantity: 10 },
  });
  assert.equal(overStock.status, 400);

  // Add valid quantity (2)
  const addCart = await apiRequest('/cart', {
    method: 'POST',
    token: customerToken,
    body: { productId, quantity: 2, variant: { color: 'Black', size: 'One Size' } },
  });
  assert.equal(addCart.status, 200);
  assert.equal(addCart.data.summary.itemCount, 2);

  // Save address
  const addrRes = await apiRequest('/addresses', {
    method: 'POST',
    token: customerToken,
    body: {
      fullName: 'Riya Sharma',
      phone: '9876543210',
      street: '42 MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
    },
  });
  assert.equal(addrRes.status, 201);

  // Place order
  const orderRes = await apiRequest('/orders', {
    method: 'POST',
    token: customerToken,
    body: { addressId: addrRes.data.address._id, paymentMethod: 'MOCK_UPI' },
  });
  assert.equal(orderRes.status, 201);
  orderId = orderRes.data.order._id;
  assert.equal(orderRes.data.order.orderStatus, 'Placed');

  // Verify stock decremented from 5 to 3
  const prodCheck = await apiRequest(`/products/${productId}`);
  assert.equal(prodCheck.data.product.stock, 3);

  // Mock payment success
  const payRes = await apiRequest(`/orders/${orderId}/mock-payment`, {
    method: 'POST',
    token: customerToken,
    body: { outcome: 'success', method: 'MOCK_UPI' },
  });
  assert.equal(payRes.status, 200);
  assert.equal(payRes.data.order.paymentStatus, 'Paid');
  assert.equal(payRes.data.order.orderStatus, 'Confirmed');

  // Admin advances fulfillment status
  const shipRes = await apiRequest(`/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    token: adminToken,
    body: { orderStatus: 'Shipped', note: 'Dispatched' },
  });
  assert.equal(shipRes.status, 200);
  assert.equal(shipRes.data.order.orderStatus, 'Shipped');
});

test('6. Customer posts review and product rating updates', async () => {
  const revRes = await apiRequest(`/products/${productId}/reviews`, {
    method: 'POST',
    token: customerToken,
    body: { rating: 5, title: 'Awesome', comment: 'Crystal clear sound quality.' },
  });
  assert.equal(revRes.status, 201);
  assert.equal(revRes.data.ratingSummary.ratingAverage, 5);
  assert.equal(revRes.data.ratingSummary.reviewCount, 1);
});
