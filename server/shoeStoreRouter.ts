/**
 * shoeStoreRouter — Shoe Store: Cleats & Basketball Shoes
 *
 * Procedures:
 *  - listProducts    : list/search/filter products (public)
 *  - getProduct      : get single product by id or slug (public)
 *  - getFeatured     : get featured/hero products (public)
 *  - addToCart       : add item to cart (protected)
 *  - getCart         : get current user's cart with product details (protected)
 *  - updateCartItem  : update quantity (protected)
 *  - removeFromCart  : remove item from cart (protected)
 *  - clearCart       : clear all cart items (protected)
 *  - checkout        : create Stripe checkout session (protected)
 *  - getOrders       : get order history (protected)
 *  - getOrder        : get single order with line items (protected)
 */

import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import {
  shoeProducts,
  shoeCartItems,
  shoeOrders,
  shoeOrderItems,
} from "../drizzle/schema";
import { eq, and, desc, asc, like, or, inArray, sql } from "drizzle-orm";
import Stripe from "stripe";
import { ENV } from "./_core/env";

// ─── Stripe client ────────────────────────────────────────────────────────────
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", { apiVersion: "2026-03-25.dahlia" });

// ─── Seed data ────────────────────────────────────────────────────────────────
const SEED_PRODUCTS = [
  // ── FOOTBALL CLEATS ──────────────────────────────────────────────────────
  {
    slug: "nike-alpha-menace-pro-3",
    name: "Nike Alpha Menace Pro 3",
    brand: "Nike",
    category: "football_cleats" as const,
    tagline: "Dominate the line of scrimmage",
    description: "The Nike Alpha Menace Pro 3 delivers explosive traction and superior ankle support for linemen and skill players. Features a full-length Zoom Air unit for cushioning and a reinforced toe cap for durability in the trenches.",
    priceCents: 13000,
    originalPriceCents: 15000,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/alpha-menace-pro-3.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/alpha-menace-pro-3.jpg"]),
    colorways: JSON.stringify(["Black/White", "White/Black", "Team Red", "Royal Blue"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14,15]),
    techFeatures: JSON.stringify(["Full-length Zoom Air", "Flywire cables", "Reinforced toe cap", "7-cleat configuration", "TPU outsole"]),
    surface: "grass" as const,
    sport: "football" as const,
    ratingTen: 46,
    reviewCount: 1284,
    featured: "yes" as const,
    sortOrder: 1,
  },
  {
    slug: "nike-vapor-edge-pro-360",
    name: "Nike Vapor Edge Pro 360",
    brand: "Nike",
    category: "football_cleats" as const,
    tagline: "Speed-focused cleat for skill positions",
    description: "Built for the fastest players on the field. The Vapor Edge Pro 360 wraps your foot in a lightweight, breathable upper while the aggressive cleat pattern provides explosive traction on natural grass.",
    priceCents: 14000,
    originalPriceCents: 16000,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/vapor-edge-pro-360.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/vapor-edge-pro-360.jpg"]),
    colorways: JSON.stringify(["Black/Chrome", "White/Volt", "Metallic Silver", "Team Colors"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14]),
    techFeatures: JSON.stringify(["360° Flyknit upper", "Zoom Air heel", "Aggressive 7-cleat pattern", "Low-cut design", "Carbon fiber plate"]),
    surface: "grass" as const,
    sport: "football" as const,
    ratingTen: 48,
    reviewCount: 2156,
    featured: "yes" as const,
    sortOrder: 2,
  },
  {
    slug: "nike-battle-football-cleat",
    name: "Nike Battle Football Cleat",
    brand: "Nike",
    category: "nike_battle" as const,
    tagline: "Built for battle. Built for victory.",
    description: "The Nike Battle is engineered for athletes who play with aggression. A durable synthetic upper, reinforced heel counter, and multi-directional cleat pattern make this the go-to cleat for linebackers and defensive ends.",
    priceCents: 8500,
    originalPriceCents: 10000,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/nike-battle-cleat.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/nike-battle-cleat.jpg"]),
    colorways: JSON.stringify(["Black/White", "White/Red", "Navy/Gold", "Forest Green"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14,15]),
    techFeatures: JSON.stringify(["Durable synthetic upper", "Reinforced heel counter", "Multi-directional cleats", "Padded collar", "TPU outsole"]),
    surface: "grass" as const,
    sport: "football" as const,
    ratingTen: 44,
    reviewCount: 876,
    featured: "yes" as const,
    sortOrder: 3,
  },
  {
    slug: "adidas-adizero-electric",
    name: "Adidas Adizero Electric",
    brand: "Adidas",
    category: "football_cleats" as const,
    tagline: "Lightest. Fastest. Adizero.",
    description: "The Adizero Electric is Adidas' lightest football cleat ever. Weighing in at just 6.8oz, it features a Sprintframe outsole and LIGHTSTRIKE midsole for explosive speed off the line.",
    priceCents: 15000,
    originalPriceCents: 17000,
    imageUrl: "https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/adizero-electric.jpg",
    imageUrls: JSON.stringify(["https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/adizero-electric.jpg"]),
    colorways: JSON.stringify(["Core Black", "Cloud White", "Solar Red", "Team Royal Blue"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14]),
    techFeatures: JSON.stringify(["LIGHTSTRIKE midsole", "Sprintframe outsole", "6.8oz total weight", "Primeknit upper", "14-cleat configuration"]),
    surface: "grass" as const,
    sport: "football" as const,
    ratingTen: 47,
    reviewCount: 1543,
    featured: "no" as const,
    sortOrder: 4,
  },
  {
    slug: "under-armour-highlight-mc",
    name: "Under Armour Highlight MC",
    brand: "Under Armour",
    category: "football_cleats" as const,
    tagline: "Make your highlight reel",
    description: "The UA Highlight MC is the cleat that launched a revolution. Worn by elite skill players worldwide, it features a full-length UA SpeedForm construction and a 7-cleat configuration for maximum traction.",
    priceCents: 12000,
    originalPriceCents: 14000,
    imageUrl: "https://underarmour.scene7.com/is/image/Underarmour/highlight-mc.jpg",
    imageUrls: JSON.stringify(["https://underarmour.scene7.com/is/image/Underarmour/highlight-mc.jpg"]),
    colorways: JSON.stringify(["Black/White", "White/Black", "Stealth Gray", "Red/Black"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14,15]),
    techFeatures: JSON.stringify(["UA SpeedForm construction", "Charged Cushioning", "7-cleat TPU plate", "Molded collar", "Mesh upper"]),
    surface: "grass" as const,
    sport: "football" as const,
    ratingTen: 45,
    reviewCount: 2089,
    featured: "no" as const,
    sortOrder: 5,
  },
  {
    slug: "nike-vapor-untouchable-pro-3",
    name: "Nike Vapor Untouchable Pro 3",
    brand: "Nike",
    category: "football_cleats" as const,
    tagline: "Untouchable speed, unstoppable traction",
    description: "The Vapor Untouchable Pro 3 is Nike's elite skill-position cleat. A one-piece Flyknit upper wraps the foot for a sock-like fit, while the carbon fiber plate and Zoom Air unit deliver explosive responsiveness.",
    priceCents: 18000,
    originalPriceCents: 20000,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/vapor-untouchable-pro-3.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/vapor-untouchable-pro-3.jpg"]),
    colorways: JSON.stringify(["Black/Metallic Gold", "White/Chrome", "Team Colors"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14]),
    techFeatures: JSON.stringify(["One-piece Flyknit upper", "Carbon fiber plate", "Zoom Air unit", "Aggressive 7-cleat pattern", "Sock-like fit"]),
    surface: "grass" as const,
    sport: "football" as const,
    ratingTen: 49,
    reviewCount: 3421,
    featured: "yes" as const,
    sortOrder: 6,
  },
  {
    slug: "new-balance-burn-x4",
    name: "New Balance Burn X4",
    brand: "New Balance",
    category: "football_cleats" as const,
    tagline: "Precision-engineered for speed",
    description: "The Burn X4 from New Balance is a lightweight speed cleat designed for wide receivers and defensive backs. Features a breathable mesh upper and a precision-molded cleat plate for explosive acceleration.",
    priceCents: 9500,
    originalPriceCents: 11000,
    imageUrl: "https://nb.scene7.com/is/image/NB/burn-x4-football.jpg",
    imageUrls: JSON.stringify(["https://nb.scene7.com/is/image/NB/burn-x4-football.jpg"]),
    colorways: JSON.stringify(["Black/White", "White/Blue", "Team Red"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14]),
    techFeatures: JSON.stringify(["Breathable mesh upper", "Precision-molded cleat plate", "REVlite midsole", "Padded collar", "Synthetic overlays"]),
    surface: "grass" as const,
    sport: "football" as const,
    ratingTen: 43,
    reviewCount: 654,
    featured: "no" as const,
    sortOrder: 7,
  },
  {
    slug: "adidas-freak-ultra-22",
    name: "Adidas Freak Ultra 22",
    brand: "Adidas",
    category: "football_cleats" as const,
    tagline: "Freak-level performance",
    description: "The Freak Ultra 22 is Adidas' top-tier lineman cleat. A high-cut design provides maximum ankle support, while the BOOST midsole delivers all-day comfort during long practices and games.",
    priceCents: 16000,
    originalPriceCents: 18000,
    imageUrl: "https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/freak-ultra-22.jpg",
    imageUrls: JSON.stringify(["https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/freak-ultra-22.jpg"]),
    colorways: JSON.stringify(["Core Black", "Cloud White", "Team Power Red"]),
    availableSizes: JSON.stringify([8,8.5,9,9.5,10,10.5,11,11.5,12,13,14,15]),
    techFeatures: JSON.stringify(["BOOST midsole", "High-cut design", "Primeknit upper", "SPRINTSKIN outsole", "Ankle strap"]),
    surface: "grass" as const,
    sport: "football" as const,
    ratingTen: 46,
    reviewCount: 987,
    featured: "no" as const,
    sortOrder: 8,
  },
  // ── JORDAN CLEATS ────────────────────────────────────────────────────────
  {
    slug: "jordan-1-td-football-cleat",
    name: "Jordan 1 TD Football Cleat",
    brand: "Jordan",
    category: "jordan" as const,
    tagline: "Iconic style meets elite performance",
    description: "The Jordan 1 TD brings the legendary Air Jordan 1 silhouette to the football field. A premium leather and synthetic upper delivers iconic style, while the detachable cleat system provides versatile traction on any surface.",
    priceCents: 16000,
    originalPriceCents: 18000,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/jordan-1-td-cleat.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/jordan-1-td-cleat.jpg"]),
    colorways: JSON.stringify(["Black/Red", "White/Black/Red", "Royal Blue/White", "Bred", "Shadow"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14]),
    techFeatures: JSON.stringify(["Premium leather/synthetic upper", "Air-Sole unit", "Detachable cleat system", "Padded collar", "Iconic Jordan Wings logo"]),
    surface: "grass" as const,
    sport: "football" as const,
    ratingTen: 48,
    reviewCount: 4231,
    featured: "yes" as const,
    sortOrder: 9,
  },
  {
    slug: "jordan-11-retro-low-football",
    name: "Jordan 11 Retro Low Football",
    brand: "Jordan",
    category: "jordan" as const,
    tagline: "Patent leather meets the gridiron",
    description: "The Jordan 11 Retro Low Football cleat translates the iconic patent leather and carbon fiber plate of the original Jordan 11 to the football field. Worn by elite skill players who want to stand out.",
    priceCents: 20000,
    originalPriceCents: 22000,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/jordan-11-low-football.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/jordan-11-low-football.jpg"]),
    colorways: JSON.stringify(["Black/Concord", "White/Columbia Blue", "Bred"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14]),
    techFeatures: JSON.stringify(["Patent leather mudguard", "Carbon fiber plate", "Air-Sole unit", "Ballistic mesh upper", "Zoom Air"]),
    surface: "grass" as const,
    sport: "football" as const,
    ratingTen: 49,
    reviewCount: 2876,
    featured: "yes" as const,
    sortOrder: 10,
  },
  {
    slug: "jordan-6-retro-football",
    name: "Jordan 6 Retro Football Cleat",
    brand: "Jordan",
    category: "jordan" as const,
    tagline: "Championship DNA on the field",
    description: "Inspired by the shoe MJ wore to his first NBA championship, the Jordan 6 Football Cleat brings championship-level performance to the gridiron with a visible Air unit and iconic rubber tongue pull tab.",
    priceCents: 17500,
    originalPriceCents: 19500,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/jordan-6-football.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/jordan-6-football.jpg"]),
    colorways: JSON.stringify(["Carmine", "Black/Infrared", "White/Metallic Silver"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14]),
    techFeatures: JSON.stringify(["Visible Air unit", "Rubber pull tab", "Synthetic nubuck upper", "Herringbone cleat pattern", "Padded ankle collar"]),
    surface: "grass" as const,
    sport: "football" as const,
    ratingTen: 47,
    reviewCount: 1654,
    featured: "no" as const,
    sortOrder: 11,
  },
  // ── BASKETBALL SHOES ─────────────────────────────────────────────────────
  {
    slug: "jordan-38",
    name: "Air Jordan XXXVIII",
    brand: "Jordan",
    category: "basketball" as const,
    tagline: "Engineered for the next generation",
    description: "The Air Jordan XXXVIII (38) is Luka Dončić's signature shoe, featuring a full-length Air Strobel unit for plush cushioning and a Zoom Air bag in the forefoot for explosive responsiveness. The woven upper provides a secure, sock-like fit.",
    priceCents: 18500,
    originalPriceCents: 20000,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/air-jordan-38.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/air-jordan-38.jpg"]),
    colorways: JSON.stringify(["White/University Blue", "Black/Gym Red", "Cement Grey", "Luka PE"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14,15]),
    techFeatures: JSON.stringify(["Full-length Air Strobel", "Forefoot Zoom Air", "Woven upper", "Herringbone traction", "Cushlon ST foam"]),
    surface: "indoor" as const,
    sport: "basketball" as const,
    ratingTen: 47,
    reviewCount: 3456,
    featured: "yes" as const,
    sortOrder: 12,
  },
  {
    slug: "nike-lebron-21",
    name: "Nike LeBron 21",
    brand: "Nike",
    category: "basketball" as const,
    tagline: "Power meets precision",
    description: "The LeBron 21 is built for the most complete player in the game. A full-length Air Max unit provides maximum cushioning for LeBron's powerful game, while the articulated traction pattern delivers grip in all directions.",
    priceCents: 20000,
    originalPriceCents: 22000,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/lebron-21.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/lebron-21.jpg"]),
    colorways: JSON.stringify(["Akoya", "Tahitian", "Algae", "Chosen 1"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14,15,16,18]),
    techFeatures: JSON.stringify(["Full-length Air Max", "Articulated traction", "Engineered mesh upper", "Zoom Air forefoot", "Reinforced heel"]),
    surface: "indoor" as const,
    sport: "basketball" as const,
    ratingTen: 48,
    reviewCount: 5123,
    featured: "yes" as const,
    sortOrder: 13,
  },
  {
    slug: "nike-kd-17",
    name: "Nike KD 17",
    brand: "Nike",
    category: "basketball" as const,
    tagline: "Silky smooth, relentlessly efficient",
    description: "The KD 17 is engineered for Kevin Durant's silky-smooth offensive game. A lightweight Flyknit upper wraps the foot for precision, while the dual Zoom Air units provide responsive cushioning for quick cuts and pull-up jumpers.",
    priceCents: 17500,
    originalPriceCents: 19000,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/kd-17.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/kd-17.jpg"]),
    colorways: JSON.stringify(["Sunrise", "Metallic Gold", "Black/White", "Easy Money Sniper"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14,15]),
    techFeatures: JSON.stringify(["Dual Zoom Air units", "Flyknit upper", "Herringbone outsole", "Cushlon foam", "Lace shroud"]),
    surface: "indoor" as const,
    sport: "basketball" as const,
    ratingTen: 46,
    reviewCount: 2987,
    featured: "yes" as const,
    sortOrder: 14,
  },
  {
    slug: "nike-kyrie-9",
    name: "Nike Kyrie 9",
    brand: "Nike",
    category: "basketball" as const,
    tagline: "Unpredictable. Unstoppable.",
    description: "The Kyrie 9 is built for Kyrie Irving's unpredictable, ankle-breaking style of play. A low-cut design with a wide, flat outsole provides maximum court feel, while the multi-directional traction pattern handles every crossover.",
    priceCents: 13000,
    originalPriceCents: 15000,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/kyrie-9.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/kyrie-9.jpg"]),
    colorways: JSON.stringify(["Black/Gold", "White/University Red", "Teal/Purple", "Uncle Drew"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14]),
    techFeatures: JSON.stringify(["Zoom Air unit", "Wide flat outsole", "Multi-directional traction", "Woven upper", "Low-cut design"]),
    surface: "indoor" as const,
    sport: "basketball" as const,
    ratingTen: 45,
    reviewCount: 1876,
    featured: "no" as const,
    sortOrder: 15,
  },
  {
    slug: "adidas-harden-vol-8",
    name: "Adidas Harden Vol. 8",
    brand: "Adidas",
    category: "basketball" as const,
    tagline: "Step back into greatness",
    description: "The Harden Vol. 8 is engineered for James Harden's step-back, iso-heavy game. BOOST cushioning in the heel provides energy return on pull-up jumpers, while the herringbone traction handles quick direction changes.",
    priceCents: 14000,
    originalPriceCents: 16000,
    imageUrl: "https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/harden-vol-8.jpg",
    imageUrls: JSON.stringify(["https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/harden-vol-8.jpg"]),
    colorways: JSON.stringify(["Core Black", "Cloud White", "Scarlet", "Harden PE"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14,15]),
    techFeatures: JSON.stringify(["BOOST cushioning", "Herringbone traction", "Primeknit upper", "Torsion system", "Lace cage"]),
    surface: "indoor" as const,
    sport: "basketball" as const,
    ratingTen: 44,
    reviewCount: 1234,
    featured: "no" as const,
    sortOrder: 16,
  },
  {
    slug: "under-armour-curry-11",
    name: "Under Armour Curry 11",
    brand: "Under Armour",
    category: "basketball" as const,
    tagline: "The greatest shooter's shoe",
    description: "The Curry 11 is built around Steph Curry's unique movement patterns — quick cuts, off-ball movement, and catch-and-shoot situations. UA Flow cushioning provides a smooth, responsive ride with no rubber outsole for maximum court feel.",
    priceCents: 16000,
    originalPriceCents: 18000,
    imageUrl: "https://underarmour.scene7.com/is/image/Underarmour/curry-11.jpg",
    imageUrls: JSON.stringify(["https://underarmour.scene7.com/is/image/Underarmour/curry-11.jpg"]),
    colorways: JSON.stringify(["Dub Nation", "Black/Gold", "White/Blue", "Curry PE"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14,15]),
    techFeatures: JSON.stringify(["UA Flow cushioning", "No rubber outsole", "Textile upper", "Anatomical last", "Charged Cushioning"]),
    surface: "indoor" as const,
    sport: "basketball" as const,
    ratingTen: 47,
    reviewCount: 2765,
    featured: "yes" as const,
    sortOrder: 17,
  },
  {
    slug: "puma-mb-03",
    name: "Puma MB.03",
    brand: "Puma",
    category: "basketball" as const,
    tagline: "LaMelo's most expressive shoe yet",
    description: "The MB.03 is LaMelo Ball's third signature shoe with Puma. Featuring an exaggerated sole unit and bold colorways, it delivers NITRO foam cushioning for explosive responsiveness and a statement look on and off the court.",
    priceCents: 12500,
    originalPriceCents: 14000,
    imageUrl: "https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa/global/mb03.jpg",
    imageUrls: JSON.stringify(["https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa/global/mb03.jpg"]),
    colorways: JSON.stringify(["Rick's Picks", "LaFrance", "Galaxy", "White/Gold"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14]),
    techFeatures: JSON.stringify(["NITRO foam", "Exaggerated sole", "Textile upper", "Herringbone traction", "Ankle strap"]),
    surface: "indoor" as const,
    sport: "basketball" as const,
    ratingTen: 45,
    reviewCount: 1543,
    featured: "no" as const,
    sortOrder: 18,
  },
  // ── SOCCER CLEATS ────────────────────────────────────────────────────────
  {
    slug: "nike-mercurial-superfly-9",
    name: "Nike Mercurial Superfly 9 Elite",
    brand: "Nike",
    category: "soccer_cleats" as const,
    tagline: "Speed without limits",
    description: "The Mercurial Superfly 9 Elite is Nike's fastest soccer cleat. A Vaporposite+ upper provides a second-skin fit, while the All Conditions Control (ACC) technology maintains grip in wet and dry conditions.",
    priceCents: 27500,
    originalPriceCents: 30000,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/mercurial-superfly-9.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/mercurial-superfly-9.jpg"]),
    colorways: JSON.stringify(["Volt/Black", "White/Chrome", "Crimson/Black", "Dream Speed"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13]),
    techFeatures: JSON.stringify(["Vaporposite+ upper", "ACC technology", "Carbon fiber plate", "Dynamic Fit collar", "Chevron studs"]),
    surface: "grass" as const,
    sport: "soccer" as const,
    ratingTen: 48,
    reviewCount: 2341,
    featured: "no" as const,
    sortOrder: 19,
  },
  {
    slug: "adidas-predator-accuracy",
    name: "Adidas Predator Accuracy+",
    brand: "Adidas",
    category: "soccer_cleats" as const,
    tagline: "Precision is power",
    description: "The Predator Accuracy+ features CONTROLSKIN technology with rubber elements on the upper for enhanced ball control and striking accuracy. The PRIMEKNIT+ upper provides a sock-like fit.",
    priceCents: 25000,
    originalPriceCents: 28000,
    imageUrl: "https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/predator-accuracy.jpg",
    imageUrls: JSON.stringify(["https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/predator-accuracy.jpg"]),
    colorways: JSON.stringify(["Core Black/White", "Solar Red", "Team Solar Yellow"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13]),
    techFeatures: JSON.stringify(["CONTROLSKIN rubber elements", "PRIMEKNIT+ upper", "SPRINTFRAME outsole", "Laceless design", "Sock collar"]),
    surface: "grass" as const,
    sport: "soccer" as const,
    ratingTen: 47,
    reviewCount: 1876,
    featured: "no" as const,
    sortOrder: 20,
  },
  // ── TRAINING SHOES ───────────────────────────────────────────────────────
  {
    slug: "nike-react-metcon-turbo-2",
    name: "Nike React Metcon Turbo 2",
    brand: "Nike",
    category: "training" as const,
    tagline: "Train harder. Recover faster.",
    description: "The React Metcon Turbo 2 is Nike's most versatile training shoe. React foam provides plush cushioning for cardio, while the flat, stable heel handles heavy lifting. The rubber outsole delivers grip on turf and gym floors.",
    priceCents: 13000,
    originalPriceCents: 15000,
    imageUrl: "https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/react-metcon-turbo-2.jpg",
    imageUrls: JSON.stringify(["https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/react-metcon-turbo-2.jpg"]),
    colorways: JSON.stringify(["Black/White", "White/Volt", "Gym Red", "Blue Void"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14]),
    techFeatures: JSON.stringify(["React foam", "Flat stable heel", "Rubber outsole", "Breathable upper", "Strap overlay"]),
    surface: "multi" as const,
    sport: "multi" as const,
    ratingTen: 46,
    reviewCount: 3210,
    featured: "no" as const,
    sortOrder: 21,
  },
  {
    slug: "under-armour-tribase-reign-5",
    name: "Under Armour TriBase Reign 5",
    brand: "Under Armour",
    category: "training" as const,
    tagline: "Ground yourself. Dominate.",
    description: "The TriBase Reign 5 is UA's premier training shoe. The TriBase outsole maximizes ground contact for stability during heavy lifts, while the flexible forefoot allows natural movement during agility drills.",
    priceCents: 11000,
    originalPriceCents: 13000,
    imageUrl: "https://underarmour.scene7.com/is/image/Underarmour/tribase-reign-5.jpg",
    imageUrls: JSON.stringify(["https://underarmour.scene7.com/is/image/Underarmour/tribase-reign-5.jpg"]),
    colorways: JSON.stringify(["Black/White", "Halo Gray", "Team Royal"]),
    availableSizes: JSON.stringify([7,7.5,8,8.5,9,9.5,10,10.5,11,11.5,12,13,14]),
    techFeatures: JSON.stringify(["TriBase outsole", "Charged Cushioning", "Flexible forefoot", "Mesh upper", "Heel clip"]),
    surface: "multi" as const,
    sport: "multi" as const,
    ratingTen: 44,
    reviewCount: 1432,
    featured: "no" as const,
    sortOrder: 22,
  },
];

// ─── Seed helper ──────────────────────────────────────────────────────────────
let seeded = false;
async function seedIfEmpty() {
  if (seeded) return;
  const db = await getDb();
  if (!db) return;
  const existing = await db.select({ id: shoeProducts.id }).from(shoeProducts).limit(1);
  if (existing.length > 0) { seeded = true; return; }
  for (const p of SEED_PRODUCTS) {
    await db.insert(shoeProducts).values(p).onDuplicateKeyUpdate({ set: { name: p.name } });
  }
  seeded = true;
}

// ─── Router ──────────────────────────────────────────────────────────────────
export const shoeStoreRouter = router({
  /** List/search/filter products */
  listProducts: publicProcedure
    .input(z.object({
      category: z.enum(["all", "football_cleats", "basketball", "jordan", "nike_battle", "soccer_cleats", "training"]).default("all"),
      brand: z.string().optional(),
      sport: z.enum(["all", "football", "basketball", "soccer", "multi"]).default("all"),
      surface: z.enum(["all", "grass", "turf", "indoor", "multi"]).default("all"),
      search: z.string().max(128).optional(),
      minPriceCents: z.number().int().min(0).optional(),
      maxPriceCents: z.number().int().min(0).optional(),
      sort: z.enum(["featured", "price_asc", "price_desc", "newest", "rating"]).default("featured"),
      limit: z.number().int().min(1).max(100).default(40),
      offset: z.number().int().min(0).default(0),
    }))
    .query(async ({ input }) => {
      await seedIfEmpty();
      const db = await getDb();
      if (!db) return { products: [], total: 0 };

      let query = db.select().from(shoeProducts).$dynamic();

      const conditions = [eq(shoeProducts.active, "yes")];
      if (input.category !== "all") conditions.push(eq(shoeProducts.category, input.category));
      if (input.brand) conditions.push(eq(shoeProducts.brand, input.brand));
      if (input.sport !== "all") conditions.push(eq(shoeProducts.sport, input.sport));
      if (input.surface !== "all") conditions.push(eq(shoeProducts.surface, input.surface));
      if (input.search) {
        const term = `%${input.search}%`;
        conditions.push(or(like(shoeProducts.name, term), like(shoeProducts.brand, term), like(shoeProducts.tagline, term))!);
      }
      if (input.minPriceCents !== undefined) conditions.push(sql`${shoeProducts.priceCents} >= ${input.minPriceCents}`);
      if (input.maxPriceCents !== undefined) conditions.push(sql`${shoeProducts.priceCents} <= ${input.maxPriceCents}`);

      query = query.where(and(...conditions));

      switch (input.sort) {
        case "price_asc": query = query.orderBy(asc(shoeProducts.priceCents)); break;
        case "price_desc": query = query.orderBy(desc(shoeProducts.priceCents)); break;
        case "newest": query = query.orderBy(desc(shoeProducts.createdAt)); break;
        case "rating": query = query.orderBy(desc(shoeProducts.ratingTen)); break;
        default: query = query.orderBy(asc(shoeProducts.sortOrder), desc(shoeProducts.ratingTen));
      }

      const products = await query.limit(input.limit).offset(input.offset);
      return { products, total: products.length };
    }),

  /** Get single product by ID */
  getProduct: publicProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .query(async ({ input }) => {
      await seedIfEmpty();
      const db = await getDb();
      if (!db) return null;
      const [product] = await db.select().from(shoeProducts).where(eq(shoeProducts.id, input.id)).limit(1);
      return product ?? null;
    }),

  /** Get featured products for hero section */
  getFeatured: publicProcedure
    .query(async () => {
      await seedIfEmpty();
      const db = await getDb();
      if (!db) return [];
      return db.select().from(shoeProducts)
        .where(and(eq(shoeProducts.featured, "yes"), eq(shoeProducts.active, "yes")))
        .orderBy(asc(shoeProducts.sortOrder))
        .limit(6);
    }),

  /** Get all available brands */
  getBrands: publicProcedure
    .query(async () => {
      await seedIfEmpty();
      const db = await getDb();
      if (!db) return [];
      const rows = await db.selectDistinct({ brand: shoeProducts.brand }).from(shoeProducts).where(eq(shoeProducts.active, "yes"));
      return rows.map(r => r.brand).sort();
    }),

  // ── CART ──────────────────────────────────────────────────────────────────
  /** Get current user's cart */
  getCart: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      const items = await db.select().from(shoeCartItems)
        .where(eq(shoeCartItems.userOpenId, ctx.user.openId))
        .orderBy(desc(shoeCartItems.createdAt));

      if (items.length === 0) return [];

      const productIds = Array.from(new Set(items.map(i => i.productId)));
      const products = await db.select().from(shoeProducts).where(inArray(shoeProducts.id, productIds));
      const productMap = new Map(products.map(p => [p.id, p]));

      return items.map(item => ({
        ...item,
        product: productMap.get(item.productId) ?? null,
      }));
    }),

  /** Add item to cart */
  addToCart: protectedProcedure
    .input(z.object({
      productId: z.number().int().positive(),
      size: z.string().min(1).max(8),
      colorway: z.string().max(64).optional(),
      quantity: z.number().int().min(1).max(10).default(1),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      // Check if same product+size+colorway already in cart
      const [existing] = await db.select().from(shoeCartItems)
        .where(and(
          eq(shoeCartItems.userOpenId, ctx.user.openId),
          eq(shoeCartItems.productId, input.productId),
          eq(shoeCartItems.size, input.size),
        ))
        .limit(1);

      if (existing) {
        await db.update(shoeCartItems)
          .set({ quantity: existing.quantity + input.quantity })
          .where(eq(shoeCartItems.id, existing.id));
        return { action: "updated" as const };
      }

      await db.insert(shoeCartItems).values({
        userOpenId: ctx.user.openId,
        productId: input.productId,
        size: input.size,
        colorway: input.colorway,
        quantity: input.quantity,
      });
      return { action: "added" as const };
    }),

  /** Update cart item quantity */
  updateCartItem: protectedProcedure
    .input(z.object({
      cartItemId: z.number().int().positive(),
      quantity: z.number().int().min(0).max(10),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      if (input.quantity === 0) {
        await db.delete(shoeCartItems)
          .where(and(eq(shoeCartItems.id, input.cartItemId), eq(shoeCartItems.userOpenId, ctx.user.openId)));
        return { action: "removed" as const };
      }

      await db.update(shoeCartItems)
        .set({ quantity: input.quantity })
        .where(and(eq(shoeCartItems.id, input.cartItemId), eq(shoeCartItems.userOpenId, ctx.user.openId)));
      return { action: "updated" as const };
    }),

  /** Remove single item from cart */
  removeFromCart: protectedProcedure
    .input(z.object({ cartItemId: z.number().int().positive() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.delete(shoeCartItems)
        .where(and(eq(shoeCartItems.id, input.cartItemId), eq(shoeCartItems.userOpenId, ctx.user.openId)));
      return { success: true };
    }),

  /** Clear all cart items */
  clearCart: protectedProcedure
    .mutation(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.delete(shoeCartItems).where(eq(shoeCartItems.userOpenId, ctx.user.openId));
      return { success: true };
    }),

  // ── CHECKOUT ──────────────────────────────────────────────────────────────
  /** Create Stripe checkout session from cart */
  checkout: protectedProcedure
    .input(z.object({ origin: z.string().url() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      // Fetch cart with products
      const cartItems = await db.select().from(shoeCartItems)
        .where(eq(shoeCartItems.userOpenId, ctx.user.openId));

      if (cartItems.length === 0) throw new Error("Cart is empty");

      const productIds = Array.from(new Set(cartItems.map(i => i.productId)));
      const products = await db.select().from(shoeProducts).where(inArray(shoeProducts.id, productIds));
      const productMap = new Map(products.map(p => [p.id, p]));

      const lineItems = cartItems.map(item => {
        const product = productMap.get(item.productId);
        if (!product) throw new Error(`Product ${item.productId} not found`);
        return {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${product.name} — Size ${item.size}${item.colorway ? ` (${item.colorway})` : ""}`,
              images: product.imageUrl ? [product.imageUrl] : [],
              metadata: { productId: String(product.id), size: item.size },
            },
            unit_amount: product.priceCents,
          },
          quantity: item.quantity,
        };
      });

      const totalCents = cartItems.reduce((sum, item) => {
        const product = productMap.get(item.productId);
        return sum + (product?.priceCents ?? 0) * item.quantity;
      }, 0);

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: lineItems,
        mode: "payment",
        customer_email: ctx.user.email ?? undefined,
        allow_promotion_codes: true,
        client_reference_id: String(ctx.user.id),
        metadata: {
          user_id: String(ctx.user.id),
          user_open_id: ctx.user.openId,
          customer_email: ctx.user.email ?? "",
          customer_name: ctx.user.name ?? "",
          store: "shoe_store",
        },
        success_url: `${input.origin}/shoe-store?order=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${input.origin}/shoe-store?order=cancelled`,
      });

      // Create pending order record
      const [inserted] = await db.insert(shoeOrders).values({
        userOpenId: ctx.user.openId,
        stripeSessionId: session.id,
        status: "pending",
        totalCents,
      });

      const orderId = (inserted as { insertId?: number })?.insertId ?? 0;

      // Insert order items
      for (const item of cartItems) {
        const product = productMap.get(item.productId);
        if (!product) continue;
        await db.insert(shoeOrderItems).values({
          orderId,
          productId: item.productId,
          productName: product.name,
          brand: product.brand,
          imageUrl: product.imageUrl,
          size: item.size,
          colorway: item.colorway,
          quantity: item.quantity,
          unitPriceCents: product.priceCents,
        });
      }

      return { checkoutUrl: session.url, orderId };
    }),

  // ── ORDERS ────────────────────────────────────────────────────────────────
  /** Get order history */
  getOrders: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(50).default(20) }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];
      return db.select().from(shoeOrders)
        .where(eq(shoeOrders.userOpenId, ctx.user.openId))
        .orderBy(desc(shoeOrders.createdAt))
        .limit(input.limit);
    }),

  /** Get single order with line items */
  getOrder: protectedProcedure
    .input(z.object({ orderId: z.number().int().positive() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return null;
      const [order] = await db.select().from(shoeOrders)
        .where(and(eq(shoeOrders.id, input.orderId), eq(shoeOrders.userOpenId, ctx.user.openId)))
        .limit(1);
      if (!order) return null;
      const items = await db.select().from(shoeOrderItems).where(eq(shoeOrderItems.orderId, order.id));
      return { ...order, items };
    }),
});
