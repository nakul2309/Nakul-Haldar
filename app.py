import os
import json
import secrets
import random
import sys

try:
    from flask import Flask, request, jsonify
    from flask_cors import CORS
except ImportError as e:
    with open("startup_error.txt", "w") as f:
        f.write(f"Import Error: {str(e)}\n")
    sys.exit(1)

app = Flask(__name__)
try:
    CORS(app)
except Exception as e:
    with open("startup_error.txt", "w") as f:
        f.write(f"CORS Error: {str(e)}\n")

# Simple in-memory user store for demo purposes
USERS = {}

# Product Generation
CATEGORIES = [
    'Electronics',
    'Fashion',
    'Home & Kitchen',
    'Beauty',
    'Books',
    'Sports',
]

def generate_products():
    products = []
    adjectives = ["Premium", "Eco-friendly", "Modern", "Classic", "Ultra", "Smart", "Organic", "Professional", "Minimalist", "Deluxe"]
    
    # Category specific nouns
    nouns = {
        'Electronics': ["Headphones", "Speaker", "Watch", "Keyboard", "Mouse", "Monitor", "Camera", "Tablet", "Laptop", "Charger"],
        'Fashion': ["T-Shirt", "Jacket", "Jeans", "Dress", "Scarf", "Hat", "Shoes", "Belt", "Bag", "Sunglasses"],
        'Home & Kitchen': ["Knife", "Blender", "Toaster", "Lamp", "Chair", "Table", "Vase", "Curtain", "Rug", "Mug"],
        'Beauty': ["Serum", "Lipstick", "Mask", "Cream", "Lotion", "Perfume", "Shampoo", "Conditioner", "Soap", "Oil"],
        'Books': ["Novel", "Cookbook", "Guide", "Biography", "Thriller", "History", "Science", "Art", "Poetry", "Journal"],
        'Sports': ["Mat", "Dumbbell", "Ball", "Racket", "Glove", "Helmet", "Jersey", "Shorts", "Bottle", "Bag"]
    }

    # Image seeds for variety
    image_seeds = {
        'Electronics': ["tech", "gadget", "computer", "audio"],
        'Fashion': ["fashion", "clothing", "style", "apparel"],
        'Home & Kitchen': ["home", "kitchen", "interior", "furniture"],
        'Beauty': ["beauty", "skincare", "cosmetics", "spa"],
        'Books': ["book", "library", "reading", "novel"],
        'Sports': ["sports", "fitness", "gym", "workout"]
    }

    product_id = 1
    for category in CATEGORIES:
        for i in range(250): # 250 products per category
            adj = random.choice(adjectives)
            noun = random.choice(nouns[category])
            name = f"{adj} {noun} {i+1}"
            
            # Price range based on category
            if category == 'Electronics': price = random.uniform(2000, 50000)
            elif category == 'Fashion': price = random.uniform(500, 10000)
            elif category == 'Home & Kitchen': price = random.uniform(300, 15000)
            elif category == 'Beauty': price = random.uniform(200, 5000)
            elif category == 'Books': price = random.uniform(100, 3000)
            else: price = random.uniform(400, 20000) # Sports

            seed = random.choice(image_seeds[category])
            
            products.append({
                "id": str(product_id),
                "name": name,
                "description": f"This is a {adj.lower()} {noun.lower()} from our {category.lower()} collection. High quality and durable.",
                "price": round(price, 2),
                "category": category,
                "image": f"https://picsum.photos/seed/{product_id}/800/800",
                "rating": round(random.uniform(3.5, 5.0), 1),
                "reviewsCount": random.randint(10, 5000),
                "stock": random.randint(0, 100)
            })
            product_id += 1
    
    return products

# Load or generate products
PRODUCTS_FILE = "products.json"
if os.path.exists(PRODUCTS_FILE):
    with open(PRODUCTS_FILE, "r") as f:
        PRODUCTS = json.load(f)
else:
    PRODUCTS = generate_products()
    with open(PRODUCTS_FILE, "w") as f:
        json.dump(PRODUCTS, f)

@app.route("/api/python/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok", 
        "backend": "python",
        "msg": "Python backend is active",
        "productCount": len(PRODUCTS)
    })

@app.route("/api/python/products", methods=["GET"])
def get_products():
    category = request.args.get("category")
    search = request.args.get("search")
    
    filtered = PRODUCTS
    if category and category != "All":
        filtered = [p for p in filtered if p["category"] == category]
    
    if search:
        search = search.lower()
        filtered = [p for p in filtered if search in p["name"].lower() or search in p["description"].lower()]
        
    # Limit for performance on initial load if needed, but here we return all
    return jsonify(filtered)

@app.route("/api/python/products/<id>", methods=["GET"])
def get_product(id):
    product = next((p for p in PRODUCTS if p["id"] == id), None)
    if product:
        return jsonify(product)
    return jsonify({"error": "Product not found"}), 404

@app.route("/api/python/signup", methods=["POST"])
def signup():
    data = request.json
    email = data.get("email")
    name = data.get("name")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    if email in USERS:
        return jsonify({"error": "User already exists"}), 400

    USERS[email] = {
        "email": email,
        "name": name or "User",
        "password": password # In real app, hash this!
    }

    return jsonify({
        "token": f"mock_token_{secrets.token_hex(8)}",
        "user": {
            "email": email,
            "name": USERS[email]["name"]
        }
    })

@app.route("/api/python/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    user = USERS.get(email)
    if not user or user["password"] != password:
        # For demo, if user doesn't exist, we'll just "create" them to make it easy to test
        return jsonify({
            "token": f"mock_token_{secrets.token_hex(8)}",
            "user": {
                "email": email,
                "name": "SwiftCart User"
            }
        })

    return jsonify({
        "token": f"mock_token_{secrets.token_hex(8)}",
        "user": {
            "email": email,
            "name": user["name"]
        }
    })

@app.route("/api/python/create-payment-intent", methods=["POST"])
def create_payment_intent():
    # Mock payment intent creation
    return jsonify({
        "clientSecret": f"mock_secret_{secrets.token_hex(12)}",
        "url": "/checkout/success?mock=true",
        "isMock": True
    })

if __name__ == "__main__":
    # Run on port 5001
    print("Starting Python Flask server on port 5001...")
    app.run(host="0.0.0.0", port=5001)
