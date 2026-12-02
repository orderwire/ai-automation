import { expect, test } from '@playwright/test';
import { settings } from '../lib/settings';
import { availableItemIds, byId, isDemoStore, openMenu, rowOf, step } from '../lib/store';

/**
 * The safe first run: it opens your store, counts what is on the menu, opens one item and
 * takes screenshots. It adds nothing to a basket and places no order.
 */
test('look at the menu', async ({ page }) => {
  await step(page, 'the menu', async () => {
    await openMenu(page);
  });

  const ids = await availableItemIds(page);
  const sections = await byId(page, 'menu-section').count();
  console.log(`  ${settings.storeUrl}: ${sections} sections, ${ids.length} items on sale now, ${(await isDemoStore(page)) ? 'a demo store' : 'NOT a demo store'}`);
  expect(ids.length, 'at least one item on sale').toBeGreaterThan(0);

  await step(page, 'the first item', async () => {
    await rowOf(page, ids[0]).click();
    await expect(byId(page, 'item-sheet')).toBeVisible();
    console.log(`  first item: ${await byId(page, 'item-sheet-name').innerText()}`);
  });
});
