import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './app';
import { createErpAdapter } from './erp';

const port = Number(process.env.PORT ?? 3001);
const app = createApp(createErpAdapter());

// In production, serve the built till app from the same server.
const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.listen(port, () => {
  console.log(`POS server on http://localhost:${port} (ERP adapter: ${process.env.ERP_ADAPTER ?? 'mock'})`);
});
