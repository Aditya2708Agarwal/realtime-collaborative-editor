import * as Y from 'yjs';
import { prisma } from '../utils/prisma.js';
import { logger } from '../utils/logger.js';

const DEBOUNCE_MS = 2000;
const SNAPSHOT_INTERVAL = 50;

const debounceTimers = new Map<string, NodeJS.Timeout>();
const updateCounts = new Map<string, number>();

async function getDocumentOwnerId(documentId: string): Promise<string | null> {
  const membership = await prisma.documentUser.findFirst({
    where: { documentId },
    orderBy: { lastSeenAt: 'desc' },
    select: { userId: true },
  });
  return membership?.userId ?? null;
}

export async function loadDocument(docName: string, ydoc: Y.Doc): Promise<void> {
  const documentId = docName.replace('collab/', '');

  const doc = await prisma.document.findUnique({
    where: { id: documentId },
    select: { yjsState: true },
  });

  if (doc?.yjsState) {
    const state = new Uint8Array(doc.yjsState);
    Y.applyUpdate(ydoc, state);
    logger.info(`Loaded document ${documentId} from database`);
  }
}

export function onUpdate(docName: string, update: Uint8Array, ydoc: Y.Doc): void {
  const documentId = docName.replace('collab/', '');

  const existing = debounceTimers.get(docName);
  if (existing) clearTimeout(existing);

  const count = (updateCounts.get(docName) || 0) + 1;
  updateCounts.set(docName, count);

  debounceTimers.set(
    docName,
    setTimeout(async () => {
      try {
        const state = Y.encodeStateAsUpdate(ydoc);
        const stateBuffer = Buffer.from(state);

        await prisma.document.update({
          where: { id: documentId },
          data: { yjsState: stateBuffer },
        });

        const userId = await getDocumentOwnerId(documentId);
        if (userId) {
          const isSnapshot = count % SNAPSHOT_INTERVAL === 0;
          await prisma.revision.create({
            data: {
              documentId,
              userId,
              yjsUpdate: Buffer.from(update),
              snapshot: isSnapshot ? stateBuffer : null,
            },
          });
        }

        logger.info(`Persisted document ${documentId} (update #${count})`);
      } catch (err) {
        logger.error(`Failed to persist document ${documentId}: ${err}`);
      }
    }, DEBOUNCE_MS)
  );
}

export async function saveDocument(docName: string, ydoc: Y.Doc): Promise<void> {
  const documentId = docName.replace('collab/', '');

  const timer = debounceTimers.get(docName);
  if (timer) clearTimeout(timer);
  debounceTimers.delete(docName);
  updateCounts.delete(docName);

  try {
    const state = Y.encodeStateAsUpdate(ydoc);
    const stateBuffer = Buffer.from(state);

    await prisma.document.update({
      where: { id: documentId },
      data: { yjsState: stateBuffer },
    });

    const userId = await getDocumentOwnerId(documentId);
    if (userId) {
      await prisma.revision.create({
        data: {
          documentId,
          userId,
          yjsUpdate: stateBuffer,
          snapshot: stateBuffer,
        },
      });
    }

    logger.info(`Saved final state for document ${documentId}`);
  } catch (err) {
    logger.error(`Failed to save document ${documentId}: ${err}`);
  }
}
