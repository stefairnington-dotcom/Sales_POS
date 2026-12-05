import type { ErpAdapter } from './adapter';
import { MockErpAdapter } from './mockAdapter';

export * from './adapter';

/**
 * Picks the ERP adapter from ERP_ADAPTER. Only "mock" exists today; a
 * "profit" adapter for the Prof.IT API is added once its spec is available.
 */
export function createErpAdapter(kind = process.env.ERP_ADAPTER ?? 'mock'): ErpAdapter {
  switch (kind) {
    case 'mock':
      return new MockErpAdapter();
    default:
      throw new Error(`Unknown ERP_ADAPTER "${kind}". Supported: mock`);
  }
}
