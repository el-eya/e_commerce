import pool from "../config/db.js";
import nodemailer from "nodemailer";

// Créer une commande
export const createOrder = async (req, res) => {
  try {
    const userId = req.user.id;

    const cartItems = await pool.query(
      `SELECT product_id, quantity, p.price
       FROM panier
       JOIN products p ON p.id=panier.product_id
       WHERE panier.user_id=$1`,
      [userId]
    );

    if (!cartItems.rows.length) return res.status(400).json({ message: "Panier vide" });

    const total = cartItems.rows.reduce((acc, item) => acc + item.price * item.quantity, 0);

    const order = await pool.query(
      "INSERT INTO orders (user_id, total, status) VALUES ($1,$2,$3) RETURNING id,user_id,total,status,created_at",
      [userId, total, "en cours"]
    );

    const orderId = order.rows[0].id;

    for (const item of cartItems.rows) {
      await pool.query(
        "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1,$2,$3,$4)",
        [orderId, item.product_id, item.quantity, item.price]
      );
    }

    await pool.query("DELETE FROM panier WHERE user_id=$1", [userId]);

    // Envoyer email de confirmation
    const user = await pool.query("SELECT email FROM users WHERE id=$1", [userId]);
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {  user: "eya.azzouzi1920@gmail.com",
        pass: "vymp ltiq bvbv cxrd" }
    });

    await transporter.sendMail({
from: "ton.email@gmail.com",
      to: email,
      subject: "Commande confirmée",
      text: `Votre commande #${orderId} a été créée avec succès. Total: ${total} TND`
    });

    res.status(201).json({ message: "Commande créée et email envoyé", order: order.rows[0] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Voir toutes les commandes de l'utilisateur
export const getOrders = async (req, res) => {
    const userId = req.user.id;
    const orders = await pool.query("SELECT * FROM orders WHERE user_id=$1 ORDER BY created_at DESC", [userId]);
    res.json(orders.rows);

};

// Voir une commande avec ses items
export const getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await pool.query("SELECT * FROM orders WHERE id=$1 AND user_id=$2", [id, req.user.id]);
    if (!order.rows.length) return res.status(404).json({ message: "Commande introuvable" });

    const items = await pool.query(
      `SELECT oi.product_id, p.name, oi.quantity, oi.price
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id=$1`,
      [id]
    );

    res.json({ ...order.rows[0], items: items.rows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
