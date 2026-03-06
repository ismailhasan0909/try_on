const mongoose = require('mongoose');
require('dotenv').config();
const Dress = require('./models/Dress');

const dressData = [
  // Casual Dresses
  {
    name: 'Casual Summer Floral',
    description: 'Light and breezy floral dress perfect for summer outings. Made with breathable cotton fabric.',
    category: 'Casual',
    color: ['Pink', 'White', 'Blue'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'A-Line',
    price: 45,
    rating: 4.2,
    reviews: 12,
    image: 'https://via.placeholder.com/400x500/FFB6C1/FFFFFF?text=Casual+Floral',
    featured: true,
    inStock: true,
    fabric: 'Cotton',
    occasion: ['Casual', 'Summer'],
    tryOns: []
  },
  {
    name: 'Everyday Striped Tee Dress',
    description: 'Classic striped dress for everyday wear. Versatile and comfortable with modern cut.',
    category: 'Casual',
    color: ['Navy', 'White', 'Black'],
    size: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    style: 'Shift',
    price: 35,
    rating: 4.0,
    reviews: 8,
    image: 'https://via.placeholder.com/400x500/FFFFFF/000000?text=Striped+Tee',
    featured: true,
    inStock: true,
    fabric: 'Cotton Blend',
    occasion: ['Casual', 'Work'],
    tryOns: []
  },
  {
    name: 'Denim Shirt Dress',
    description: 'Trendy denim shirt dress that can be worn casual or dressed up for office.',
    category: 'Casual',
    color: ['Light Blue', 'Dark Blue'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'Shift',
    price: 65,
    rating: 4.5,
    reviews: 18,
    image: 'https://via.placeholder.com/400x500/87CEEB/FFFFFF?text=Denim+Shirt',
    featured: false,
    inStock: true,
    fabric: 'Denim',
    occasion: ['Casual', 'Office'],
    tryOns: []
  },

  // Party Dresses
  {
    name: 'Glamorous Sequin Evening',
    description: 'Stunning sequin dress perfect for parties and celebrations. Make a statement!',
    category: 'Party',
    color: ['Gold', 'Silver', 'Red'],
    size: ['XS', 'S', 'M', 'L'],
    style: 'Bodycon',
    price: 120,
    rating: 4.8,
    reviews: 24,
    image: 'https://via.placeholder.com/400x500/FFD700/FFFFFF?text=Sequin+Evening',
    featured: true,
    inStock: true,
    fabric: 'Polyester with Sequins',
    occasion: ['Party', 'Evening', 'Celebration'],
    tryOns: []
  },
  {
    name: 'Velvet Party Dress',
    description: 'Luxurious velvet dress for elegant party wear. Deep colors with sophisticated cut.',
    category: 'Party',
    color: ['Burgundy', 'Navy', 'Black', 'Emerald'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'Fit & Flare',
    price: 95,
    rating: 4.6,
    reviews: 15,
    image: 'https://via.placeholder.com/400x500/800020/FFFFFF?text=Velvet+Party',
    featured: true,
    inStock: true,
    fabric: 'Velvet',
    occasion: ['Party', 'Evening'],
    tryOns: []
  },
  {
    name: 'Metallic Bandage Dress',
    description: 'Modern metallic bandage dress for bold and confident party lovers.',
    category: 'Party',
    color: ['Silver', 'Gold'],
    size: ['XS', 'S', 'M', 'L'],
    style: 'Bodycon',
    price: 85,
    rating: 4.4,
    reviews: 9,
    image: 'https://via.placeholder.com/400x500/C0C0C0/FFFFFF?text=Metallic+Bandage',
    featured: false,
    inStock: true,
    fabric: 'Polyester Blend',
    occasion: ['Party', 'Night Out'],
    tryOns: []
  },

  // Wedding Dresses
  {
    name: 'Classic Bridal Gown',
    description: 'Timeless bridal gown with elegant lace and tulle. A bride\'s dream come true.',
    category: 'Wedding',
    color: ['White', 'Ivory', 'Champagne'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'Maxi',
    price: 800,
    rating: 4.9,
    reviews: 31,
    image: 'https://via.placeholder.com/400x500/FFFACD/FFFFFF?text=Bridal+Gown',
    featured: true,
    inStock: false,
    fabric: 'Lace and Tulle',
    occasion: ['Wedding'],
    tryOns: []
  },
  {
    name: 'Modern Minimalist Wedding Dress',
    description: 'Sleek and simple bridal dress for the modern bride. Minimalist design with maximum elegance.',
    category: 'Wedding',
    color: ['White', 'Ivory'],
    size: ['XS', 'S', 'M', 'L'],
    style: 'Shift',
    price: 650,
    rating: 4.7,
    reviews: 14,
    image: 'https://via.placeholder.com/400x500/F5F5F5/FFFFFF?text=Modern+Wedding',
    featured: false,
    inStock: true,
    fabric: 'Silk',
    occasion: ['Wedding'],
    tryOns: []
  },
  {
    name: 'Bohemian Beach Wedding',
    description: 'Romantic beach wedding dress with bohemian vibes. Perfect for destination weddings.',
    category: 'Wedding',
    color: ['Ivory', 'Blush'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'Maxi',
    price: 550,
    rating: 4.8,
    reviews: 22,
    image: 'https://via.placeholder.com/400x500/FFE4E1/FFFFFF?text=Beach+Wedding',
    featured: false,
    inStock: true,
    fabric: 'Chiffon',
    occasion: ['Wedding', 'Beach'],
    tryOns: []
  },

  // Ethnic Dresses
  {
    name: 'Traditional Saree',
    description: 'Classic silk saree with traditional motifs. Perfect for festivals and celebrations.',
    category: 'Ethnic',
    color: ['Red', 'Blue', 'Gold'],
    size: ['One Size'],
    style: 'Wrap',
    price: 150,
    rating: 4.3,
    reviews: 11,
    image: 'https://via.placeholder.com/400x500/FF0000/FFFFFF?text=Traditional+Saree',
    featured: true,
    inStock: true,
    fabric: 'Silk',
    occasion: ['Festival', 'Wedding', 'Celebration'],
    tryOns: []
  },
  {
    name: 'Lehenga Choli Set',
    description: 'Stunning lehenga choli with intricate embroidery. Perfect for weddings and parties.',
    category: 'Ethnic',
    color: ['Maroon', 'Navy', 'Pink'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'A-Line',
    price: 250,
    rating: 4.6,
    reviews: 19,
    image: 'https://via.placeholder.com/400x500/8B008B/FFFFFF?text=Lehenga+Choli',
    featured: true,
    inStock: true,
    fabric: 'Silk with Embroidery',
    occasion: ['Wedding', 'Party', 'Festival'],
    tryOns: []
  },
  {
    name: 'Anarkali Dress',
    description: 'Elegant Anarkali dress with floor-length skirt. Timeless ethnic elegance.',
    category: 'Ethnic',
    color: ['Green', 'Purple', 'Cream'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'Maxi',
    price: 120,
    rating: 4.4,
    reviews: 10,
    image: 'https://via.placeholder.com/400x500/228B22/FFFFFF?text=Anarkali',
    featured: false,
    inStock: true,
    fabric: 'Cotton Silk Blend',
    occasion: ['Party', 'Festival'],
    tryOns: []
  },

  // Formal Dresses
  {
    name: 'Business Formal Blazer Dress',
    description: 'Professional blazer dress for corporate events and office wear. Sharp and sophisticated.',
    category: 'Formal',
    color: ['Black', 'Navy', 'Charcoal'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'Shift',
    price: 110,
    rating: 4.5,
    reviews: 13,
    image: 'https://via.placeholder.com/400x500/000000/FFFFFF?text=Blazer+Dress',
    featured: false,
    inStock: true,
    fabric: 'Polyester Blend',
    occasion: ['Office', 'Business'],
    tryOns: []
  },
  {
    name: 'Elegant Wrap Cocktail Dress',
    description: 'Sophisticated wrap dress for formal dinners and cocktail events.',
    category: 'Formal',
    color: ['Black', 'Burgundy', 'Navy'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'Wrap',
    price: 105,
    rating: 4.6,
    reviews: 16,
    image: 'https://via.placeholder.com/400x500/800020/FFFFFF?text=Cocktail+Wrap',
    featured: false,
    inStock: true,
    fabric: 'Crepe',
    occasion: ['Formal', 'Cocktail'],
    tryOns: []
  },
  {
    name: 'Maxi Formal Gown',
    description: 'Long elegant maxi dress for formal galas and high-end events.',
    category: 'Formal',
    color: ['Black', 'Gold', 'Silver'],
    size: ['XS', 'S', 'M', 'L'],
    style: 'Maxi',
    price: 250,
    rating: 4.7,
    reviews: 20,
    image: 'https://via.placeholder.com/400x500/FFD700/FFFFFF?text=Formal+Gown',
    featured: true,
    inStock: true,
    fabric: 'Satin',
    occasion: ['Formal', 'Gala'],
    tryOns: []
  },

  // Sports Dresses
  {
    name: 'Athletic Performance Dress',
    description: 'Breathable sports dress with moisture-wicking technology. Perfect for active lifestyle.',
    category: 'Sports',
    color: ['Black', 'Navy', 'Gray'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'Shift',
    price: 75,
    rating: 4.4,
    reviews: 7,
    image: 'https://via.placeholder.com/400x500/000000/FFFFFF?text=Athletic',
    featured: false,
    inStock: true,
    fabric: 'Polyester with Spandex',
    occasion: ['Sports', 'Gym'],
    tryOns: []
  },
  {
    name: 'Yoga Casual Dress',
    description: 'Comfortable yoga-inspired dress for active lifestyle and casual wear.',
    category: 'Sports',
    color: ['Gray', 'Black', 'White'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'Shift',
    price: 65,
    rating: 4.2,
    reviews: 6,
    image: 'https://via.placeholder.com/400x500/808080/FFFFFF?text=Yoga+Dress',
    featured: false,
    inStock: true,
    fabric: 'Cotton Spandex',
    occasion: ['Sports', 'Casual'],
    tryOns: []
  },

  // Beach Dresses
  {
    name: 'Lightweight Beach Cover-Up',
    description: 'Light and airy beach dress perfect for covering up by the shore.',
    category: 'Beach',
    color: ['White', 'Beige', 'Light Blue'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'Maxi',
    price: 55,
    rating: 4.3,
    reviews: 10,
    image: 'https://via.placeholder.com/400x500/FFFACD/FFFFFF?text=Beach+Cover',
    featured: true,
    inStock: true,
    fabric: 'Linen',
    occasion: ['Beach', 'Summer'],
    tryOns: []
  },
  {
    name: 'Tropical Print Beach Dress',
    description: 'Vibrant tropical print dress for beach vacations. Fun and colorful!',
    category: 'Beach',
    color: ['Multi-Color', 'Pink', 'Blue'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'A-Line',
    price: 60,
    rating: 4.1,
    reviews: 8,
    image: 'https://via.placeholder.com/400x500/FF69B4/FFFFFF?text=Tropical+Beach',
    featured: false,
    inStock: true,
    fabric: 'Cotton',
    occasion: ['Beach', 'Vacation'],
    tryOns: []
  },
  {
    name: 'Resort Wear Maxi Dress',
    description: 'Elegant resort wear maxi dress for beach holidays and tropical getaways.',
    category: 'Beach',
    color: ['White', 'Coral', 'Navy'],
    size: ['XS', 'S', 'M', 'L', 'XL'],
    style: 'Maxi',
    price: 85,
    rating: 4.5,
    reviews: 12,
    image: 'https://via.placeholder.com/400x500/FFFFFF/000000?text=Resort+Maxi',
    featured: false,
    inStock: true,
    fabric: 'Rayon',
    occasion: ['Beach', 'Resort'],
    tryOns: []
  },

  // Designer Dresses
  {
    name: 'Limited Edition Designer Gown',
    description: 'Exclusive designer gown with intricate details and premium fabrics. A showstopper!',
    category: 'Designer',
    color: ['Black', 'White'],
    size: ['XS', 'S', 'M'],
    style: 'Maxi',
    price: 1200,
    rating: 4.9,
    reviews: 5,
    image: 'https://via.placeholder.com/400x500/000000/FFFFFF?text=Designer+Gown',
    featured: true,
    inStock: false,
    fabric: 'Silk Organza',
    occasion: ['Formal', 'Gala'],
    tryOns: []
  },
  {
    name: 'Couture Fashion Forward Dress',
    description: 'Cutting-edge fashion forward design from renowned designer. Statement piece!',
    category: 'Designer',
    color: ['Black', 'Gold'],
    size: ['XS', 'S', 'M', 'L'],
    style: 'Shift',
    price: 950,
    rating: 4.8,
    reviews: 6,
    image: 'https://via.placeholder.com/400x500/FFD700/000000?text=Couture',
    featured: true,
    inStock: true,
    fabric: 'Premium Silk',
    occasion: ['Fashion Show', 'Formal'],
    tryOns: []
  },
  {
    name: 'Artistic Print Designer Dress',
    description: 'Artistic collaboration with famous artist. Limited pieces available. Museum quality art you can wear!',
    category: 'Designer',
    color: ['Multi-Color'],
    size: ['XS', 'S', 'M', 'L'],
    style: 'A-Line',
    price: 850,
    rating: 4.7,
    reviews: 7,
    image: 'https://via.placeholder.com/400x500/FF1493/FFFFFF?text=Artist+Design',
    featured: false,
    inStock: true,
    fabric: 'Cotton Blend',
    occasion: ['Art Events', 'Fashion'],
    tryOns: []
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URL || 'mongodb://localhost:27017/justice');
    console.log('✅ Connected to MongoDB');

    // Clear existing dresses
    await Dress.deleteMany({});
    console.log('🗑️  Cleared existing dresses');

    // Insert new dresses
    const result = await Dress.insertMany(dressData);
    console.log(`✅ Inserted ${result.length} dresses successfully`);

    // Display summary
    const categories = await Dress.distinct('category');
    console.log('\n📊 Dress Summary:');
    console.log(`📂 Categories: ${categories.join(', ')}`);
    
    for (const category of categories) {
      const count = await Dress.countDocuments({ category });
      console.log(`   ${category}: ${count} dresses`);
    }

    const featured = await Dress.countDocuments({ featured: true });
    console.log(`⭐ Featured: ${featured} dresses`);

    const inStock = await Dress.countDocuments({ inStock: true });
    console.log(`📦 In Stock: ${inStock} dresses`);

    console.log('\n✅ Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
