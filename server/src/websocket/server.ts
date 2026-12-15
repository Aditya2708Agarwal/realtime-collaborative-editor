import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import * as Y from 'yjs';
import { encoding, decoding, mutex } from 'lib0';
import * as syncProtocol from 'y-protocols/sync';
import * as awarenessProtocol from 'y-protocols/awareness';
import { loadDocument, onUpdate, saveDocument } from './persistence.js';
import { logger } from '../utils/logger.js';

const MSG_SYNC = 0;
const MSG_AWARENESS = 1;

interface WSClient extends WebSocket {
  isAlive: boolean;
  docName: string;
}

interface DocRoom {
  ydoc: Y.Doc;
  awareness: awarenessProtocol.Awareness;
  conns: Map<WSClient, Set<number>>;
  mux: mutex.mutex;
}

const rooms = new Map<string, DocRoom>();

function getOrCreateRoom(docName: string): DocRoom {
  const existing = rooms.get(docName);
  if (existing) return existing;

  const ydoc = new Y.Doc();
  const awareness = new awarenessProtocol.Awareness(ydoc);
  const room: DocRoom = {
    ydoc,
    awareness,
    conns: new Map(),
    mux: mutex.createMutex(),
  };

  awareness.setLocalState(null);

  awareness.on('update', ({ added, updated, removed }: { added: number[]; updated: number[]; removed: number[] }, origin: any) => {
    // Track which awareness client IDs belong to which connection
    if (origin instanceof WebSocket) {
      const connIds = room.conns.get(origin as WSClient);
      if (connIds) {
        added.forEach((id: number) => connIds.add(id));
        removed.forEach((id: number) => connIds.delete(id));
      }
    }

    const changedClients = added.concat(updated, removed);
    const encoder = encoding.createEncoder();
    encoding.writeVarUint(encoder, MSG_AWARENESS);
    encoding.writeVarUint8Array(
      encoder,
      awarenessProtocol.encodeAwarenessUpdate(awareness, changedClients)
    );
    const msg = encoding.toUint8Array(encoder);
    room.conns.forEach((_clientIds, conn) => {
      // Don't echo back to the origin connection
      if (conn !== origin && conn.readyState === WebSocket.OPEN) conn.send(msg);
    });
  });

  // Register persistence handler once per room
  ydoc.on('update', (update: Uint8Array) => {
    onUpdate(docName, update, ydoc);
  });

  // Broadcast updates to all connected clients
  ydoc.on('update', (update: Uint8Array, origin: any) => {
    const encoder = encoding.createEncoder();
    encoding.writeVarUint(encoder, MSG_SYNC);
    syncProtocol.writeUpdate(encoder, update);
    const msg = encoding.toUint8Array(encoder);
    room.conns.forEach((_clientIds, conn) => {
      // Don't echo back to the origin connection
      if (conn !== origin && conn.readyState === WebSocket.OPEN) {
        conn.send(msg);
      }
    });
  });

  rooms.set(docName, room);
  return room;
}

function closeRoom(docName: string, room: DocRoom) {
  rooms.delete(docName);
  saveDocument(docName, room.ydoc).then(() => {
    room.ydoc.destroy();
    room.awareness.destroy();
  });
}

function handleMessage(conn: WSClient, room: DocRoom, message: Uint8Array) {
  const decoder = decoding.createDecoder(message);
  const msgType = decoding.readVarUint(decoder);

  switch (msgType) {
    case MSG_SYNC: {
      const encoder = encoding.createEncoder();
      encoding.writeVarUint(encoder, MSG_SYNC);
      syncProtocol.readSyncMessage(decoder, encoder, room.ydoc, conn);
      const reply = encoding.toUint8Array(encoder);
      if (encoding.length(encoder) > 1) {
        conn.send(reply);
      }
      break;
    }
    case MSG_AWARENESS: {
      awarenessProtocol.applyAwarenessUpdate(
        room.awareness,
        decoding.readVarUint8Array(decoder),
        conn
      );
      break;
    }
  }
}

function sendSync(conn: WSClient, room: DocRoom) {
  const encoder = encoding.createEncoder();
  encoding.writeVarUint(encoder, MSG_SYNC);
  syncProtocol.writeSyncStep1(encoder, room.ydoc);
  conn.send(encoding.toUint8Array(encoder));

  // Send awareness states
  const awarenessStates = room.awareness.getStates();
  if (awarenessStates.size > 0) {
    const encoder2 = encoding.createEncoder();
    encoding.writeVarUint(encoder2, MSG_AWARENESS);
    encoding.writeVarUint8Array(
      encoder2,
      awarenessProtocol.encodeAwarenessUpdate(
        room.awareness,
        Array.from(awarenessStates.keys())
      )
    );
    conn.send(encoding.toUint8Array(encoder2));
  }
}

export function setupWebSocketServer(server: http.Server) {
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const url = new URL(request.url || '', `http://${request.headers.host}`);
    const pathname = url.pathname;

    // Only handle /collab/* paths
    if (pathname.startsWith('/collab/')) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on('connection', async (ws: WebSocket, req) => {
    const conn = ws as WSClient;
    const url = new URL(req.url || '', `http://${req.headers.host}`);
    const docName = url.pathname.slice(1); // "collab/docId"
    conn.docName = docName;
    conn.isAlive = true;

    const room = getOrCreateRoom(docName);

    // Load document from DB if this is a fresh room
    if (room.conns.size === 0) {
      try {
        await loadDocument(docName, room.ydoc);
      } catch (err) {
        logger.error(`Failed to load document ${docName}: ${err}`);
      }
    }

    room.conns.set(conn, new Set());

    conn.on('message', (data: Buffer | ArrayBuffer | Buffer[]) => {
      const message = new Uint8Array(
        data instanceof ArrayBuffer ? data : Buffer.isBuffer(data) ? data : Buffer.concat(data as Buffer[])
      );
      handleMessage(conn, room, message);
    });

    conn.on('close', () => {
      const controlledIds = room.conns.get(conn);
      room.conns.delete(conn);

      // Remove awareness states for all client IDs owned by this connection
      if (controlledIds && controlledIds.size > 0) {
        awarenessProtocol.removeAwarenessStates(room.awareness, Array.from(controlledIds), null);
      }

      if (room.conns.size === 0) {
        closeRoom(docName, room);
      }
    });

    conn.on('pong', () => {
      conn.isAlive = true;
    });

    // Send initial sync
    sendSync(conn, room);
    logger.info(`Client connected to ${docName} (${room.conns.size} clients)`);
  });

  // Heartbeat
  setInterval(() => {
    wss.clients.forEach((ws) => {
      const conn = ws as WSClient;
      if (!conn.isAlive) return conn.terminate();
      conn.isAlive = false;
      conn.ping();
    });
  }, 30000);

  logger.info('WebSocket server ready');
  return wss;
}
