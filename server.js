import express from "express";
import cors from "cors";
import userRoutes from "./routes/userRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import panierRoutes from "./routes/panierRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";


const app = express();

app.use(cors());
app.use(express.json());

app.use("/users", userRoutes);
app.use("/products", productRoutes);
app.use("/panier", panierRoutes);
app.use("/orders", orderRoutes);


app.listen(5000, () => {
console.log(" API boutique en écoute sur http://localhost:5000");
});
