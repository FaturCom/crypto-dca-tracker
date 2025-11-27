import express from "express";
import { createDCAEntry, getDCAEntries, deleteDCAEntry, updateDCAEntry } from "../controllers/dca.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post('/', authMiddleware, createDCAEntry);
router.get('/', authMiddleware, getDCAEntries);
router.delete('/:id', authMiddleware, deleteDCAEntry);
router.put('/:id', authMiddleware, updateDCAEntry);

export default router;