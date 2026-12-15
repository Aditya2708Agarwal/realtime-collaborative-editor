import { Router } from 'express';
import { processAiRequest } from '../services/aiService.js';
import { logger } from '../utils/logger.js';

const router = Router();

router.post('/', async (req, res) => {
  const userId = req.headers['x-user-id'] as string;
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });

  const { action, text, tone, language } = req.body;

  if (!action || !text) {
    return res.status(400).json({ error: 'action and text are required' });
  }

  const validActions = ['summarize', 'improve', 'continue', 'fix-grammar', 'change-tone', 'translate'];
  if (!validActions.includes(action)) {
    return res.status(400).json({ error: `Invalid action. Must be one of: ${validActions.join(', ')}` });
  }

  try {
    const result = await processAiRequest({ action, text, tone, language });
    logger.info(`AI ${action} completed for user ${userId}`);
    res.json({ result });
  } catch (err: any) {
    logger.error(`AI request failed: ${err.message}`);
    res.status(500).json({ error: err.message || 'AI processing failed' });
  }
});

export default router;
