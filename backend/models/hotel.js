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


const getAllHotels = async (filters = {}) => {
    const {
        search,
        minPrice,
        maxPrice,
        page = 1,
        limit = 10
    } = filters;

    const conditions = [];
    const values = [];

    if (search) {
        values.push(`%${search}%`);
        conditions.push(`title ILIKE $${values.length}`);
    }

    if (minPrice !== undefined) {
        values.push(minPrice);
        conditions.push(`price >= $${values.length}`);
    }

    if (maxPrice !== undefined) {
        values.push(maxPrice);
        conditions.push(`price <= $${values.length}`);
    }

    const whereClause = conditions.length
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const offset = (page - 1) * limit;

    const countResult = await pool.query(
        `SELECT COUNT(*) FROM hotels ${whereClause}`,
        values
    );

    const paginationValues = [...values, limit, offset];


    const result = await pool.query(
        `SELECT * FROM hotels
         ${whereClause}
         ORDER BY id DESC
         LIMIT $${values.length + 1}
         OFFSET $${values.length + 2}`,
        paginationValues
    );

    return {
        hotels: result.rows,
        total: Number(countResult.rows[0].count),
        page,
        limit,
        totalPages: Math.ceil(
            Number(countResult.rows[0].count) / limit
        )
    };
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
