const fs = require("fs");
const path = require("path");
const express = require("express");
const router = express.Router();

const Hotel = require("../models/Hotel");
const upload = require("../middleware/upload");


const deleteUploadedImage = (req) => {
    if (req.file) {
        const imagePath = path.join(
            __dirname,
            "..",
            req.file.path
        );

        fs.unlink(imagePath, (error) => {
            if (error) {
                console.error("Image cleanup failed:", error);
            } else {
                console.log("Unused image deleted successfully");
            }
        });
    }
};


router.post("/", upload.single("image"), async (req, res) => {
    try {
        const {title,description,latitude,longitude,price} = req.body;

        if (!title?.trim() || !description?.trim() ||latitude === undefined ||longitude === undefined || price === undefined) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }
        const lat = Number(latitude);
        const lng = Number(longitude);
        const hotelPrice = Number(price);

        if (!Number.isFinite(lat) ||lat < -90 || lat > 90) {
            return res.status(400).json({
                success: false,
                message: "Latitude must be between -90 and 90"
            });
        }
        if ( !Number.isFinite(lng) || lng < -180 ||lng > 180
        ) {
            return res.status(400).json({
                success: false,
                message: "Longitude must be between -180 and 180"
            });
        }

        if (!Number.isFinite(hotelPrice) || hotelPrice <= 0) {
            return res.status(400).json({
                success: false,
                message: "Price must be greater than zero"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Hotel image is required"
            });
        }

        const hotelData = {
            image: `/uploads/${req.file.filename}`,
            title: title.trim(),
            description: description.trim(),
            latitude: lat,
            longitude: lng,
            price: hotelPrice
        };

        const hotel = await Hotel.createHotel(hotelData);

        return res.status(201).json({
            success: true,
            message: "Hotel created successfully",
            data: hotel
        });

    } catch (error) {
        deleteUploadedImage(req);
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Failed to create hotel"
        });
    }
});




router.get("/", async (req, res) => {
    try {
        let {
            search,
            minPrice,
            maxPrice,
            page = 1,
            limit = 10
        } = req.query;

        page = Number(page);
        limit = Number(limit);

        if (
            !Number.isInteger(page) || page < 1 ||
            !Number.isInteger(limit) || limit < 1 || limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid page or limit"
            });
        }

        if (minPrice !== undefined) {
            minPrice = Number(minPrice);

            if (!Number.isFinite(minPrice) || minPrice < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid minimum price"
                });
            }
        }

        if (maxPrice !== undefined) {
            maxPrice = Number(maxPrice);

            if (!Number.isFinite(maxPrice) || maxPrice < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid maximum price"
                });
            }
        }

        if (
            minPrice !== undefined &&
            maxPrice !== undefined &&
            minPrice > maxPrice
        ) {
            return res.status(400).json({
                success: false,
                message: "Minimum price cannot exceed maximum price"
            });
        }

        const result = await Hotel.getAllHotels({
            search,
            minPrice,
            maxPrice,
            page,
            limit
        });

        res.status(200).json({
            success: true,
            ...result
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


router.put("/:id", upload.single("image"), async (req, res) => {
    try {
        const { id } = req.params;

        const existingHotel = await Hotel.getHotelById(id);

        if (!existingHotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel not found"
            });
        }
        const hotelData = {
            ...req.body,
            image: req.file
                ? `/uploads/${req.file.filename}`
                : existingHotel.image
        };
        const updatedHotel = await Hotel.updateHotel(id, hotelData);
        res.status(200).json({
            success: true,
            message: "Hotel updated successfully",
            data: updatedHotel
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
        deleteUploadedImage(req);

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
