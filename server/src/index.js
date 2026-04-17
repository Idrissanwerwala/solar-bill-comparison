import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { getElectricityPrice } from "./services/priceService.js";
import { calculateAll } from "./services/calcService.js";
import { AstroDetails } from "./services/Planet.js"

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "API is running" });
});


app.get("/api/electricity/price", async (req, res) => {
  try {
    const priceInfo = await getElectricityPrice();
    res.json(priceInfo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to get electricity price" });
  }
});

app.post("/api/calculate", async (req, res) => {
  try {
    const { unitsPerMonth, panelKW } = req.body;

    if (!unitsPerMonth || unitsPerMonth <= 0) {
      return res
        .status(400)
        .json({ message: "unitsPerMonth must be a positive number" });
    }

    if (!panelKW || panelKW <= 0) {
      return res
        .status(400)
        .json({ message: "panelKW must be a positive number" });
    }

    const priceInfo = await getElectricityPrice();
    const result = calculateAll(unitsPerMonth, panelKW, priceInfo);

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Calculation failed" });
  }
});

app.post("/api/planet", async (req, res) => {
  try {
    const result = await AstroDetails(req.body);

    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Astro error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
