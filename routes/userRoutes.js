import express from "express";
import { 
  getAllUsers,
  getUser,
  createUser,
  loginUser,
  updateUser,
  deleteUser
} from "../controllers/userController.js";
import { verifyToken, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();


router.post("/login", loginUser);
router.post("/register", createUser);


router.get("/", verifyToken, isAdmin, getAllUsers); 
router.get("/:id", verifyToken, getUser);
router.put("/:id", verifyToken, updateUser);
router.delete("/:id", verifyToken, isAdmin, deleteUser);

export default router;
