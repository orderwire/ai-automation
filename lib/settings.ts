import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

const yes = (value: string | undefined) => /^(yes|y|true|1)$/i.test((value ?? '').trim());

/** "mystore" becomes https://mystore.menu.live; a full address is kept as it is. */
function storeUrl(): string {
  const store = (process.env.ML_STORE ?? '').trim().replace(/\/+$/, '');
  if (!store) {
    throw new Error('ML_STORE is empty. Copy .env.example to .env and write your store name in it.');
  }
  if (/^https?:\/\//i.test(store)) return store;
  if (!/^[a-z0-9-]+$/i.test(store)) {
    throw new Error(`ML_STORE "${store}" is not a store name. Write the short name before .menu.live, or a full https:// address.`);
  }
  return `https://${store.toLowerCase()}.menu.live`;
}

const slowMo = Number(process.env.ML_SLOW_MO ?? 0);

export const settings = {
  storeUrl: storeUrl(),
  /** The person running the kit: written in the order's note, so they can find their orders. */
  name: (process.env.ML_NAME ?? '').trim() || 'someone',
  /** Which invented customer orders: random, new, or a number (lib/customers.ts). */
  customer: (process.env.ML_CUSTOMER ?? '').trim(),
  /** Replaces the customer's phone when set. */
  phone: (process.env.ML_PHONE ?? '').trim(),
  headed: yes(process.env.ML_HEADED),
  slowMo: Number.isFinite(slowMo) && slowMo > 0 ? slowMo : 0,
  allowOrders: yes(process.env.ML_ALLOW_ORDERS),
};
