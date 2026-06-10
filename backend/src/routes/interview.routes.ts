import { Router } from "express";
import { start, answer, feedback } from "../controllers/interview.controller";
const router = Router();

router.post("/start", start);
router.post("/answer", answer);
router.get("/feedback", feedback);
export default router;
