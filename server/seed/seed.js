require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Address = require('../models/Address');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Order = require('../models/Order');
const Review = require('../models/Review');

const seedDatabase = async () => {
  await connectDB();

  console.log('Clearing existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Address.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Cart.deleteMany({}),
    Wishlist.deleteMany({}),
    Order.deleteMany({}),
    Review.deleteMany({}),
  ]);

  console.log('Seeding users...');
  const [adminPasswordHash, customerPasswordHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('Customer@123', 10),
  ]);

  const admin = await User.create({
    name: 'Aarav Mehta (Admin)',
    email: 'admin@vervegoods.com',
    passwordHash: adminPasswordHash,
    role: 'admin',
    phone: '+91 98200 11223',
  });

  const customer = await User.create({
    name: 'Riya Sharma',
    email: 'customer@vervegoods.com',
    passwordHash: customerPasswordHash,
    role: 'customer',
    phone: '+91 98765 43210',
  });

  const customerTwo = await User.create({
    name: 'Kabir Verma',
    email: 'kabir@vervegoods.com',
    passwordHash: customerPasswordHash,
    role: 'customer',
    phone: '+91 98111 22334',
  });

  console.log('Seeding addresses...');
  const primaryAddress = await Address.create({
    userId: customer._id,
    label: 'Home',
    fullName: 'Riya Sharma',
    phone: '+91 98765 43210',
    street: '42 Maplewood Residency, Indiranagar 100 Feet Road',
    apartment: 'Flat 4B, Tower 2',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560038',
    country: 'India',
    isDefault: true,
  });

  await Address.create({
    userId: customer._id,
    label: 'Office',
    fullName: 'Riya Sharma',
    phone: '+91 98765 43210',
    street: 'Level 7, Horizon Tech Park, Outer Ring Road',
    apartment: 'Bellandur',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560103',
    country: 'India',
    isDefault: false,
  });

  console.log('Seeding categories...');
  const categories = await Category.insertMany([
    {
      name: 'Audio & Tech',
      slug: 'audio-tech',
      description: 'Wireless acoustics, mechanical keyboards, and smart desk essentials.',
      image: '/images/products/headphones.jpg',
    },
    {
      name: 'Wearables',
      slug: 'wearables',
      description: 'Precision smartwatches and everyday connected accessories.',
      image: '/images/products/smartwatch.jpg',
    },
    {
      name: 'Bags & Carry',
      slug: 'bags-carry',
      description: 'Weather-resistant commuter packs and modular travel gear.',
      image: '/images/products/backpack.jpg',
    },
    {
      name: 'Home & Living',
      slug: 'home-living',
      description: 'Handcrafted ceramic brewers, architectural lighting, and decor.',
      image: '/images/products/coffee-set.jpg',
    },
    {
      name: 'Apparel & Footwear',
      slug: 'apparel-footwear',
      description: 'Organic cotton layers and minimalist suede everyday footwear.',
      image: '/images/products/sneakers.jpg',
    },
  ]);

  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  console.log('Seeding products...');
  const products = await Product.insertMany([
    {
      name: 'Aether ANC Studio Wireless Headphones',
      slug: 'aether-anc-studio-headphones',
      sku: 'VG-AUD-101',
      brand: 'Aether Acoustics',
      description:
        'Engineered with 40mm custom neodymium drivers, hybrid active noise cancellation up to 42dB, and 45 hours of continuous USB-C playback. Soft memory-foam lambskin earcups keep long work and travel sessions effortless.',
      highlights: [
        'Hybrid Active Noise Cancellation + Transparency Mode',
        '45-hour battery life with 10-min rapid charge (5 hrs)',
        'Bluetooth 5.4 multipoint pairing across two devices',
      ],
      price: 8999,
      compareAtPrice: 11999,
      images: ['/images/products/headphones.jpg', '/images/products/keyboard.jpg'],
      categoryId: catMap['audio-tech'],
      stock: 24,
      variants: {
        colors: ['Matte Black', 'Warm Silver', 'Midnight Slate'],
        sizes: ['One Size'],
      },
      status: 'active',
      isFeatured: true,
      ratingAverage: 4.8,
      reviewCount: 2,
    },
    {
      name: 'Kanso Tactile 75% Wireless Mechanical Keyboard',
      slug: 'kanso-75-wireless-keyboard',
      sku: 'VG-AUD-104',
      brand: 'Kanso Peripherals',
      description:
        'CNC-machined anodized aluminum chassis paired with hot-swappable tactile switches and double-shot PBT keycaps. Connects over 2.4GHz wireless, Bluetooth 5.1, or braided USB-C.',
      highlights: [
        'Gasket-mounted acoustic dampening foam',
        'Hot-swappable 5-pin PCB (Mac & Windows layouts included)',
        '4000mAh rechargeable battery lasting up to 3 weeks',
      ],
      price: 6499,
      compareAtPrice: 7999,
      images: ['/images/products/keyboard.jpg', '/images/products/desk-lamp.jpg'],
      categoryId: catMap['audio-tech'],
      stock: 15,
      variants: {
        colors: ['Ash Gray / Terracotta', 'Obsidian Dark'],
        sizes: ['75% Compact'],
      },
      status: 'active',
      isFeatured: true,
      ratingAverage: 4.7,
      reviewCount: 1,
    },
    {
      name: 'ChronoPulse Brushed Aluminum Smartwatch',
      slug: 'chronopulse-aluminum-smartwatch',
      sku: 'VG-WRB-201',
      brand: 'ChronoPulse',
      description:
        'An ultra-light aerospace aluminum smartwatch featuring an always-on AMOLED sapphire display, dual-band GPS, continuous heart-rate & sleep recovery tracking, and 10-day battery endurance.',
      highlights: [
        '1.43" AMOLED display with 1000-nit peak brightness',
        '5ATM water resistance & dual-band GPS navigation',
        'Quick-release 22mm fluoroelastomer strap',
      ],
      price: 10999,
      compareAtPrice: 13499,
      images: ['/images/products/smartwatch.jpg'],
      categoryId: catMap['wearables'],
      stock: 18,
      variants: {
        colors: ['Brushed Silver', 'Graphite Black'],
        sizes: ['41mm', '45mm'],
      },
      status: 'active',
      isFeatured: true,
      ratingAverage: 4.6,
      reviewCount: 1,
    },
    {
      name: 'Nomad Waxed Canvas & Leather Commuter Backpack',
      slug: 'nomad-waxed-canvas-backpack',
      sku: 'VG-BAG-301',
      brand: 'Nomad Goods',
      description:
        'Built for daily commutes and weekend flights with 16oz water-repellent waxed cotton canvas, full-grain vegetable-tanned leather trim, and a suspended padded 16-inch laptop compartment.',
      highlights: [
        '22L capacity with clamshell main opening',
        'Suspended 16" laptop sleeve + hidden passport pocket',
        'Luggage pass-through strap and brass YKK zippers',
      ],
      price: 4599,
      compareAtPrice: 5499,
      images: ['/images/products/backpack.jpg'],
      categoryId: catMap['bags-carry'],
      stock: 12,
      variants: {
        colors: ['Olive & Saddle Tan', 'Charcoal'],
        sizes: ['22L Standard', '28L Weekender'],
      },
      status: 'active',
      isFeatured: true,
      ratingAverage: 4.9,
      reviewCount: 1,
    },
    {
      name: 'Atelier Matte Ceramic Pour-Over Coffee Set',
      slug: 'atelier-ceramic-pour-over-set',
      sku: 'VG-HOM-401',
      brand: 'Atelier Living',
      description:
        'Wheel-thrown stoneware pour-over dripper and 600ml server carafe finished in satin mineral glaze. Spiral interior ribs ensure balanced extraction and bright clarity in every cup.',
      highlights: [
        'Includes V60 ceramic dripper, 600ml carafe & 50 paper filters',
        'High-fired thermal stoneware retains brew temperature',
        'Dishwasher and microwave safe matte glaze',
      ],
      price: 2499,
      compareAtPrice: 2999,
      images: ['/images/products/coffee-set.jpg'],
      categoryId: catMap['home-living'],
      stock: 30,
      variants: {
        colors: ['Chalk White', 'Sandstone'],
        sizes: ['600ml (2–4 Cups)'],
      },
      status: 'active',
      isFeatured: true,
      ratingAverage: 4.8,
      reviewCount: 1,
    },
    {
      name: 'Lumina Brass & Charcoal Architectural Desk Lamp',
      slug: 'lumina-architectural-desk-lamp',
      sku: 'VG-HOM-405',
      brand: 'Atelier Living',
      description:
        'Precision-balanced cantilever desk lamp with stepless touch dimming, warm-to-daylight color temperature control (2700K–5000K), and glare-free high-CRI 95+ LED illumination.',
      highlights: [
        'CRI 95+ flicker-free studio lighting',
        '3-axis articulated matte brass & steel arm',
        'Integrated USB-C charging port in weighted base',
      ],
      price: 3899,
      compareAtPrice: 4699,
      images: ['/images/products/desk-lamp.jpg'],
      categoryId: catMap['home-living'],
      stock: 4, // Intentionally low stock to showcase Low Stock Alerts in Admin Dashboard!
      variants: {
        colors: ['Brass & Charcoal', 'Matte Black'],
        sizes: ['Standard'],
      },
      status: 'active',
      isFeatured: false,
      ratingAverage: 4.5,
      reviewCount: 0,
    },
    {
      name: 'Solstice Suede & Organic Canvas Low-Top Sneakers',
      slug: 'solstice-suede-low-top-sneakers',
      sku: 'VG-APP-501',
      brand: 'Solstice Footwear',
      description:
        'Minimalist everyday court sneakers crafted from LWG-certified suede overlays, breathable organic cotton lining, and natural vulcanized gum-rubber cupsoles with OrthoLite cushioning.',
      highlights: [
        'Ethically sourced suede & organic cotton upper',
        'Removable ergonomic OrthoLite footbed',
        'Hand-stitched sidewalls for long-lasting wear',
      ],
      price: 4299,
      compareAtPrice: 5299,
      images: ['/images/products/sneakers.jpg'],
      categoryId: catMap['apparel-footwear'],
      stock: 20,
      variants: {
        colors: ['Cream & Sage', 'Chalk White'],
        sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10'],
      },
      status: 'active',
      isFeatured: true,
      ratingAverage: 4.7,
      reviewCount: 1,
    },
    {
      name: 'Verve Tailored Recycled Cotton Overshirt Jacket',
      slug: 'verve-recycled-cotton-overshirt',
      sku: 'VG-APP-508',
      brand: 'Verve Apparel',
      description:
        'Structured mid-weight twill overshirt spun from 100% recycled organic cotton. Designed to layer effortlessly over tees or knitwear with horn buttons and twin utility chest pockets.',
      highlights: [
        '310 GSM garment-washed organic twill',
        'Relaxed tailored silhouette with corozo nut buttons',
        'Pre-shrunk for consistent fit after wash',
      ],
      price: 3199,
      compareAtPrice: 3999,
      images: ['/images/products/jacket.jpg'],
      categoryId: catMap['apparel-footwear'],
      stock: 3, // Low stock alert item
      variants: {
        colors: ['Deep Navy', 'Olive Moss'],
        sizes: ['S', 'M', 'L', 'XL'],
      },
      status: 'active',
      isFeatured: false,
      ratingAverage: 4.6,
      reviewCount: 0,
    },
    {
      name: 'Aether Studio Pro USB-C DAC & Headphone Stand Bundle',
      slug: 'aether-studio-desk-bundle',
      sku: 'VG-AUD-109',
      brand: 'Aether Acoustics',
      description:
        'Complete desktop audio upgrade pairing our anodized aluminum headphone stand with a high-resolution 32-bit USB-C DAC amplifier for studio-grade clarity.',
      highlights: [
        '32-bit / 384kHz Hi-Res audio decoding',
        'Weighted silicone-padded aluminum stand',
        'Plug-and-play across macOS, Windows, and Android',
      ],
      price: 2799,
      compareAtPrice: 3499,
      images: ['/images/products/desk-bundle.jpg'],
      categoryId: catMap['audio-tech'],
      stock: 0, // Out of stock item for stock-status & validation demos!
      variants: {
        colors: ['Space Gray'],
        sizes: ['One Size'],
      },
      status: 'active',
      isFeatured: false,
      ratingAverage: 4.4,
      reviewCount: 0,
    },
    {
      name: 'Nomad Modular Tech Organizer Pouch',
      slug: 'nomad-tech-organizer-pouch',
      sku: 'VG-BAG-306',
      brand: 'Nomad Goods',
      description:
        'Keep chargers, SSDs, cables, and power banks neatly sorted on the move. Features elastic mesh loops, micro-fleece pockets, and weatherproof recycled ripstop shell.',
      highlights: [
        'Accordion-style wide opening for quick visibility',
        'Dedicated Apple Pencil / stylus loop & SD card slots',
        'Fits effortlessly inside the Nomad 22L Backpack',
      ],
      price: 1299,
      compareAtPrice: 1599,
      images: ['/images/products/carry-pouch.jpg'],
      categoryId: catMap['bags-carry'],
      stock: 42,
      variants: {
        colors: ['Olive Green', 'Black'],
        sizes: ['Compact'],
      },
      status: 'active',
      isFeatured: false,
      ratingAverage: 4.5,
      reviewCount: 0,
    },
  ]);

  console.log('Seeding reviews...');
  await Review.insertMany([
    {
      userId: customer._id,
      productId: products[0]._id,
      rating: 5,
      title: 'Incredible ANC and comfort for flights',
      comment:
        'Wore these on a 6-hour flight and barely heard the cabin hum. Battery lasted all week without charging.',
    },
    {
      userId: customerTwo._id,
      productId: products[0]._id,
      rating: 5,
      title: 'Crisp soundstage and solid build',
      comment:
        'Multipoint switching between my laptop and phone works instantaneously. Worth every rupee.',
    },
    {
      userId: customer._id,
      productId: products[1]._id,
      rating: 5,
      title: 'Dreamy typing acoustics',
      comment:
        'The gasket mount gives a deep, muted thock right out of the box. Love the terracotta accent keys.',
    },
    {
      userId: customerTwo._id,
      productId: products[2]._id,
      rating: 5,
      title: 'Bright screen and 9-day battery',
      comment:
        'Finally a sleek smartwatch I do not need to charge every night. GPS lock during morning runs is super fast.',
    },
    {
      userId: customer._id,
      productId: products[3]._id,
      rating: 5,
      title: 'Survived heavy monsoon rain',
      comment:
        'My laptop stayed bone dry during a downpour. The leather detailing makes it look sharp at client meetings.',
    },
    {
      userId: customer._id,
      productId: products[4]._id,
      rating: 5,
      title: 'Morning coffee ritual upgraded',
      comment:
        'Beautiful matte glaze and clean pour spout with zero dripping.',
    },
    {
      userId: customerTwo._id,
      productId: products[6]._id,
      rating: 5,
      title: 'Super comfortable out of the box',
      comment:
        'Sage suede panels look even better in person. Zero break-in time needed.',
    },
  ]);

  console.log('Seeding initial wishlist & orders...');
  await Wishlist.create({
    userId: customer._id,
    productIds: [products[2]._id, products[4]._id],
  });

  await Order.create([
    {
      orderNumber: 'VG-20261201-4821',
      userId: customer._id,
      addressSnapshot: {
        label: primaryAddress.label,
        fullName: primaryAddress.fullName,
        phone: primaryAddress.phone,
        street: primaryAddress.street,
        apartment: primaryAddress.apartment,
        city: primaryAddress.city,
        state: primaryAddress.state,
        postalCode: primaryAddress.postalCode,
        country: primaryAddress.country,
      },
      itemsSnapshot: [
        {
          productId: products[0]._id,
          name: products[0].name,
          slug: products[0].slug,
          image: products[0].images[0],
          price: products[0].price,
          quantity: 1,
          variant: { color: 'Matte Black', size: 'One Size' },
          lineTotal: 8999,
        },
      ],
      totals: { subtotal: 8999, shipping: 0, tax: 449.95, discount: 0, total: 9448.95 },
      paymentMethod: 'MOCK_UPI',
      paymentStatus: 'Paid',
      paymentRef: 'SIM-98F1A2B3',
      orderStatus: 'Delivered',
      statusHistory: [
        { status: 'Placed', note: 'Order placed by customer.', updatedBy: customer._id },
        { status: 'Confirmed', note: 'Sandbox UPI payment succeeded.', updatedBy: customer._id },
        { status: 'Shipped', note: 'Dispatched via BlueDart Express.', updatedBy: admin._id },
        { status: 'Delivered', note: 'Delivered to recipient.', updatedBy: admin._id },
      ],
    },
    {
      orderNumber: 'VG-20261205-7194',
      userId: customer._id,
      addressSnapshot: {
        label: primaryAddress.label,
        fullName: primaryAddress.fullName,
        phone: primaryAddress.phone,
        street: primaryAddress.street,
        apartment: primaryAddress.apartment,
        city: primaryAddress.city,
        state: primaryAddress.state,
        postalCode: primaryAddress.postalCode,
        country: primaryAddress.country,
      },
      itemsSnapshot: [
        {
          productId: products[4]._id,
          name: products[4].name,
          slug: products[4].slug,
          image: products[4].images[0],
          price: products[4].price,
          quantity: 1,
          variant: { color: 'Chalk White', size: '600ml (2–4 Cups)' },
          lineTotal: 2499,
        },
        {
          productId: products[9]._id,
          name: products[9].name,
          slug: products[9].slug,
          image: products[9].images[0],
          price: products[9].price,
          quantity: 1,
          variant: { color: 'Olive Green', size: 'Compact' },
          lineTotal: 1299,
        },
      ],
      totals: { subtotal: 3798, shipping: 0, tax: 189.9, discount: 0, total: 3987.9 },
      paymentMethod: 'MOCK_CARD',
      paymentStatus: 'Paid',
      paymentRef: 'SIM-44C9D2E1',
      orderStatus: 'Shipped',
      statusHistory: [
        { status: 'Placed', note: 'Order placed by customer.', updatedBy: customer._id },
        { status: 'Confirmed', note: 'Sandbox card payment succeeded.', updatedBy: customer._id },
        { status: 'Shipped', note: 'Package in transit to Bengaluru hub.', updatedBy: admin._id },
      ],
    },
    {
      orderNumber: 'VG-20261208-3302',
      userId: customerTwo._id,
      addressSnapshot: {
        label: 'Home',
        fullName: 'Kabir Verma',
        phone: '+91 98111 22334',
        street: '18 Golf Course Extension Road',
        apartment: 'Apt 902',
        city: 'Gurugram',
        state: 'Haryana',
        postalCode: '122018',
        country: 'India',
      },
      itemsSnapshot: [
        {
          productId: products[6]._id,
          name: products[6].name,
          slug: products[6].slug,
          image: products[6].images[0],
          price: products[6].price,
          quantity: 1,
          variant: { color: 'Cream & Sage', size: 'UK 9' },
          lineTotal: 4299,
        },
      ],
      totals: { subtotal: 4299, shipping: 0, tax: 214.95, discount: 0, total: 4513.95 },
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      paymentRef: 'SIM-77E0A119',
      orderStatus: 'Confirmed',
      statusHistory: [
        { status: 'Placed', note: 'Order placed by customer.', updatedBy: customerTwo._id },
        { status: 'Confirmed', note: 'Cash on Delivery confirmed.', updatedBy: customerTwo._id },
      ],
    },
  ]);

  console.log('Database seeded successfully!');
  console.log('Demo Admin: admin@vervegoods.com / Admin@123');
  console.log('Demo Customer: customer@vervegoods.com / Customer@123');
  process.exit(0);
};

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
