const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');
const User = require('../models/User');
const Cart = require('../models/Cart');
const Order = require('../models/Order');

dotenv.config();

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected for seeding...');
};

const products = [
  {
    name: 'Batman 3D Layered Wall Sculpture',
    description: 'Premium hand-crafted 3D layered Batman wall sculpture with dramatic shadow play. Each layer is precision-cut and assembled to create a stunning depth effect. Perfect centerpiece for any DC fan\'s room.',
    price: 2499,
    discountPrice: 1999,
    category: 'DC',
    tags: ['batman', 'dc', '3d art', 'wall sculpture', 'dark knight'],
    images: ['https://placehold.co/300x400/111122/9b5de5?text=Art'],
    stock: 15,
    isFeatured: true,
    isNewArrival: true,
    dimensions: '18" x 24"',
    material: 'Premium MDF Wood',
    frameType: '3D Layered',
    rating: 4.9,
  },
  {
    name: 'Spider-Man Into the Spider-Verse Poster',
    description: 'Vibrant Miles Morales poster from Spider-Man: Into the Spider-Verse. Bold comic-book art style with electrifying colors that pop on any wall. Glossy finish for maximum color depth.',
    price: 699,
    discountPrice: 499,
    category: 'Marvel',
    tags: ['spider-man', 'miles morales', 'spider-verse', 'marvel', 'anime style'],
    images: ['https://placehold.co/300x400/111122/9b5de5?text=Art'],
    stock: 50,
    isFeatured: true,
    isNewArrival: true,
    dimensions: '12" x 18"',
    material: 'Premium Glossy Paper',
    frameType: 'Poster',
    rating: 4.8,
  },
  {
    name: 'Gojo Satoru - Domain Expansion Canvas',
    description: 'Infinity. Jujutsu Kaisen\'s most powerful sorcerer rendered in stunning detail. Purple hollow technique energy swirls in dynamic composition. Premium canvas print with UV protection.',
    price: 1299,
    discountPrice: 999,
    category: 'Anime',
    tags: ['gojo', 'jujutsu kaisen', 'anime', 'domain expansion', 'canvas'],
    images: ['https://placehold.co/300x400/111122/9b5de5?text=Art'],
    stock: 30,
    isFeatured: true,
    isNewArrival: false,
    dimensions: '16" x 20"',
    material: 'Stretched Canvas',
    frameType: 'Canvas',
    rating: 4.9,
  },
  {
    name: 'Itachi Uchiha Eternal Mangekyou Sharingan',
    description: 'The legendary Itachi Uchiha with Susanoo wings spread wide. Crimson and black art with intricate sharingan mandala background. Will you walk the path of sacrifice?',
    price: 999,
    discountPrice: 749,
    category: 'Anime',
    tags: ['itachi', 'naruto', 'sharingan', 'uchiha', 'anime wall art'],
    images: ['https://placehold.co/300x400/111122/9b5de5?text=Art'],
    stock: 40,
    isFeatured: false,
    isNewArrival: true,
    dimensions: '18" x 24"',
    material: 'Matte Art Paper',
    frameType: 'Framed',
    rating: 4.7,
  },
  {
    name: 'Iron Man Mark 85 Holographic Poster',
    description: 'Tony Stark in the Mark 85 nanotech suit. Holographic foil finish creates shifting colors when light hits it. A tribute to the man who started it all. I am Iron Man.',
    price: 849,
    discountPrice: 0,
    category: 'Marvel',
    tags: ['iron man', 'tony stark', 'avengers', 'marvel', 'endgame'],
    images: ['https://placehold.co/300x400/111122/9b5de5?text=Art'],
    stock: 25,
    isFeatured: false,
    isNewArrival: false,
    dimensions: '12" x 18"',
    material: 'Holographic Foil Paper',
    frameType: 'Poster',
    rating: 4.6,
  },
  {
    name: 'Demon Slayer - Tanjiro Hinokami Kagura',
    description: 'Tanjiro Kamado performing the Hinokami Kagura dance — fire and water intertwined. Breathtaking art in sunset palette. Your room will never be the same.',
    price: 1199,
    discountPrice: 899,
    category: 'Anime',
    tags: ['tanjiro', 'demon slayer', 'kimetsu', 'hinokami', 'anime art'],
    images: ['https://placehold.co/300x400/111122/9b5de5?text=Art'],
    stock: 35,
    isFeatured: true,
    isNewArrival: false,
    dimensions: '16" x 24"',
    material: 'Stretched Canvas',
    frameType: 'Canvas',
    rating: 4.8,
  },
  {
    name: 'Joker - Why So Serious Neon Art',
    description: 'The Clown Prince of Crime. Bold neon-on-black aesthetic with the iconic "Why So Serious?" typography. This isn\'t decoration — it\'s a statement.',
    price: 1499,
    discountPrice: 1199,
    category: 'DC',
    tags: ['joker', 'dc', 'neon art', 'dark knight', 'why so serious'],
    images: ['https://placehold.co/300x400/111122/9b5de5?text=Art'],
    stock: 20,
    isFeatured: false,
    isNewArrival: true,
    dimensions: '18" x 24"',
    material: 'LED Neon Acrylic',
    frameType: 'Framed',
    rating: 4.9,
  },
  {
    name: 'Luffy - Gear 5 Sun God Nika',
    description: 'The Drums of Liberation beat for the Sun God Nika. Monkey D. Luffy in his most powerful Gear 5 transformation — pure white, pure chaos, pure freedom. One Piece at its peak.',
    price: 1099,
    discountPrice: 849,
    category: 'Anime',
    tags: ['luffy', 'one piece', 'gear 5', 'nika', 'anime'],
    images: ['https://placehold.co/300x400/111122/9b5de5?text=Art'],
    stock: 45,
    isFeatured: true,
    isNewArrival: true,
    dimensions: '18" x 24"',
    material: 'Premium Glossy Canvas',
    frameType: 'Canvas',
    rating: 4.9,
  },
  {
    name: 'Cyberpunk 2077 Night City Panorama',
    description: 'Night City never sleeps. Sweeping neon-lit cityscape from Cyberpunk 2077 in panoramic format. Ultra-wide aspect ratio for maximum immersion. The future is neon.',
    price: 1799,
    discountPrice: 1399,
    category: 'Gaming',
    tags: ['cyberpunk', 'night city', 'gaming', 'neon', 'sci-fi'],
    images: ['https://placehold.co/300x400/111122/9b5de5?text=Art'],
    stock: 18,
    isFeatured: false,
    isNewArrival: false,
    dimensions: '36" x 12"',
    material: 'Premium Satin Paper',
    frameType: 'Framed',
    rating: 4.7,
  },
  {
    name: 'Thor - God of Thunder 3D Layered Art',
    description: 'Mjolnir strikes! Thor in his full God of Thunder glory rendered in premium 3D layered wood. Lightning effects created by metallic foil inserts between layers.',
    price: 2799,
    discountPrice: 2299,
    category: 'Marvel',
    tags: ['thor', 'mjolnir', 'avengers', '3d art', 'marvel'],
    images: ['https://placehold.co/300x400/111122/9b5de5?text=Art'],
    stock: 10,
    isFeatured: true,
    isNewArrival: false,
    dimensions: '18" x 24"',
    material: 'MDF + Metallic Foil',
    frameType: '3D Layered',
    rating: 4.8,
  },
  {
    name: 'Naruto vs Sasuke - Final Valley Battle',
    description: 'The most iconic battle in anime history. Naruto and Sasuke at the Final Valley — brotherhood, rivalry, and destiny clash in this explosive dual-character composition.',
    price: 1399,
    discountPrice: 1099,
    category: 'Anime',
    tags: ['naruto', 'sasuke', 'final valley', 'shippuden', 'anime'],
    images: ['https://placehold.co/300x400/111122/9b5de5?text=Art'],
    stock: 30,
    isFeatured: false,
    isNewArrival: false,
    dimensions: '24" x 18"',
    material: 'Premium Canvas',
    frameType: 'Canvas',
    rating: 4.8,
  },
  {
    name: 'Superman vs Batman Dawn of Justice',
    description: 'The ultimate face-off. Superman and Batman — hope vs fear — in a dramatic dual-tone composition. Gold and silver monochrome palette with red dramatic highlight.',
    price: 1599,
    discountPrice: 1299,
    category: 'DC',
    tags: ['superman', 'batman', 'dc', 'dawn of justice', 'vs'],
    images: ['https://placehold.co/300x400/111122/9b5de5?text=Art'],
    stock: 22,
    isFeatured: false,
    isNewArrival: true,
    dimensions: '18" x 24"',
    material: 'Premium Matte Canvas',
    frameType: 'Canvas',
    rating: 4.6,
  },
];

const importData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Product.deleteMany();
    await User.deleteMany();
    await Cart.deleteMany();
    await Order.deleteMany();

    // Create admin user
    const admin = await User.create({
      name: 'Brukie Admin',
      email: 'admin@brukie.com',
      password: 'admin123456',
      role: 'admin',
    });

    // Create test user
    await User.create({
      name: 'Test User',
      email: 'user@brukie.com',
      password: 'user123456',
      role: 'user',
    });

    // Seed products
    const slugify = require('slugify');
    const productsWithSlugs = products.map(p => ({
      ...p,
      slug: slugify(p.name, { lower: true, strict: true }),
    }));
    const createdProducts = await Product.insertMany(productsWithSlugs);

    console.log(`✅ ${createdProducts.length} products seeded`);
    console.log(`✅ Admin: admin@brukie.com / admin123456`);
    console.log(`✅ User:  user@brukie.com  / user123456`);
    console.log('🌱 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

importData();
