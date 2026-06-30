import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// In-memory fallback database for robustness when MongoDB is not running
if (!global._inMemoryMenus) {
  global._inMemoryMenus = [
    {
      _id: "demo-italian",
      restaurantName: "Bella Italia Ristorante",
      tagline: "Authentic wood-fired pizzas & fresh handmade pastas",
      templateId: "fine-dining",
      categories: [
        {
          name: "Antipasti",
          dishes: [
            { id: "d1", name: "Bruschetta al Pomodoro", price: 9.50, description: "Toasted rustic bread topped with marinated vine tomatoes, fresh garlic, basil, and extra virgin olive oil.", tags: ["Vegetarian", "Vegan friendly"], image: "https://images.unsplash.com/photo-1572656631137-7935297eff55?auto=format&fit=crop&w=600&q=80", likes: 12 },
            { id: "d2", name: "Calamari Fritti", price: 14.00, description: "Crispy hand-battered squid rings served with a side of spicy marinara and lemon wedges.", tags: ["Seafood"], image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80", likes: 24 }
          ]
        },
        {
          name: "Secondi (Mains)",
          dishes: [
            { id: "d3", name: "Wood-Fired Margherita", price: 16.50, description: "San Marzano tomato sauce, fresh buffalo mozzarella, fragrant basil leaves, and a drizzle of olive oil.", tags: ["Vegetarian", "Best Seller"], image: "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=600&q=80", likes: 85 },
            { id: "d4", name: "Fettuccine Tartufo e Funghi", price: 22.00, description: "Handmade egg fettuccine tossed in a decadent black truffle and wild mushroom cream sauce.", tags: ["Vegetarian"], image: "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80", likes: 53 }
          ]
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];
}
const inMemoryMenus = global._inMemoryMenus;

function getSafeObjectId(idStr) {
  if (!idStr) return null;
  try {
    return new ObjectId(idStr);
  } catch (e) {
    return null; // Not a valid 24-char hex ObjectId, treat as string
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  try {
    const client = await clientPromise;
    const db = client.db('restaurant_menu');
    const collection = db.collection('menus');

    if (id) {
      const queryId = getSafeObjectId(id);
      const query = queryId ? { $or: [{ _id: queryId }, { _id: id }] } : { _id: id };
      const menu = await collection.findOne(query);
      if (!menu) {
        return NextResponse.json({ success: false, error: 'Menu not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, menu, source: "mongodb" });
    } else {
      // Return latest menu
      const latestMenu = await collection.findOne({}, { sort: { updatedAt: -1 } });
      if (!latestMenu) {
        // If empty database, return the first in-memory demo
        return NextResponse.json({ success: true, menu: inMemoryMenus[0], source: "in-memory-demo" });
      }
      return NextResponse.json({ success: true, menu: latestMenu, source: "mongodb" });
    }
  } catch (error) {
    console.warn('MongoDB connection error, falling back to in-memory store:', error.message);
    
    // In-memory fallback execution
    if (id) {
      const menu = inMemoryMenus.find(m => m._id === id);
      if (!menu) {
        return NextResponse.json({ success: false, error: 'Menu not found (Demo Mode)' }, { status: 404 });
      }
      return NextResponse.json({ success: true, menu, isMocked: true, source: "in-memory" });
    } else {
      return NextResponse.json({ success: true, menu: inMemoryMenus[inMemoryMenus.length - 1], isMocked: true, source: "in-memory" });
    }
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { id, restaurantName, tagline, templateId, categories } = body;

    if (!restaurantName || !categories || !Array.isArray(categories)) {
      return NextResponse.json({ success: false, error: 'Missing required parameters' }, { status: 400 });
    }

    // Ensure all dishes have IDs for unique keys
    const processedCategories = categories.map(cat => ({
      name: cat.name,
      dishes: (cat.dishes || []).map((dish, i) => ({
        id: dish.id || `dish_${Date.now()}_${Math.random().toString(36).substr(2, 5)}_${i}`,
        name: dish.name,
        price: parseFloat(dish.price) || 0,
        description: dish.description || "",
        tags: Array.isArray(dish.tags) ? dish.tags : [],
        image: dish.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
        likes: parseInt(dish.likes) || 0
      }))
    }));

    const now = new Date().toISOString();
    const menuDocument = {
      restaurantName,
      tagline: tagline || "",
      templateId: templateId || "fine-dining",
      categories: processedCategories,
      updatedAt: now
    };

    try {
      const client = await clientPromise;
      const db = client.db('restaurant_menu');
      const collection = db.collection('menus');

      if (id) {
        // Update existing menu
        const queryId = getSafeObjectId(id);
        const query = queryId ? { $or: [{ _id: queryId }, { _id: id }] } : { _id: id };
        await collection.updateOne(query, { $set: menuDocument });
        menuDocument._id = id;
      } else {
        // Insert new menu
        menuDocument.createdAt = now;
        const result = await collection.insertOne(menuDocument);
        menuDocument._id = result.insertedId.toString();
      }

      return NextResponse.json({ success: true, menu: menuDocument, source: "mongodb" });
    } catch (dbError) {
      console.warn('MongoDB save failed, using in-memory store:', dbError.message);

      // In-memory fallback execution
      if (id) {
        const index = inMemoryMenus.findIndex(m => m._id === id);
        if (index !== -1) {
          inMemoryMenus[index] = {
            ...inMemoryMenus[index],
            ...menuDocument,
            updatedAt: now
          };
          return NextResponse.json({ success: true, menu: inMemoryMenus[index], isMocked: true, source: "in-memory" });
        }
      }

      // Create new in-memory menu
      const newId = `demo-${Date.now()}`;
      const newMenu = {
        _id: newId,
        ...menuDocument,
        createdAt: now,
        updatedAt: now
      };
      inMemoryMenus.push(newMenu);
      return NextResponse.json({ success: true, menu: newMenu, isMocked: true, source: "in-memory" });
    }

  } catch (error) {
    console.error('Save menu error:', error);
    return NextResponse.json({ success: false, error: error.message || 'An error occurred while saving the menu' }, { status: 500 });
  }
}
