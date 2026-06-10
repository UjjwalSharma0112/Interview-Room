import { Request, Response } from "express";
import { AuthRequest } from "../types";

import { interviewService as machine } from "../services";
export const start = async (req: Request, res: Response): Promise<void> => {
  try {
    const { topic, difficulty, interviewContext } = req.body;

    const result = await machine.start(topic, interviewContext, difficulty);

    res.json(result);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Unknown error",
    });
  }
};
export const answer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { sessionId, answer } = req.body;

    const result = await machine.answer(sessionId, answer);

    res.json(result);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Unknown error",
    });
  }
};
export const feedback = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const sessionId = req.query.sessionId as string;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const result = await machine.getFeedback(userId, sessionId);

    res.json(result);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Unknown error",
    });
  }
};
