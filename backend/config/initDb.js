const pool = require("./db");

const initDb = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS hotels (
                id SERIAL PRIMARY KEY,
                image VARCHAR(255),
                title VARCHAR(255) NOT NULL,
                description TEXT,
                latitude DECIMAL(10, 7),
                longitude DECIMAL(10, 7),
                price NUMERIC(10, 2),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log("Hotels table is ready!");
    } catch (error) {
        console.error("Database initialization failed:", error);
        throw error;
    }
};

module.exports = initDb;