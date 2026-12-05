import { randomUUID } from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { User } from '@pos/shared';
import { ErpError, type ErpAdapter } from './erp';

type AuthedRequest = Request & { user?: User };

export function createApp(erp: ErpAdapter) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  // Simple in-memory sessions. Replace with ERP-issued tokens once the real API defines auth.
  const sessions = new Map<string, User>();

  const api = express.Router();

  api.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  api.post('/auth/login', async (req, res) => {
    const pin = String(req.body?.pin ?? '');
    const user = await erp.authenticate(pin);
    if (!user) {
      res.status(401).json({ error: 'PIN not recognised' });
      return;
    }
    const token = randomUUID();
    sessions.set(token, user);
    res.json({ token, user });
  });

  api.use((req: AuthedRequest, res, next) => {
    const token = req.headers.authorization?.replace(/^Bearer /, '');
    const user = token ? sessions.get(token) : undefined;
    if (!user) {
      res.status(401).json({ error: 'Not signed in' });
      return;
    }
    req.user = user;
    next();
  });

  api.post('/auth/logout', (req, res) => {
    const token = req.headers.authorization?.replace(/^Bearer /, '');
    if (token) sessions.delete(token);
    res.status(204).end();
  });

  api.get('/categories', async (_req, res) => {
    res.json(await erp.listCategories());
  });

  api.get('/products', async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const categoryId = typeof req.query.category === 'string' ? req.query.category : undefined;
    res.json(await erp.searchProducts({ search, categoryId }));
  });

  api.get('/products/barcode/:barcode', async (req, res) => {
    const product = await erp.findProductByBarcode(req.params.barcode);
    if (!product) {
      res.status(404).json({ error: 'No product with that barcode' });
      return;
    }
    res.json(product);
  });

  api.get('/customers', async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    res.json(await erp.searchCustomers(search));
  });

  api.post('/orders', async (req: AuthedRequest, res) => {
    res.status(201).json(await erp.createOrder(req.body, req.user!));
  });

  api.get('/orders/:id', async (req, res) => {
    const order = await erp.getOrder(req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    res.json(order);
  });

  app.use('/api', api);

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ErpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    console.error(err);
    res.status(500).json({ error: 'Something went wrong talking to the ERP' });
  });

  return app;
}
