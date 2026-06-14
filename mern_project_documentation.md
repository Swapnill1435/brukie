# BRUKIE (ArtVerse) — MERN Stack Project Documentation

Welcome to the official documentation for **BRUKIE (ArtVerse)**, a premium e-commerce platform designed for Gen-Z wall art collectors (Marvel, DC, Anime, Gaming, 3D Sculptures, Sci-Fi, and custom art). This document outlines the application architecture, directory structure, data models, API endpoints, design system, and key client-server integrations.

---

## 1. Project Directory Structure

The project is structured as a decoupled monorepo containing a `client` (frontend) and `server` (backend):

```
AKSHAY/
├── client/                     # Frontend Vite + React Application
│   ├── src/
│   │   ├── assets/             # Brand logos & static assets
│   │   ├── components/         # Shared UI Components (Navbar, CartDrawer, etc.)
│   │   ├── context/            # React Contexts (AuthContext, CartContext)
│   │   ├── pages/              # Main Application Pages (HomePage, ShopPage, etc.)
│   │   ├── utils/              # API Client (Axios) with intercepts
│   │   ├── App.jsx             # React Routes & route guards
│   │   ├── App.css             # Page layout & responsive styles
│   │   ├── index.css           # Global Design System & CSS custom properties
│   │   └── main.jsx            # Application mount point
│   ├── package.json            # Client dependencies (axios, Lucide-React, Swiper)
│   └── vite.config.js          # Vite configuration
│
└── server/                     # Backend Node.js + Express Application
    ├── config/
    │   └── db.js               # Mongoose MongoDB Atlas connection
    ├── controllers/            # Controller controllers (Auth, Product, Cart, Order)
    ├── middleware/             # Auth guards, upload, & global error handling
    ├── models/                 # Mongoose schemas (User, Product, Cart, Order)
    ├── routes/                 # Express API routes
    ├── uploads/                # Local storage for product images
    ├── utils/
    │   └── seeder.js           # Seed script for mockup products
    ├── .env                    # System environmental configurations
    ├── server.js               # Entry point of the Express API
    └── package.json            # Server dependencies (bcryptjs, jsonwebtoken, multer)
```

---

## 2. Technology Stack

### Frontend (Client)
*   **React (v19)**: Component-based UI rendering.
*   **Vite**: Fast development build tool.
*   **React Router DOM (v7)**: Client-side routing, protected auth-gates, and query string state management.
*   **Axios**: HTTP client featuring request & response interceptors to automatically forward JWT Bearer tokens and intercept global authorization failures (401).
*   **Lucide React**: Modern iconography system.
*   **Vanilla CSS**: Pure CSS custom properties (variables) representing a dark-mode theme featuring:
    *   *Glassmorphism UI components* (backdrop blur, subtle border lines).
    *   *Crystal Mirror Logo sweeps* (CSS animation utilizing skew offsets).
    *   *Interactive background canvas elements* (floating interactive light particles).

### Backend (Server)
*   **Node.js & Express.js**: RESTful API service.
*   **MongoDB & Mongoose**: NoSQL document store with structured data object modeling.
*   **JSON Web Tokens (JWT)**: Stateless authorization keys passed via HTTP Headers (`Authorization: Bearer <token>`).
*   **BcryptJS**: Adaptive one-way password hashing (salt factor of 12).
*   **Multer**: Handling multipart/form-data for file uploads.
*   **Helmet & CORS**: Security HTTP headers and Cross-Origin Resource Sharing rules.
*   **Express Rate Limit**: Rate limiting on API routes to avoid Denial of Service attacks.

---

## 3. Database Schemas (Mongoose Models)

### A. User Model (`server/models/User.js`)
Stores user profiles, access credentials, shipping details, and items marked as favorite.
```javascript
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar: { type: String, default: '' },
  addresses: [{
    fullName: String,
    phone: String,
    street: String,
    city: String,
    state: String,
    pincode: String,
    isDefault: { type: Boolean, default: false }
  }],
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }]
}, { timestamps: true });
```
*   **Hooks**: `pre('save')` hashes raw password values using `bcrypt.hash` only if modified.
*   **Methods**: `comparePassword(enteredPassword)` compares input passwords to hashed records.

### B. Product Model (`server/models/Product.js`)
Supports product specifications, frame categorization, stock level alerts, and customer reviews.
```javascript
const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  discountPrice: { type: Number, default: 0 },
  category: { 
    type: String, 
    required: true, 
    enum: ['Marvel', 'DC', 'Anime', '3D Art', 'Gaming', 'Custom', 'Sci-Fi'] 
  },
  tags: [{ type: String }],
  images: [{ type: String }],
  stock: { type: Number, required: true, default: 10, min: 0 },
  sold: { type: Number, default: 0 },
  reviews: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }],
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  dimensions: { type: String, default: '' },
  material: { type: String, default: '' },
  frameType: { 
    type: String, 
    enum: ['Framed', 'Unframed', 'Canvas', '3D Layered', 'Poster'], 
    default: 'Poster' 
  }
}, { timestamps: true });
```
*   **Hooks**: `pre('save')` creates SEO URL slugs using `slugify`.
*   **Methods**: `calcAverageRating()` recalculates rating score whenever new reviews are submitted.

### C. Cart Model (`server/models/Cart.js`)
Caches items currently selected for checkout.
```javascript
const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    price: { type: Number, required: true }
  }]
}, { timestamps: true });
```
*   **Virtuals**: `totalPrice` aggregates `price * quantity` across all active items.

### D. Order Model (`server/models/Order.js`)
Logs confirmed orders, transaction stats, and shipping timelines.
```javascript
const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true }
  }],
  shippingAddress: {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true }
  },
  paymentMethod: { type: String, enum: ['COD', 'Online'], default: 'COD' },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' },
  orderStatus: { 
    type: String, 
    enum: ['Processing', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'], 
    default: 'Processing' 
  },
  itemsPrice: { type: Number, required: true },
  shippingPrice: { type: Number, default: 0 },
  totalPrice: { type: Number, required: true },
  trackingId: { type: String, default: '' },
  deliveredAt: { type: Date },
  notes: { type: String, default: '' }
}, { timestamps: true });
```

---

## 4. API Endpoint Matrix

### A. Authentication & User Profile (`/api/auth`)
| Method | Route | Description | Access |
| :--- | :--- | :--- | :--- |
| **POST** | `/register` | Register a new user | Public |
| **POST** | `/login` | Authenticate user & return JWT Token | Public |
| **GET** | `/me` | Get logged-in user profile with wishlist populated | Private |
| **PUT** | `/profile` | Edit user profile properties (name, avatar) | Private |
| **POST** | `/address` | Append new delivery address | Private |
| **PUT** | `/wishlist/:productId` | Toggle product ID presence inside wishlist | Private |

### B. Catalog Management (`/api/products`)
| Method | Route | Description | Access |
| :--- | :--- | :--- | :--- |
| **GET** | `/` | Fetch all products with search, sorting, categories and limits | Public |
| **GET** | `/categories` | Fetch list of distinct active categories | Public |
| **GET** | `/:id` | Fetch details of a single product | Public |
| **POST** | `/` | Create a product containing uploaded images | Private/Admin |
| **PUT** | `/:id` | Edit details / upload images of existing products | Private/Admin |
| **DELETE**| `/:id` | Remove product entry | Private/Admin |
| **POST** | `/:id/reviews` | Submit product review comment & score (max 1 review/user) | Private |

### C. Cart Operations (`/api/cart`)
| Method | Route | Description | Access |
| :--- | :--- | :--- | :--- |
| **GET** | `/` | Fetch current user's cart | Private |
| **POST** | `/` | Add item/quantity to cart (validates inventory levels) | Private |
| **PUT** | `/:itemId` | Edit item quantities (deletes if $\le 0$) | Private |
| **DELETE**| `/:itemId` | Delete item from cart | Private |
| **DELETE**| `/clear` | Clear cart items array | Private |

### D. Order Fulfillment (`/api/orders`)
| Method | Route | Description | Access |
| :--- | :--- | :--- | :--- |
| **POST** | `/` | Checkout cart, deduct inventory, reset cart to empty | Private |
| **GET** | `/mine` | Fetch logged-in user's order lists (paginated) | Private |
| **GET** | `/:id` | Fetch order detail by ID | Private / Owner |
| **PUT** | `/:id/cancel` | Cancel order (valid only during Processing/Confirmed) | Private / Owner |
| **GET** | `/` | List all orders with filters | Private/Admin |
| **GET** | `/admin/stats` | Aggregate total revenue, active orders count, product catalog | Private/Admin |
| **PUT** | `/:id/status` | Modify order status (Processing, Shipped, Delivered, etc.) | Private/Admin |

---

## 5. Middleware Implementations

1.  **Authorization Protector (`protect`)**: Resolves header authorization parameters:
    ```javascript
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    ```
2.  **Admin Guard (`adminOnly`)**: Restricts routes to users whose `role` strictly equals `'admin'`.
3.  **File Uploader (`upload`)**: Built using `multer` to handle image uploading tasks. Includes filter checking (`fileFilter`) restricting input attachments strictly to standard images (`jpeg`, `jpg`, `png`, `gif`, `webp`), limiting payload file size to 10MB.
4.  **Error Handling Interceptor (`errorHandler`)**: Consolidates runtime errors. Detects Cast Errors, Validation issues, or custom throwing messages, responding in standard format:
    ```json
    {
      "success": false,
      "message": "Error details..."
    }
    ```

---

## 6. Frontend Architecture & Design Elements

### Shared Contexts
*   **`AuthContext`**: Exposes authentication operations: `login`, `register`, `logout`, and profile refresh. Automatically stores current sessions in `localStorage`.
*   **`CartContext`**: Synchronizes cart state from database. Automatically computes item counters and coordinates checkout summaries.

### Unique Client Interactions & Visual Features
*   **Parallax Canvas Backdrop**: An animated `<canvas>` particle loop rendered directly behind the home page hero content, providing an interactive, floating bubble atmosphere.
*   **Interactive 3D Layer Stack**: Visual mockup on the home page utilizing absolute depth levels (`transform: translateZ(...)`) mimicking the premium 3D layered MDF wood frames.
*   **Crystal Mirror Logo Sweep Effect**: Custom CSS shine lines passing periodically across the `BRUKiE` wordmark.
*   **Dynamic Marquee**: Fast-scrolling marquee track showcasing trending terms (Naruto, Batman, Spider-Man, Gojo).
*   **Dynamic Search Param Syncing**: Modifying search parameters directly updates URLs using `useSearchParams`. This enables robust back/forward navigation and links sharing with filter states preserved.
*   **Visual Indicators & Notifications**: Custom success state checkmarks (e.g. `✓ Added!`) on the quick-add buttons alongside calculated target prompts for free shipping (₹999 free-shipping baseline).

---

## 7. Operational Guidelines for Dev Setup

To execute the MERN stack application locally:

### Server Setup:
1. Navigate to `/server`.
2. Configure `.env` file with `MONGO_URI`, `JWT_SECRET`, and `PORT`.
3. Run `npm install` to load server modules.
4. Populate database: `npm run seed` to run `utils/seeder.js`.
5. Launch API Server: `npm run dev` to start Nodemon reload.

### Client Setup:
1. Navigate to `/client`.
2. Run `npm install` to load browser modules.
3. Start React application: `npm run dev` to launch Vite on port 5173.
