import { Router } from "express";
import chatController from "../controllers/chatController.js";

const router = Router();

const { askText, askImage, getAllDialogs } = chatController;

router.post("/text", askText);
router.post("/image", askImage);
router.get("/all", getAllDialogs);

export default router;
