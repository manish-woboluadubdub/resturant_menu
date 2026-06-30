import { NextResponse } from 'next/server';

// Standard menu categories to look for in the text
const CATEGORY_KEYWORDS = [
  'appetizer', 'starter', 'soup', 'salad', 'pizza', 'pasta', 'burger', 
  'main', 'entree', 'dessert', 'beverage', 'drink', 'cocktail', 
  'breakfast', 'sides', 'grill', 'seafood', 'vegan', 'healthy'
];

// Fallback high-quality menus for different cuisines
const CUISINE_FALLBACKS = {
  italian: {
    restaurantName: "Bella Italia Ristorante",
    tagline: "Authentic wood-fired pizzas & fresh handmade pastas",
    categories: [
      {
        name: "Antipasti",
        dishes: [
          { name: "Bruschetta al Pomodoro", price: 9.50, description: "Toasted rustic bread topped with marinated vine tomatoes, fresh garlic, basil, and extra virgin olive oil.", tags: ["Vegetarian", "Vegan friendly"], image: "https://images.unsplash.com/photo-1572656631137-7935297eff55?auto=format&fit=crop&w=600&q=80" },
          { name: "Calamari Fritti", price: 14.00, description: "Crispy hand-battered squid rings served with a side of spicy marinara and lemon wedges.", tags: ["Seafood"], image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80" }
        ]
      },
      {
        name: "Secondi (Mains)",
        dishes: [
          { name: "Wood-Fired Margherita", price: 16.50, description: "San Marzano tomato sauce, fresh buffalo mozzarella, fragrant basil leaves, and a drizzle of olive oil.", tags: ["Vegetarian", "Best Seller"], image: "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=600&q=80" },
          { name: "Fettuccine Tartufo e Funghi", price: 22.00, description: "Handmade egg fettuccine tossed in a decadent black truffle and wild mushroom cream sauce.", tags: ["Vegetarian"], image: "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80" },
          { name: "Slow-Braised Osso Buco", price: 29.00, description: "Tender veal shank slow-cooked in a red wine and vegetable broth, served over saffron risotto.", tags: ["Signature"], image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80" }
        ]
      },
      {
        name: "Dolci (Desserts)",
        dishes: [
          { name: "Classic Tiramisu", price: 8.50, description: "Layers of espresso-soaked ladyfingers and creamy mascarpone, dusted with rich cocoa powder.", tags: ["Contains Alcohol", "Sweet"], image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80" }
        ]
      }
    ]
  },
  vegan: {
    restaurantName: "The Green Leaf Cafe",
    tagline: "100% plant-based organic food for a healthy lifestyle",
    categories: [
      {
        name: "Smoothies & Bowls",
        dishes: [
          { name: "Acai Berry Power Bowl", price: 11.50, description: "Blended organic acai topped with gluten-free granola, sliced banana, strawberries, chia seeds, and coconut flakes.", tags: ["Raw", "Gluten-Free"], image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=600&q=80" },
          { name: "Green Detox Juice", price: 8.00, description: "Freshly cold-pressed kale, spinach, green apple, cucumber, celery, ginger, and lemon.", tags: ["Raw", "Detox"], image: "https://images.unsplash.com/photo-1610970881699-44a55b4cfd87?auto=format&fit=crop&w=600&q=80" }
        ]
      },
      {
        name: "Plates & Bowls",
        dishes: [
          { name: "Avocado Sourdough Toast", price: 13.50, description: "Smoked avocado mash, heirloom cherry tomatoes, radish slices, and microgreens on toasted artisan sourdough.", tags: ["Spicy Option"], image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?auto=format&fit=crop&w=600&q=80" },
          { name: "Buddha Nourish Bowl", price: 15.00, description: "Warm quinoa, roasted sweet potatoes, steamed broccoli, edamame, sliced avocado, and house-made maple tahini dressing.", tags: ["Gluten-Free", "Nutrient-Dense"], image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80" },
          { name: "Crispy Tempeh Buddha Wrap", price: 14.00, description: "Crispy marinated organic tempeh, shredded cabbage, carrots, avocado, and spicy peanut sauce wrapped in a spinach tortilla.", tags: ["Nut-Free Option"], image: "https://images.unsplash.com/photo-1624462966581-bc6d768cbce5?auto=format&fit=crop&w=600&q=80" }
        ]
      }
    ]
  },
  burger: {
    restaurantName: "Neon Smash Burger Joint",
    tagline: "Craving-crushing smashed patties and legendary milkshakes",
    categories: [
      {
        name: "Smashed Burgers",
        dishes: [
          { name: "Classic Double Smash", price: 13.99, description: "Two crispy-edged Angus beef patties, double American cheese, caramelized onions, pickles, and our signature secret sauce on a toasted brioche bun.", tags: ["Best Seller"], image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80" },
          { name: "The Spicy Inferno", price: 14.99, description: "Double beef patty, pepper jack cheese, pickled jalapeños, crispy onion rings, and fire sauce.", tags: ["Spicy"], image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80" },
          { name: "Truffle Mushroom Burger", price: 15.99, description: "Double smash patty, melted Swiss cheese, sautéed cremini mushrooms, and truffle garlic aioli.", tags: ["Signature"], image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80" }
        ]
      },
      {
        name: "Sides & Shakes",
        dishes: [
          { name: "Loaded Cheese Fries", price: 7.99, description: "Golden crispy skin-on fries smothered in warm cheese sauce, crispy bacon bits, and chopped chives.", tags: ["Shareable"], image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80" },
          { name: "Salted Caramel Shake", price: 6.99, description: "Thick premium vanilla ice cream blended with house-made salted caramel and topped with whipped cream.", tags: ["Sweet"], image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80" }
        ]
      }
    ]
  },
  cafe: {
    restaurantName: "Le Petit Bistro & Cafe",
    tagline: "Handcrafted coffee, warm croissants & delightful conversations",
    categories: [
      {
        name: "Barista Specialties",
        dishes: [
          { name: "Lavender Oat Milk Latte", price: 5.75, description: "Double shot of organic espresso, steamed oat milk, and organic lavender syrup, finished with dried lavender buds.", tags: ["Organic", "Hot/Iced"], image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80" },
          { name: "Ceremonial Matcha Latte", price: 6.00, description: "Stone-ground Japanese green tea whisked with creamy almond milk and a touch of raw agave.", tags: ["Healthy"], image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80" }
        ]
      },
      {
        name: "Pastries & Brunch",
        dishes: [
          { name: "Almond Butter Croissant", price: 4.75, description: "Flaky, buttery twice-baked French croissant filled with sweet almond frangipane and topped with sliced almonds.", tags: ["Freshly Baked"], image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80" },
          { name: "Croque Monsieur", price: 12.50, description: "Toasted sourdough bread layered with smoked ham, Swiss cheese, and creamy bechamel sauce, baked to golden brown.", tags: ["Signature"], image: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=600&q=80" }
        ]
      }
    ]
  }
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { text, fileName } = body;

    if (!text || text.trim().length === 0) {
      // Default to Italian if no text is provided
      return NextResponse.json({
        success: true,
        ...CUISINE_FALLBACKS.italian,
        source: "default"
      });
    }

    // Determine cuisine type based on text content/filename to make the experience dynamic
    let selectedCuisine = 'italian';
    const textLower = text.toLowerCase();
    const fileLower = (fileName || '').toLowerCase();

    if (textLower.includes('vegan') || textLower.includes('healthy') || textLower.includes('green') || textLower.includes('plant') || fileLower.includes('green') || fileLower.includes('vegan')) {
      selectedCuisine = 'vegan';
    } else if (textLower.includes('burger') || textLower.includes('smash') || textLower.includes('fries') || fileLower.includes('burger') || fileLower.includes('diner')) {
      selectedCuisine = 'burger';
    } else if (textLower.includes('coffee') || textLower.includes('cafe') || textLower.includes('latte') || textLower.includes('croissant') || fileLower.includes('cafe') || fileLower.includes('coffee')) {
      selectedCuisine = 'cafe';
    } else if (textLower.includes('pizza') || textLower.includes('pasta') || textLower.includes('italian') || fileLower.includes('pizza') || fileLower.includes('italian')) {
      selectedCuisine = 'italian';
    } else {
      // Choose based on a hash of the text length so it's pseudo-random but deterministic
      const hash = text.length % 4;
      selectedCuisine = ['italian', 'vegan', 'burger', 'cafe'][hash];
    }

    // Now, attempt actual extraction from text to see if there is structured data
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    let currentCategory = 'General';
    const categoriesMap = {}; // name -> array of dishes
    
    const priceRegex = /(?:\$|£|€)?\s*(\d+(?:\.\d{2})?)\s*(?:\$|£|€)?/;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Check if this line is a category header
      const lineLower = line.toLowerCase();
      const isCategory = CATEGORY_KEYWORDS.some(kw => {
        // Exact match or matches with title-like decoration
        return lineLower === kw || lineLower === `${kw}s` || lineLower.includes(` ${kw} `) || lineLower.startsWith(`${kw} `) || lineLower.endsWith(` ${kw}`);
      }) || (line.length < 25 && line.toUpperCase() === line && !priceRegex.test(line));

      if (isCategory && line.length < 30) {
        currentCategory = line;
        if (!categoriesMap[currentCategory]) {
          categoriesMap[currentCategory] = [];
        }
        continue;
      }

      // Check if line contains a price
      const priceMatch = line.match(priceRegex);
      if (priceMatch) {
        const priceStr = priceMatch[1];
        const priceVal = parseFloat(priceStr);
        
        // Remove the price from the line to get the name/details
        let rawName = line.replace(priceMatch[0], '').replace(/[-.…_+=]/g, '').trim();
        
        if (rawName.length > 2) {
          // Look ahead to check if the next line is a description (no price and not a category)
          let description = '';
          if (i + 1 < lines.length) {
            const nextLine = lines[i + 1];
            const nextLineLower = nextLine.toLowerCase();
            const nextLineIsCategory = CATEGORY_KEYWORDS.some(kw => nextLineLower === kw || nextLineLower === `${kw}s`) || (nextLine.length < 25 && nextLine.toUpperCase() === nextLine);
            const nextLineHasPrice = priceRegex.test(nextLine);

            if (!nextLineIsCategory && !nextLineHasPrice && nextLine.length > 5 && nextLine.length < 150) {
              description = nextLine;
              i++; // consume it!
            }
          }

          if (!categoriesMap[currentCategory]) {
            categoriesMap[currentCategory] = [];
          }

          // Pick a random Unsplash food image based on dish keywords
          let imageUrl = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"; // fallback healthy plate
          const nameLower = rawName.toLowerCase();
          if (nameLower.includes('pizza')) imageUrl = "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=600&q=80";
          else if (nameLower.includes('burger')) imageUrl = "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80";
          else if (nameLower.includes('pasta') || nameLower.includes('spaghetti')) imageUrl = "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80";
          else if (nameLower.includes('salad')) imageUrl = "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80";
          else if (nameLower.includes('coffee') || nameLower.includes('latte') || nameLower.includes('cappuccino')) imageUrl = "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80";
          else if (nameLower.includes('dessert') || nameLower.includes('cake') || nameLower.includes('tiramisu')) imageUrl = "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80";
          else if (nameLower.includes('taco') || nameLower.includes('burrito')) imageUrl = "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=80";
          else if (nameLower.includes('sushi') || nameLower.includes('roll')) imageUrl = "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80";

          categoriesMap[currentCategory].push({
            name: rawName,
            price: priceVal,
            description: description || "Freshly prepared with premium local ingredients.",
            tags: priceVal > 15 ? ["Signature"] : ["Chef Choice"],
            image: imageUrl
          });
        }
      }
    }

    // If we extracted valid categories and dishes, convert map to the expected array output
    const extractedCategories = Object.keys(categoriesMap).map(catName => ({
      name: catName,
      dishes: categoriesMap[catName]
    })).filter(c => c.dishes.length > 0);

    if (extractedCategories.length > 0) {
      // Deduce restaurant name from text or filename
      let restaurantName = "Parsed Menu Restaurant";
      if (lines[0] && lines[0].length < 35 && !priceRegex.test(lines[0])) {
        restaurantName = lines[0];
      }

      return NextResponse.json({
        success: true,
        restaurantName,
        tagline: "Dynamically parsed via Menu Scanner AI",
        categories: extractedCategories,
        source: "parsed"
      });
    }

    // If extraction yielded nothing structured, fall back to our beautiful preset templates
    return NextResponse.json({
      success: true,
      ...CUISINE_FALLBACKS[selectedCuisine],
      source: "fallback-preset",
      fallbackCuisine: selectedCuisine
    });

  } catch (error) {
    console.error('Scan error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'An error occurred during menu scanning'
    }, { status: 500 });
  }
}
