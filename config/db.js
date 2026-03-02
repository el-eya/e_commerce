import pkg from "pg";
const { Pool } = pkg;
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "ecommerce",
    password: "postgres",
    port: 5432,
});

pool.on("connect", () => {
    console.log("Connecté à PostgreSQL !");
});

export default pool;

