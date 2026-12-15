import { Router } from 'express';
import usersRouter from './users.js';
import documentsRouter from './documents.js';
import revisionsRouter from './revisions.js';
import aiRouter from './ai.js';

const router = Router();

router.use('/users', usersRouter);
router.use('/documents', documentsRouter);
router.use('/documents/:id/revisions', revisionsRouter);
router.use('/ai', aiRouter);

export default router;
