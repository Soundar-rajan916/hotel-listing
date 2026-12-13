
const express = require("express");
const router = express.Router();

const Hotel = require("../models/hotel");
router.post("/", async (req, res) => {
    try {
        const hotel = await Hotel.createHotel(req.body);
        res.status(201).json({
            success: true,
            message: "Hotel created successfully",
            data: hotel
        });
    } 
    catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to create hotel"
        });
    }
});

router.get("/", async (req, res) => {
    try {
        const hotels = await Hotel.getAllHotels();
        res.status(200).json({
            success: true,
            data: hotels
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch hotels"
        });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const hotel = await Hotel.getHotelById(id);

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel not found"
            });
        }

        res.status(200).json({
            success: true,
            data: hotel
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch hotel"
        });
    }
});

router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const hotel = await Hotel.updateHotel(id, req.body);

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Hotel updated successfully",
            data: hotel
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to update hotel"
        });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const hotel = await Hotel.deleteHotel(id);

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Hotel deleted successfully",
            data: hotel
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to delete hotel"
        });
    }
});

module.exports = router;
