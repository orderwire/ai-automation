import { expect, type Locator, type Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { settings } from './settings';

/** Find a control by its test id. Never by its label, its text or its position (docs/TEST-IDS.md). */
export const byId = (scope: Page | Locator, id: string) => scope.locator(`[data-testid="${id}"]`);

// One folder per run: screenshots/2026-12-02_10-45-07/01-the-menu.png
const now = new Date();
const two = (value: number) => String(value).padStart(2, '0');
const stamp = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}_${two(now.getHours())}-${two(now.getMinutes())}-${two(now.getSeconds())}`;
const runFolder = path.resolve(__dirname, '..', 'screenshots', stamp);
let stepNumber = 0;

/** Do one named step, then save a screenshot of what the page looks like after it. */
export async function step(page: Page, name: string, action: () => Promise<void>): Promise<void> {
  await action();
  stepNumber += 1;
  fs.mkdirSync(runFolder, { recursive: true });
  const file = `${String(stepNumber).padStart(2, '0')}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
  await page.screenshot({ path: path.join(runFolder, file) });
  console.log(`  step ${stepNumber}: ${name}  ->  screenshots/${stamp}/${file}`);
}

/** Open the store's menu and wait until it shows items. */
export async function openMenu(page: Page): Promise<void> {
  await page.goto('');
  await expect(byId(page, 'menu-item').first(), `no menu at ${settings.storeUrl}: is ML_STORE right, and is a menu published?`).toBeVisible();
}

/** A demo store shows the "Demo - orders are not fulfilled" banner on every page. */
export async function isDemoStore(page: Page): Promise<boolean> {
  return (await byId(page, 'demo-banner').count()) > 0;
}

/**
 * The order guard. Call it before pressing Place order. A demo store passes. Any other store
 * passes only when .env says ML_ALLOW_ORDERS=yes. It protects against a mistyped store name.
 */
export async function assertOrdersAreMeant(page: Page): Promise<void> {
  if (await isDemoStore(page)) return;
  if (settings.allowOrders) {
    console.log(`  ${settings.storeUrl} is not a demo store; placing the order because ML_ALLOW_ORDERS=yes`);
    return;
  }
  throw new Error(
    `${settings.storeUrl} is not a demo store, so the kit will not place an order on it. ` +
    'Check ML_STORE in .env. If you do mean to order on this store, write ML_ALLOW_ORDERS=yes in .env.',
  );
}

/** The rows a customer can order now, one per item (an item listed in two sections is one item). */
export async function availableItemIds(page: Page): Promise<string[]> {
  const rows = availableRows(page);
  return [...new Set(await rows.evaluateAll(buttons => buttons.map(button => button.getAttribute('data-item-id')!)))];
}

export const availableRows = (page: Page) =>
  page.locator('[data-testid="menu-item"][data-status="available"]:not([aria-disabled])');

export const rowOf = (page: Page, itemId: string) =>
  availableRows(page).and(page.locator(`[data-item-id="${itemId}"]`)).first();

/** Open an item's sheet, read whether it requires a choice, and close it again. */
export async function inspectItem(page: Page, itemId: string): Promise<{ required: boolean; unmet: boolean }> {
  await rowOf(page, itemId).click();
  const sheet = byId(page, 'item-sheet');
  await expect(sheet).toBeVisible();
  const mins = await byId(sheet, 'item-sheet-group').evaluateAll(groups => groups.map(group => Number(group.getAttribute('data-min') ?? 0)));
  const unmet = (await byId(sheet, 'item-sheet-add').getAttribute('data-status')) === 'unmet';
  await byId(sheet, 'item-sheet-close').click();
  await expect(sheet).toBeHidden();
  return { required: mins.some(min => min >= 1), unmet };
}

/** In an open item sheet, pick the first open option of every group that is short of its minimum. */
export async function meetTheRules(sheet: Locator): Promise<void> {
  const add = byId(sheet, 'item-sheet-add');
  const openOption = '[data-testid="item-sheet-option"]:not(:checked):not([disabled])';
  for (let round = 0; round < 20 && (await add.getAttribute('data-status')) === 'unmet'; round++) {
    const groups = byId(sheet, 'item-sheet-group');
    let picked = false;
    for (let index = 0; index < (await groups.count()) && !picked; index++) {
      const group = groups.nth(index);
      const min = Number((await group.getAttribute('data-min')) ?? 0);
      const chosen = await byId(group, 'item-sheet-option').evaluateAll(inputs => inputs.filter(input => (input as HTMLInputElement).checked).length);
      if (chosen >= min) continue;
      await group.locator(openOption).first().check();
      picked = true;
    }
    // The item's own minimum across groups: any open option will do
    if (!picked) await sheet.locator(openOption).first().check();
  }
  await expect(add).toHaveAttribute('data-status', 'ready');
}

/** Open an item, make every required choice, and add it to the basket. */
export async function addToBasket(page: Page, itemId: string): Promise<void> {
  await rowOf(page, itemId).click();
  const sheet = byId(page, 'item-sheet');
  await expect(sheet).toBeVisible();
  await meetTheRules(sheet);
  await byId(sheet, 'item-sheet-add').click();
  await expect(sheet).toBeHidden();
  await expect(byId(page, 'menu-added')).toBeVisible();
}

/**
 * The ids of the items on sale whose name contains the text (any letter case). A name is how a
 * person points at an item; the id it returns is how a flow then holds on to it.
 */
export async function itemIdsNamed(page: Page, text: string): Promise<string[]> {
  const wanted = text.trim().toLowerCase();
  const found = await availableRows(page).evaluateAll((rows, needle) => rows
    .filter(row => (row.querySelector('[data-testid="menu-item-name"]')?.textContent ?? '').toLowerCase().includes(needle))
    .map(row => row.getAttribute('data-item-id')!), wanted);
  return [...new Set(found)];
}
