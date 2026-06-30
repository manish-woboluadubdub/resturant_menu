import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

function getSafeObjectId(idStr) {
  if (!idStr) return null;
  try {
    return new ObjectId(idStr);
  } catch (e) {
    return null;
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { menuId, dishId } = body;

    if (!menuId || !dishId) {
      return NextResponse.json({ success: false, error: 'Missing menuId or dishId' }, { status: 400 });
    }

    try {
      const client = await clientPromise;
      const db = client.db('restaurant_menu');
      const collection = db.collection('menus');

      const queryId = getSafeObjectId(menuId);
      const query = queryId ? { $or: [{ _id: queryId }, { _id: menuId }] } : { _id: menuId };
      const menu = await collection.findOne(query);

      if (!menu) {
        return NextResponse.json({ success: false, error: 'Menu not found' }, { status: 404 });
      }

      // Find the dish and increment its likes
      let dishFound = false;
      let newLikes = 1;
      const updatedCategories = menu.categories.map(cat => {
        const updatedDishes = cat.dishes.map(dish => {
          if (dish.id === dishId) {
            dishFound = true;
            newLikes = (dish.likes || 0) + 1;
            return { ...dish, likes: newLikes };
          }
          return dish;
        });
        return { ...cat, dishes: updatedDishes };
      });

      if (!dishFound) {
        return NextResponse.json({ success: false, error: 'Dish not found in menu' }, { status: 404 });
      }

      await collection.updateOne(query, { $set: { categories: updatedCategories, updatedAt: new Date().toISOString() } });

      return NextResponse.json({ success: true, likes: newLikes, source: "mongodb" });

    } catch (dbError) {
      console.warn('MongoDB connection error in like api, using in-memory store:', dbError.message);

      // In-memory fallback
      // Since inMemoryMenus is exported from /api/menu/route.js, wait! Can we access it here?
      // Since the modules are separate, they don't share global variables unless we place them in a shared state file or import/export them.
      // Let's write a simple workaround: we can store the in-memory database in a global variable global._inMemoryMenus.
      // Let's make sure it is initialized in global if not present.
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

      const menu = global._inMemoryMenus.find(m => m._id === menuId);
      if (!menu) {
        return NextResponse.json({ success: false, error: 'Menu not found (Demo Mode)' }, { status: 404 });
      }

      let dishFound = false;
      let newLikes = 1;
      menu.categories = menu.categories.map(cat => {
        const updatedDishes = cat.dishes.map(dish => {
          if (dish.id === dishId) {
            dishFound = true;
            newLikes = (dish.likes || 0) + 1;
            return { ...dish, likes: newLikes };
          }
          return dish;
        });
        return { ...cat, dishes: updatedDishes };
      });

      if (!dishFound) {
        return NextResponse.json({ success: false, error: 'Dish not found in demo menu' }, { status: 404 });
      }

      return NextResponse.json({ success: true, likes: newLikes, isMocked: true, source: "in-memory" });
    }

  } catch (error) {
    console.error('Like error:', error);
    return NextResponse.json({ success: false, error: error.message || 'An error occurred while liking the dish' }, { status: 500 });
  }
}
