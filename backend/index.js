const express = require("express");
const app = express();
const  route = require("./routes/route");

app.use("/api/hotels", route);




app.listen(process.env.PORT || 3000, () => {
    console.log(`Server is running on port ${process.env.PORT || 3000}`);
})