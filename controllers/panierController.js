import pool from "../config/db.js";
import nodemailer from "nodemailer";

export const addToPanier = async (req, res) => {
  try {
    const userId = req.user.id;
    const { product_id, quantity } = req.body;
    if (!product_id || !quantity)
      return res.status(400).json({ message: "Product et quantity requis" });

    const existingItem = await pool.query(
      "SELECT * FROM panier WHERE user_id=$1 AND product_id=$2",
      [userId, product_id]
    );

    let result;
    if (existingItem.rows.length > 0) {
      result = await pool.query(
        "UPDATE panier SET quantity = quantity + $1, added_at=NOW() WHERE user_id=$2 AND product_id=$3 RETURNING *",
        [quantity, userId, product_id]
      );
    } else {
      result = await pool.query(
        "INSERT INTO panier (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *",
        [userId, product_id, quantity]
      );
    }

    const user = await pool.query("SELECT email FROM users WHERE id=$1", [userId]);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "eya.azzouzi1920@gmail.com",    
        pass: "vymp ltiq bvbv cxrd"              
      }
    });

    await transporter.sendMail({
      from: "eya.azzouzi1920@gmail.com",
      to: user.rows[0].email,
      subject: "Produit ajouté à votre panier",
      text: `Vous avez ajouté ${quantity} unité(s) du produit ID ${product_id} à votre panier.`
    });

    res.json({ message: "Produit ajouté et email envoyé", item: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const getPanier = async (req, res) => {
    const userId = req.user.id;
    const panier = await pool.query(
      "SELECT id AS item_id, product_id, quantity, added_at FROM panier WHERE user_id=$1",
      [userId]
    );
    res.json(panier.rows);
};

export const updatePanierItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    const result = await pool.query(
      "UPDATE panier SET quantity=$1, added_at=NOW() WHERE id=$2 RETURNING *",
      [quantity, itemId]
    );

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const removePanierItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    await pool.query("DELETE FROM panier WHERE id=$1", [itemId]);
    res.json({ message: "Produit supprimé du panier" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};