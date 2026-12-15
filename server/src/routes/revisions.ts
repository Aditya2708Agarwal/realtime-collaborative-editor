import { Router, Request } from 'express';
import { getRevisions, getRevisionById } from '../services/revisionService.js';
import { prisma } from '../utils/prisma.js';

const router = Router({ mergeParams: true });

router.get('/', async (req: Request<{ id: string }>, res) => {
  const revisions = await getRevisions(req.params.id);
  res.json(revisions);
});

router.get('/:revId', async (req: Request<{ id: string; revId: string }>, res) => {
  const revision = await getRevisionById(req.params.revId);
  if (!revision) return res.status(404).json({ error: 'Revision not found' });
  res.json({
    id: revision.id,
    documentId: revision.documentId,
    createdAt: revision.createdAt,
    hasSnapshot: !!revision.snapshot,
  });
});

router.post('/:revId/restore', async (req: Request<{ id: string; revId: string }>, res) => {
  const revision = await getRevisionById(req.params.revId);
  if (!revision) return res.status(404).json({ error: 'Revision not found' });

  const snapshotData = revision.snapshot || revision.yjsUpdate;
  await prisma.document.update({
    where: { id: req.params.id },
    data: { yjsState: snapshotData },
  });

  res.json({ message: 'Document restored to revision', revisionId: revision.id });
});

export default router;
