import { Router } from 'express';
import {
  createDocument,
  getDocuments,
  getDocumentById,
  updateDocumentTitle,
  deleteDocument,
  addUserToDocument,
} from '../services/documentService.js';

const router = Router();

router.get('/', async (req, res) => {
  const userId = req.headers['x-user-id'] as string;
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });
  const docs = await getDocuments(userId);
  res.json(docs);
});

router.post('/', async (req, res) => {
  const userId = req.headers['x-user-id'] as string;
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });
  const { title } = req.body;
  const doc = await createDocument(title || 'Untitled Document', userId);
  res.status(201).json(doc);
});

router.get('/:id', async (req, res) => {
  const doc = await getDocumentById(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });
  res.json(doc);
});

router.patch('/:id', async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const doc = await updateDocumentTitle(req.params.id, title);
  res.json(doc);
});

router.delete('/:id', async (req, res) => {
  await deleteDocument(req.params.id);
  res.status(204).send();
});

router.post('/:id/join', async (req, res) => {
  const userId = req.headers['x-user-id'] as string;
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });
  const membership = await addUserToDocument(req.params.id, userId);
  res.json(membership);
});

export default router;
