# VerveGoods — Full-Stack E-Commerce Platform (Capstone Project 3)

A complete, production-structured **MERN Stack E-Commerce Platform** built strictly in accordance with the **Full-Stack Web Development Capstone Project Handbook (Domain 03 — E-Commerce Platform)**.

---

## 1. Project Overview & Key Features

**VerveGoods** is an end-to-end online shopping and store administration application with persistent MongoDB storage, JWT authentication, bcrypt password hashing, and role-based access control (`customer` and `admin`).

### Customer Features
- **Authentication & Security**: Register, Sign In, Sign Out, Change Password, and Forgot/Reset Password flow with JWT bearer tokens.
- **Product Discovery**: Home showcase, category browsing, keyword search, price range filter, in-stock toggle, sorting (newest, price, rating, name), and pagination.
- **Product Details**: Multi-image gallery, interactive color/size variant selection, live stock badges (`In Stock`, `Only X left`, `Out of Stock`), product highlights, and customer ratings/reviews.
- **Persistent Cart & Wishlist**: MongoDB-backed shopping cart and wishlist per user, stock-validated quantity controls, automatic shipping/tax calculation, and confirmation modals for destructive actions.
- **Checkout & Address Book**: Saved delivery addresses (CRUD + default address) and inline address creation during checkout.
- **Sandbox Payment Simulation**: Clearly labelled **Test / Sandbox Payment Gateway** (`MOCK_CARD`, `MOCK_UPI`, `MOCK_NETBANKING`, `COD`) with explicit **Simulate Success** and **Simulate Failure** flows — **no real card data is ever collected**.
- **Order Tracking & Cancellation**: Order confirmation screen, order history with status filters, visual 4-stage fulfillment stepper (`Placed` → `Confirmed` → `Shipped` → `Delivered`), tracking timeline, and customer order cancellation (which automatically restores inventory).

### Admin Features
- **Admin Analytics Dashboard**: Total revenue, average order value, total orders, pending fulfillment count, orders-by-status breakdown, low-stock alerts, and recent orders.
- **Product Inventory CRUD**: Create, edit, restock, feature, and delete products with SKU uniqueness and confirmation dialogs.
- **Category Management CRUD**: Create, edit, hide/show, and delete categories (with validation preventing deletion of categories linked to active products).
- **Order Fulfillment Console**: Search/filter all customer orders and transition order statuses (`Placed`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled` with automatic stock restoration).

---

## 2. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router DOM v7, Tailwind CSS v4, Axios, Lucide Icons |
| **Backend** | Node.js, Express.js, Helmet, CORS, Morgan |
| **Database** | MongoDB + Mongoose ODM |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) + Password Hashing (`bcryptjs`) |
| **Testing** | Node.js built-in Test Runner (`node:test`) + HTTP integration tests |

---

## 3. Folder Structure

```text
vervegoods-ecommerce/
├── client/                         # React + Vite + Tailwind frontend
│   ├── public/images/              # Local studio product & category assets
│   └── src/
│       ├── components/             # Navbar, Footer, Layout, ProductCard, ConfirmModal, ProtectedRoute
│       ├── context/                # AuthContext, CartContext, ToastContext
│       ├── pages/                  # Storefront, Auth, Cart, Wishlist, Checkout, Payment, Orders, Profile
│       │   └── admin/              # AdminLayout, AdminDashboardPage, AdminProductsPage, AdminProductFormPage, AdminCategoriesPage, AdminOrdersPage
│       ├── services/               # Axios API client with JWT interceptor
│       └── utils/                  # Currency, date, stock & order status formatters
├── server/                         # Node.js + Express + Mongoose backend
│   ├── config/                     # MongoDB connection setup (db.js)
│   ├── controllers/                # Route business logic & validation
│   ├── middleware/                 # JWT protect, role authorize, centralized errorHandler
│   ├── models/                     # Mongoose schemas (User, Address, Category, Product, Cart, Wishlist, Order, Review)
│   ├── routes/                     # REST API route definitions
│   ├── seed/                       # Demo database seeder (seed.js)
│   ├── tests/                      # Automated API integration tests (api.test.js)
│   └── utils/                      # AppError, asyncHandler, generateToken, slugify
└── README.md
```

---

## 4. Database Schema / Model Overview

1. **User**: `name`, `email` (unique), `passwordHash` (hidden), `role` (`customer` | `admin`), `phone`, `resetTokenHash`, `resetTokenExpires`
2. **Address**: `userId` (ref `User`), `label`, `fullName`, `phone`, `street`, `apartment`, `city`, `state`, `postalCode`, `country`, `isDefault`
3. **Category**: `name` (unique), `slug` (unique), `description`, `image`, `isActive`
4. **Product**: `name`, `slug` (unique), `sku` (unique), `brand`, `description`, `highlights[]`, `price`, `compareAtPrice`, `images[]`, `categoryId` (ref `Category`), `stock`, `variants: { colors[], sizes[] }`, `status`, `isFeatured`, `ratingAverage`, `reviewCount`
5. **Cart**: `userId` (ref `User`, unique), `items: [{ productId, variant, quantity, priceSnapshot }]`
6. **Wishlist**: `userId` (ref `User`, unique), `productIds[]` (ref `Product`)
7. **Order**: `orderNumber` (unique), `userId` (ref `User`), `addressSnapshot`, `itemsSnapshot[]`, `totals: { subtotal, shipping, tax, discount, total }`, `paymentMethod`, `paymentStatus`, `paymentRef`, `orderStatus`, `statusHistory[]`
8. **Review**: `userId` (ref `User`), `productId` (ref `Product`), `rating` (1–5), `title`, `comment` (unique per user+product)

---

## 5. REST API Endpoint Reference

### Authentication & Profile (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new customer account |
| `POST` | `/api/auth/login` | Public | Sign in and receive JWT access token |
| `POST` | `/api/auth/logout` | Public | Sign out acknowledgement |
| `POST` | `/api/auth/forgot-password` | Public | Generate password reset verification code |
| `POST` | `/api/auth/reset-password` | Public | Reset password using verification code |
| `GET` | `/api/auth/me` | Protected | Fetch authenticated user profile |
| `PUT` | `/api/auth/profile` | Protected | Update name, phone, or avatar |
| `PUT` | `/api/auth/change-password` | Protected | Change password after verifying current password |

### Addresses (`/api/addresses`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/addresses` | Protected | List current user's saved addresses |
| `POST` | `/api/addresses` | Protected | Create a saved delivery address |
| `PUT` | `/api/addresses/:id` | Owner | Update address or set as default |
| `DELETE` | `/api/addresses/:id` | Owner | Delete saved address |

### Categories & Products (`/api/categories`, `/api/products`, `/api/reviews`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categories` | Public | List active categories with product counts |
| `POST` | `/api/categories` | Admin | Create category |
| `PUT` | `/api/categories/:id` | Admin | Update category |
| `DELETE` | `/api/categories/:id` | Admin | Delete category (blocked if products exist) |
| `GET` | `/api/products` | Public | Search, filter, sort, and paginate products |
| `GET` | `/api/products/:idOrSlug` | Public | Fetch product details and reviews |
| `POST` | `/api/products` | Admin | Create product |
| `PUT` | `/api/products/:id` | Admin | Update product / restock |
| `DELETE` | `/api/products/:id` | Admin | Delete product and clean cart/wishlist refs |
| `POST` | `/api/products/:productId/reviews` | Protected | Create or update product review & rating |
| `DELETE` | `/api/reviews/:id` | Owner / Admin | Delete review |

### Cart, Wishlist & Orders (`/api/cart`, `/api/wishlist`, `/api/orders`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cart` | Protected | Fetch persistent user cart + totals |
| `POST` | `/api/cart` | Protected | Add item to cart (with stock validation) |
| `PUT` | `/api/cart/:itemId` | Protected | Update cart item quantity |
| `DELETE` | `/api/cart/:itemId` | Protected | Remove item from cart |
| `DELETE` | `/api/cart` | Protected | Clear entire cart |
| `GET` | `/api/wishlist` | Protected | Fetch saved wishlist products |
| `POST` | `/api/wishlist/toggle` | Protected | Toggle product in/out of wishlist |
| `POST` | `/api/orders` | Protected | Validate stock, decrement inventory, create order |
| `POST` | `/api/orders/:id/mock-payment` | Owner | Simulate sandbox payment (`success` / `failed`) |
| `GET` | `/api/orders/my` | Protected | List customer's orders |
| `GET` | `/api/orders/:id` | Owner / Admin | Fetch order details & tracking history |
| `PATCH` | `/api/orders/:id/cancel` | Owner / Admin | Cancel eligible order & restore stock |

### Administration (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Admin | Revenue, order metrics, low-stock alerts, recent orders |
| `GET` | `/api/admin/orders` | Admin | Search and filter all store orders |
| `PATCH` | `/api/admin/orders/:id/status` | Admin | Update order fulfillment status |
| `GET` | `/api/admin/users` | Admin | List registered users and order metrics |

---

## 6. Environment Variables (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/vervegoods_ecommerce
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

---

## 7. Local Setup & Run Instructions

### Prerequisites
- Node.js v18+ (tested on Node v24)
- MongoDB Community Server running on `127.0.0.1:27017` (or a MongoDB Atlas URI in `MONGODB_URI`)

### Step 1: Install Dependencies
```bash
cd server
npm install

cd ../client
npm install
```

### Step 2: Seed Demo Data
```bash
cd server
npm run seed
```

### Step 3: Start Backend & Frontend
In terminal 1 (API server on `http://localhost:5000`):
```bash
cd server
npm run dev
```

In terminal 2 (React storefront on `http://localhost:5173`):
```bash
cd client
npm run dev
```

### Step 4: Run Automated Integration Tests
```bash
cd server
npm test
```

---

## 8. Deploying Live on Vercel (Full-Stack Single Project)

This repository includes `vercel.json` and `api/index.js` so both the React frontend (`client/`) and Express REST API (`server/`) deploy seamlessly on a single Vercel project:

1. Create a free **MongoDB Atlas** cluster (M0), allow Network Access (`0.0.0.0/0` for Vercel serverless), and copy your connection string (`MONGODB_URI`).
2. Seed your Atlas cluster once from your machine:
   ```cmd
   set MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/vervegoods_ecommerce
   node server/seed/seed.js
   ```
3. Import `MdFaizan-hubgit/vervegoods-ecommerce` on [Vercel](https://vercel.com) (leave Root Directory as `./`).
4. Add these **Environment Variables** in Vercel Project Settings:
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a long random secret string
   - `JWT_EXPIRES_IN` = `7d`
5. Click **Deploy** — Vercel serves the React SPA from `client/dist` and routes all `/api/*` requests to `api/index.js`.

---

## 9. Demo Credentials (Seeded Accounts)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@vervegoods.com` | `Admin@123` |
| **Customer** | `customer@vervegoods.com` | `Customer@123` |

*(The Login page also provides quick one-click "Fill Customer Demo" and "Fill Admin Demo" buttons for evaluation convenience.)*

---

## 10. Viva / End-to-End Walkthrough Script

1. **Admin Setup**: Sign in as Admin (`admin@vervegoods.com`), inspect `/admin` KPIs and low-stock alerts, then create or edit a product under `/admin/products`.
2. **Customer Discovery**: Sign out or open an incognito window, browse `/products`, filter by category, price, and keyword search, then inspect a product page with variants and customer reviews.
3. **Cart & Checkout**: Register or sign in as Customer (`customer@vervegoods.com`), add items to cart & wishlist, refresh the page to confirm MongoDB persistence, and proceed to `/checkout`.
4. **Sandbox Payment**: Place the order, test the clearly labelled **Sandbox Payment Gateway** (`Simulate Payment Success` or `Simulate Payment Failure` + retry).
5. **Fulfillment & Tracking**: Sign in as Admin to advance the order from `Confirmed` → `Shipped` → `Delivered`, then view the updated tracking stepper as Customer under `/orders/:id`.
