
const express = require("express");
const app = express();

const route = require("./routes/route");
const initDB = require("./config/initDb");

require("dotenv").config();
app.use(express.json());

app.use("/uploads", express.static("uploads"));

const path = require("path");

app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

app.use("/api/hotels", route);

const startServer = async () => {
    try {
        await initDB();

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Unable to start server:", error);
        process.exit(1);
    }
};

startServer();
