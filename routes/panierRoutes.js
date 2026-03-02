import express from "express";
import { 
  addToPanier,
  getPanier,
  updatePanierItem,
  removePanierItem
} from "../controllers/panierController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", verifyToken, getPanier);
router.post("/", verifyToken, addToPanier);
router.put("/:itemId", verifyToken, updatePanierItem);
router.delete("/:itemId", verifyToken, removePanierItem);

export default router;
