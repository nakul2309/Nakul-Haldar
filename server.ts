import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Stripe from "stripe";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Product Generation (Node.js version)
const CATEGORIES = ['Electronics', 'Fashion', 'Home & Kitchen', 'Beauty', 'Books', 'Sports'];
const CATEGORY_KEYWORDS: Record<string, string> = {
  'Electronics': 'gadget,tech,electronic',
  'Fashion': 'clothing,fashion,style',
  'Home & Kitchen': 'kitchen,interior,home',
  'Beauty': 'cosmetics,skincare,beauty',
  'Books': 'book,library,reading',
  'Sports': 'sports,fitness,gym'
};
const COMPANIES = {
  'Electronics': ['TechNova', 'ElectroPulse', 'QuantumGear', 'CircuitMaster', 'VoltEdge'],
  'Fashion': ['UrbanVibe', 'StyleSphere', 'TrendThread', 'ModaFlow', 'ChicCraft'],
  'Home & Kitchen': ['HomeHaven', 'KitchenKudos', 'LivingLuxe', 'PureAbode', 'ChefChoice'],
  'Beauty': ['GlowGaze', 'PurePetal', 'RadiantRoot', 'VelvetVeil', 'SilkSway'],
  'Books': ['InkInsight', 'PagePioneer', 'StoryStream', 'LoreLeaf', 'BoundBliss'],
  'Sports': ['FitForce', 'ActiveApex', 'SprintSpirit', 'PeakPower', 'GoalGetter']
};
const PRODUCTS_FILE = path.join(process.cwd(), "products.json");
const ORDERS_FILE = path.join(process.cwd(), "orders.json");
const USERS_FILE = path.join(process.cwd(), "users.json");

function generateProducts() {
  const products = [];
  const adjectives = ["Premium", "Eco-friendly", "Modern", "Classic", "Ultra", "Smart", "Natural", "Professional", "Minimalist", "Deluxe"];
  const nouns: Record<string, string[]> = {
    'Electronics': ["Headphones", "Speaker", "Watch", "Keyboard", "Mouse", "Monitor", "Camera", "Tablet", "Laptop", "Charger"],
    'Fashion': ["T-Shirt", "Jacket", "Jeans", "Dress", "Scarf", "Hat", "Shoes", "Belt", "Bag", "Sunglasses"],
    'Home & Kitchen': ["Knife", "Blender", "Toaster", "Lamp", "Chair", "Table", "Vase", "Curtain", "Rug", "Mug"],
    'Beauty': ["Serum", "Lipstick", "Mask", "Cream", "Lotion", "Perfume", "Shampoo", "Conditioner", "Soap", "Oil"],
    'Books': ["Novel", "Cookbook", "Guide", "Biography", "Thriller", "History", "Science", "Art", "Poetry", "Journal"],
    'Sports': ["Mat", "Dumbbell", "Ball", "Racket", "Glove", "Helmet", "Jersey", "Shorts", "Bottle", "Bag"]
  };

  let productId = 1;
  const seenNames = new Set();

  // Add some specific high-quality products first
  const specificProducts = [
    { name: "Sony WH-1000XM5", category: "Electronics", price: 29990, company: "Sony" },
    { name: "Apple MacBook Pro", category: "Electronics", price: 129900, company: "Apple" },
    { name: "Nike Air Max 270", category: "Fashion", price: 12995, company: "Nike" },
    { name: "Levi's 501 Original", category: "Fashion", price: 4599, company: "Levi's" },
    { name: "KitchenAid Artisan", category: "Home & Kitchen", price: 35000, company: "KitchenAid" },
    { name: "Nespresso Pixie", category: "Home & Kitchen", price: 15500, company: "Nespresso" },
    { name: "The Alchemist", category: "Books", price: 450, company: "HarperCollins" },
    { name: "Atomic Habits", category: "Books", price: 650, company: "Penguin" },
    { name: "Yoga Mat Pro", category: "Sports", price: 2499, company: "FitForce" },
    { name: "Adidas Ultraboost", category: "Sports", price: 16999, company: "Adidas" }
  ];

  for (const sp of specificProducts) {
    if (!seenNames.has(sp.name)) {
      products.push({
        id: productId.toString(),
        name: sp.name,
        company: sp.company,
        description: `Premium ${sp.name} from ${sp.company}. Best in class features and design.`,
        price: sp.price,
        category: sp.category,
        image: `https://loremflickr.com/800/800/${sp.name.toLowerCase().replace(/\s+/g, ',')},${sp.category.toLowerCase()}/all?lock=${productId}`,
        rating: 4.8,
        reviewsCount: Math.floor(Math.random() * 10000) + 500,
        stock: 50,
        reviews: []
      });
      seenNames.add(sp.name);
      productId++;
    }
  }

  for (const category of CATEGORIES) {
    const companyList = COMPANIES[category as keyof typeof COMPANIES];
    for (let i = 0; i < 250; i++) {
      const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
      const nounList = nouns[category];
      const noun = nounList[Math.floor(Math.random() * nounList.length)];
      const company = companyList[Math.floor(Math.random() * companyList.length)];
      let name = `${adj} ${noun} ${i + 1}`;
      
      // Ensure absolute uniqueness
      if (seenNames.has(name)) {
        name = `${adj} ${noun} ${i + 1} ${Math.floor(Math.random() * 1000)}`;
      }
      seenNames.add(name);

      let price;
      if (category === 'Electronics') price = Math.random() * (25000 - 1000) + 1000;
      else if (category === 'Fashion') price = Math.random() * (5000 - 250) + 250;
      else if (category === 'Home & Kitchen') price = Math.random() * (7500 - 150) + 150;
      else if (category === 'Beauty') price = Math.random() * (2500 - 100) + 100;
      else if (category === 'Books') price = Math.random() * (1500 - 50) + 50;
      else price = Math.random() * (10000 - 200) + 200;

      products.push({
        id: productId.toString(),
        name,
        company,
        description: `This is a ${adj.toLowerCase()} ${noun.toLowerCase()} from ${company}. High quality and durable.`,
        price: parseFloat(price.toFixed(2)),
        category,
        image: `https://loremflickr.com/800/800/${noun.toLowerCase()},${category.toLowerCase().replace(' & ', ',')}/all?lock=${productId}`,
        rating: parseFloat((Math.random() * (5.0 - 3.5) + 3.5).toFixed(1)),
        reviewsCount: Math.floor(Math.random() * 5000) + 10,
        stock: Math.floor(Math.random() * 100),
        reviews: []
      });
      productId++;
    }
  }
  return products;
}

let PRODUCTS: any[] = [];
if (fs.existsSync(PRODUCTS_FILE)) {
  const loaded = JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'));
  // Deduplicate on load
  const uniqueNames = new Set();
  PRODUCTS = loaded.filter((p: any) => {
    if (uniqueNames.has(p.name)) return false;
    uniqueNames.add(p.name);
    return true;
  });
} else {
  PRODUCTS = generateProducts();
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(PRODUCTS, null, 2));
}

let ORDERS: any[] = [];
if (fs.existsSync(ORDERS_FILE)) {
  ORDERS = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf-8'));
}

let USERS: Record<string, any> = {};
if (fs.existsSync(USERS_FILE)) {
  USERS = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_mock", {
  apiVersion: "2025-01-27.acacia" as any,
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Python API Emulation (Node.js implementation)
  const pythonRouter = express.Router();

  pythonRouter.get("/health", (req, res) => {
    res.json({
      status: "ok",
      backend: "node-emulating-python",
      msg: "Backend is active (Node.js fallback)",
      productCount: PRODUCTS.length
    });
  });

  pythonRouter.get("/products", (req, res) => {
    const { category, search } = req.query;
    let filtered = PRODUCTS;

    if (category && category !== "All") {
      filtered = filtered.filter(p => p.category === category);
    }

    if (search) {
      const s = (search as string).toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(s) || 
        p.description.toLowerCase().includes(s)
      );
    }

    res.json(filtered);
  });

  pythonRouter.get("/products/:id", (req, res) => {
    const product = PRODUCTS.find(p => p.id === req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ error: "Product not found" });
    }
  });

  pythonRouter.post("/products/:id/reviews", (req, res) => {
    const { userId, userName, rating, comment } = req.body;
    const productIndex = PRODUCTS.findIndex(p => p.id === req.params.id);
    
    if (productIndex !== -1) {
      const newReview = {
        id: Math.random().toString(36).substring(7),
        userId,
        userName,
        rating,
        comment,
        createdAt: new Date().toISOString()
      };
      
      if (!PRODUCTS[productIndex].reviews) PRODUCTS[productIndex].reviews = [];
      PRODUCTS[productIndex].reviews.push(newReview);
      
      // Update average rating
      const totalRating = PRODUCTS[productIndex].reviews.reduce((acc: number, r: any) => acc + r.rating, 0);
      PRODUCTS[productIndex].rating = parseFloat((totalRating / PRODUCTS[productIndex].reviews.length).toFixed(1));
      PRODUCTS[productIndex].reviewsCount = PRODUCTS[productIndex].reviews.length;
      
      fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(PRODUCTS, null, 2));
      res.json(newReview);
    } else {
      res.status(404).json({ error: "Product not found" });
    }
  });

  pythonRouter.post("/signup", (req, res) => {
    const { email, name } = req.body;
    
    if (!USERS[email]) {
      USERS[email] = {
        email,
        name: name || "User",
        role: email.includes('admin') ? 'admin' : 'customer',
        joinedAt: new Date().toISOString(),
        addresses: [],
        phone: ""
      };
      fs.writeFileSync(USERS_FILE, JSON.stringify(USERS, null, 2));
    }
    
    res.json({
      token: `mock_token_${Math.random().toString(36).substring(7)}`,
      user: USERS[email]
    });
  });

  pythonRouter.post("/login", (req, res) => {
    const { email } = req.body;
    
    if (!USERS[email]) {
      // Create user on first login if they don't exist (simplifying for mock)
      USERS[email] = {
        email,
        name: "SwiftCart User",
        role: email.includes('admin') ? 'admin' : 'customer',
        joinedAt: new Date().toISOString(),
        addresses: [],
        phone: ""
      };
      fs.writeFileSync(USERS_FILE, JSON.stringify(USERS, null, 2));
    }
    
    res.json({
      token: `mock_token_${Math.random().toString(36).substring(7)}`,
      user: USERS[email]
    });
  });

  pythonRouter.put("/user/profile", (req, res) => {
    const { email, name, phone, addresses } = req.body;
    if (USERS[email]) {
      if (name) USERS[email].name = name;
      if (phone) USERS[email].phone = phone;
      if (addresses) USERS[email].addresses = addresses;
      
      fs.writeFileSync(USERS_FILE, JSON.stringify(USERS, null, 2));
      res.json({ success: true, user: USERS[email] });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  pythonRouter.post("/create-payment-intent", (req, res) => {
    const { userId, items, total, paymentMethod, discount } = req.body;
    
    const newOrder = {
      id: `ORD-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      userId,
      items,
      total,
      paymentMethod,
      discount: discount || 0,
      status: 'processing',
      createdAt: new Date().toISOString()
    };
    
    ORDERS.push(newOrder);
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(ORDERS, null, 2));

    res.json({
      clientSecret: `mock_secret_${Math.random().toString(36).substring(7)}`,
      url: "/checkout/success?mock=true",
      isMock: true,
      orderId: newOrder.id
    });
  });

  pythonRouter.get("/orders/:userId", (req, res) => {
    const userOrders = ORDERS.filter(o => o.userId === req.params.userId);
    res.json(userOrders);
  });

  // Admin Routes
  pythonRouter.get("/admin/orders", (req, res) => {
    res.json(ORDERS);
  });

  pythonRouter.post("/admin/products", (req, res) => {
    const { name } = req.body;
    if (PRODUCTS.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      return res.status(400).json({ error: "A product with this name already exists" });
    }

    const newProduct = {
      ...req.body,
      id: (Math.max(0, ...PRODUCTS.map(p => parseInt(p.id))) + 1).toString(),
      rating: 0,
      reviewsCount: 0,
      reviews: []
    };
    PRODUCTS.push(newProduct);
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(PRODUCTS, null, 2));
    res.json(newProduct);
  });

  pythonRouter.put("/admin/products/:id", (req, res) => {
    const index = PRODUCTS.findIndex(p => p.id === req.params.id);
    if (index !== -1) {
      PRODUCTS[index] = { ...PRODUCTS[index], ...req.body };
      fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(PRODUCTS, null, 2));
      res.json(PRODUCTS[index]);
    } else {
      res.status(404).json({ error: "Product not found" });
    }
  });

  pythonRouter.delete("/admin/products/:id", (req, res) => {
    const index = PRODUCTS.findIndex(p => p.id === req.params.id);
    if (index !== -1) {
      PRODUCTS.splice(index, 1);
      fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(PRODUCTS, null, 2));
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Product not found" });
    }
  });

  app.use("/api/python", pythonRouter);

  // API Routes (Node)
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", backend: "node" });
  });

  // Create Payment Intent (Node version)
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount, items } = req.body;

      // In a real app, you would calculate the total on the server
      // to prevent client-side manipulation.
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Stripe expects cents
        currency: "inr",
        automatic_payment_methods: {
          enabled: true,
        },
        metadata: {
          items: JSON.stringify(items.map((i: any) => i.id)),
        },
      });

      res.json({
        clientSecret: paymentIntent.client_secret,
      });
    } catch (error: any) {
      console.error("Stripe Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
