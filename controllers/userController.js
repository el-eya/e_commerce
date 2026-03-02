import pool from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import transporter from "../config/email.js";

export const getAllUsers = async (req, res) => {
    const result = await pool.query("SELECT * FROM users ORDER BY id");
    res.json(result.rows);
};


export const getUser = async (req, res) => {
const result = await pool.query("SELECT * FROM users WHERE id=$1",[req.params.id]);
if (result.rows.length === 0)
return res.status(404).json({ message: "users introuvable" });
res.json(result.rows[0]);
};


export const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email et mot de passe requis" });

    const existing = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
    if (existing.rows.length) return res.status(400).json({ message: "Email déjà utilisé" });

    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4) RETURNING id, name, email, role",
      [name, email, hashed, role || "customer"]
    );

  
    await transporter.sendMail({
       from: "eya.azzouzi1920@gmail.com",
      to: email,
      subject: "Bienvenue dans notre boutique",
      text: `Bonjour ${name}, votre compte a été créé avec succès.`
    });

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email et mot de passe requis" });

    const result = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
    if (!result.rows.length) return res.status(400).json({ message: "Email ou mot de passe incorrect" });

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(400).json({ message: "Email ou mot de passe incorrect" });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || "SECRET_KEY", { expiresIn: "1h" });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const updateUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const { id } = req.params;

    const userCheck = await pool.query("SELECT * FROM users WHERE id=$1", [id]);
    if (!userCheck.rows.length) return res.status(404).json({ message: "Utilisateur introuvable" });

    const user = userCheck.rows[0];
    const hashed = password ? await bcrypt.hash(password, 10) : user.password_hash;

    const updated = await pool.query(
      "UPDATE users SET name=$1, email=$2, password_hash=$3 WHERE id=$4 RETURNING id, name, email, role",
      [name || user.name, email || user.email, hashed, id]
    );

    res.json(updated.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const deleteUser = async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM users WHERE id=$1 RETURNING id, name, email, role", [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ message: "Utilisateur introuvable" });
    res.json({ message: "Utilisateur supprimé", user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
