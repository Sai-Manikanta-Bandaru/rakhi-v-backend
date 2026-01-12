require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.use("/employees", require("./routes/employee.routes"));
app.use("/attendance", require("./routes/attendance.routes"));

app.listen(9000, () => {
  console.log("Server running on port 9000");
});
