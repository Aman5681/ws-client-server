import fs from 'fs';
import path from 'path';
import { WebSocketServer } from 'ws';

const PORT = 8080;
const CHUNK_SIZE = 2 * 1024;
const FILE_DIR = './files';

const wss = new WebSocketServer({ port: PORT });

console.log(`WS server running on ws://localhost:${PORT}`);

wss.on('connection', (ws) => {
  ws.on('message', async (msg) => {
    const req = JSON.parse(msg.toString());
    const filePath = path.join(FILE_DIR, req.fileName);

    if (!fs.existsSync(filePath)) {
      ws.send(JSON.stringify({ type: 'ERROR', message: 'File not found' }));
      return;
    }
    try {
      ws.send(JSON.stringify({
        type: 'FILE_INFO',
        fileName: req.fileName
      }));

      const stream = fs.createReadStream(filePath, {
        encoding: 'utf8',
        highWaterMark: CHUNK_SIZE
      });

      for await (const chunk of stream) {
        ws.send(JSON.stringify({
          type: 'FILE_CHUNK',
          data: chunk
        }));
      }
    } catch (err) {
      console.log(err);
    }

    ws.send(JSON.stringify({ type: 'FILE_END' }));
  });
});
// albin@intellicar.in