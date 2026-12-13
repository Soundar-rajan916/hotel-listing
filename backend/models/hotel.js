const pool = require("../config/db");

const createHotel = async (hotel) => {
    const { image, title, description, latitude, longitude, price } = hotel;

    const result = await pool.query(
        `INSERT INTO hotels
        (image, title, description, latitude, longitude, price)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [image, title, description, latitude, longitude, price]
    );

    return result.rows[0];
};

const getAllHotels = async () => {
    const result = await pool.query(
        "SELECT * FROM hotels ORDER BY id DESC"
    );

    return result.rows;
};

const getHotelById = async (id) => {
    const result = await pool.query(
        "SELECT * FROM hotels WHERE id = $1",
        [id]
    );

    return result.rows[0];
};

const updateHotel = async (id, hotel) => {
    const { image, title, description, latitude, longitude, price } = hotel;

    const result = await pool.query(
        `UPDATE hotels
         SET image = $1,
             title = $2,
             description = $3,
             latitude = $4,
             longitude = $5,
             price = $6
         WHERE id = $7
         RETURNING *`,
        [image, title, description, latitude, longitude, price, id]
    );

    return result.rows[0];
};

const deleteHotel = async (id) => {
    const result = await pool.query(
        "DELETE FROM hotels WHERE id = $1 RETURNING *",
        [id]
    );

    return result.rows[0];
};

module.exports = {
    createHotel,
    getAllHotels,
    getHotelById,
    updateHotel,
    deleteHotel
};
