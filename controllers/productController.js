import pool from "../config/db.js";

export const getAllProducts = async (req, res) => {
    const result = await pool.query("SELECT * FROM products ORDER BY id");
    res.json(result.rows);
 
};
export const getProduct = async (req, res) => {
const result = await pool.query("SELECT * FROM product WHERE id=$1",[req.params.id]);
if (result.rows.length === 0)
return res.status(404).json({ message: "product introuvable" });
res.json(result.rows[0]);
};

export const createProduct = async (req, res) => {
  try {
    const { name, slug, description, price, stock, popularity, category_id } = req.body;

    const result = await pool.query(
      `INSERT INTO products (name, slug, description, price, stock, popularity, category_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [name, slug, description, price, stock, popularity, category_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { name, slug, description, price, stock, popularity, category_id } = req.body;

    const result = await pool.query(
      `UPDATE products SET name=$1, slug=$2, description=$3, price=$4, stock=$5, popularity=$6, category_id=$7
       WHERE id=$8 RETURNING *`,
      [name, slug, description, price, stock, popularity, category_id, req.params.id]
    );

    if (!result.rows.length) return res.status(404).json({ message: "Produit introuvable" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM products WHERE id=$1 RETURNING *", [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ message: "Produit introuvable" });
    res.json({ message: "Produit supprimé", product: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
