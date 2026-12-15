const fs = require("fs");
const path = require("path");
require("dotenv").config();

const pool = require("./config/db");
const initDb = require("./config/initDb");

const CITIES = [
  { name: "Chennai", lat: 13.0827, lng: 80.2707 },
  { name: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  { name: "Mumbai", lat: 19.076, lng: 72.8777 },
  { name: "New Delhi", lat: 28.6139, lng: 77.209 },
  { name: "Goa", lat: 15.2993, lng: 74.124 },
  { name: "Jaipur", lat: 26.9124, lng: 75.7873 },
  { name: "Udaipur", lat: 24.5854, lng: 73.7125 },
  { name: "Kochi", lat: 9.9312, lng: 76.2673 },
  { name: "Hyderabad", lat: 17.385, lng: 78.4867 },
  { name: "Kolkata", lat: 22.5726, lng: 88.3639 },
  { name: "Pune", lat: 18.5204, lng: 73.8567 },
  { name: "Munnar", lat: 10.0889, lng: 77.0595 },
  { name: "Ooty", lat: 11.4102, lng: 76.695 },
  { name: "Shimla", lat: 31.1048, lng: 77.1734 },
  { name: "Manali", lat: 32.2432, lng: 77.1892 },
  { name: "Rishikesh", lat: 30.0869, lng: 78.2676 },
  { name: "Varanasi", lat: 25.3176, lng: 82.9739 },
  { name: "Agra", lat: 27.1767, lng: 78.0081 },
  { name: "Mysuru", lat: 12.2958, lng: 76.6394 },
  { name: "Pondicherry", lat: 11.9416, lng: 79.8083 },
  { name: "Darjeeling", lat: 27.041, lng: 88.2663 },
  { name: "Coorg", lat: 12.3375, lng: 75.8069 },
  { name: "Andaman", lat: 11.6234, lng: 92.7265 },
  { name: "Alleppey", lat: 9.4981, lng: 76.3388 },
  { name: "Jodhpur", lat: 26.2389, lng: 73.0243 },
];

const HOTEL_PREFIXES = [
  "Grand",
  "Royal",
  "Taj",
  "Serene",
  "Azure",
  "Emerald",
  "Heritage",
  "Crown",
  "Golden",
  "Horizon",
  "Palm",
  "Silver",
  "Velvet",
  "Imperial",
  "Oasis",
  "Summit",
  "Lakeside",
  "Oceanic",
  "Regency",
  "Majestic",
  "Lotus",
  "Saffron",
  "Coral",
  "Marigold",
  "Cascade",
];

const HOTEL_SUFFIXES = [
  "Residency",
  "Palace Hotel",
  "Beach Resort",
  "Suites & Spa",
  "Boutique Stay",
  "Garden Inn",
  "Retreat",
  "Plaza",
  "Manor",
  "Villa",
];

const DESCRIPTIONS = [
  "Spacious rooms with complimentary breakfast, high-speed Wi-Fi, rooftop pool, and 24-hour concierge service.",
  "Modern luxury stay featuring panoramic city views, an on-site fine dining restaurant, fitness center, and airport shuttle.",
  "Peaceful retreat surrounded by lush gardens, offering a full-service spa, outdoor lounging decks, and curated local tours.",
  "Boutique property with contemporary interiors, plush bedding, artisan cafe, and easy access to major landmarks.",
  "Family-friendly resort with large suites, kids' play zone, multi-cuisine dining, and complimentary private parking.",
];

const getUploadImages = () => {
  const uploadsDir = path.join(__dirname, "uploads");
  if (!fs.existsSync(uploadsDir)) {
    return [];
  }

  return fs
    .readdirSync(uploadsDir)
    .filter((file) => /\.(png|jpe?g|webp)$/i.test(file))
    .map((file) => `/uploads/${file}`);
};

const buildHotels = (count = 50) => {
  const uploadImages = getUploadImages();
  const hotels = [];

  for (let i = 0; i < count; i += 1) {
    const city = CITIES[i % CITIES.length];
    const prefix = HOTEL_PREFIXES[i % HOTEL_PREFIXES.length];
    const suffix = HOTEL_SUFFIXES[Math.floor(i / 5) % HOTEL_SUFFIXES.length];
    const description = DESCRIPTIONS[i % DESCRIPTIONS.length];

    // Slight coordinate offset so hotels in the same city don't overlap on maps
    const latOffset = ((i % 7) - 3) * 0.008;
    const lngOffset = (((i * 3) % 7) - 3) * 0.008;

    const latitude = Number((city.lat + latOffset).toFixed(6));
    const longitude = Number((city.lng + lngOffset).toFixed(6));
    const price = 1800 + ((i * 450) % 16200);
    const image =
      uploadImages.length > 0
        ? uploadImages[i % uploadImages.length]
        : null;

    hotels.push({
      image,
      title: `${prefix} ${city.name} ${suffix}`,
      description: `${description} Located in ${city.name}.`,
      latitude,
      longitude,
      price,
    });
  }

  return hotels;
};

const seedHotels = async () => {
  const shouldReset = process.argv.includes("--reset");
  const hotels = buildHotels(50);

  await initDb();

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    if (shouldReset) {
      await client.query("TRUNCATE TABLE hotels RESTART IDENTITY");
      console.log("Cleared existing hotels table.");
    }

    const insertQuery = `
      INSERT INTO hotels (image, title, description, latitude, longitude, price)
      VALUES ($1, $2, $3, $4, $5, $6)
    `;

    for (const hotel of hotels) {
      await client.query(insertQuery, [
        hotel.image,
        hotel.title,
        hotel.description,
        hotel.latitude,
        hotel.longitude,
        hotel.price,
      ]);
    }

    await client.query("COMMIT");
    console.log(`Successfully seeded ${hotels.length} hotels.`);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Failed to seed hotels:", error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
};

seedHotels();
