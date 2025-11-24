require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const chatRouter = require("./routes/chat");

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/bscl-chat";

mongoose.set("strictQuery", false);
mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✓ MongoDB connected"))
  .catch((err) => console.error("✗ MongoDB connection error:", err));

app.use("/api/chat", chatRouter);

app.get("/", (req, res) => res.send("BSCL Chatbot server is running"));

const port = process.env.PORT || 4000;
app.listen(port, () =>
  console.log(`✓ Server running on http://localhost:${port}`)
);
