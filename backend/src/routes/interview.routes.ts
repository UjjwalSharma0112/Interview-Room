import { Router } from "express";
import { start, answer, feedback, getSession, speech } from "../controllers/interview.controller";
const router = Router();

router.post("/start", start);
router.post("/answer", answer);
router.get("/feedback", feedback);
router.get("/session", getSession);
router.post("/speech", speech);
export default router;
