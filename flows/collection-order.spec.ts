import { expect, test } from '@playwright/test';
import { pickCustomer } from '../lib/customers';
import { settings } from '../lib/settings';
import { addToBasket, assertOrdersAreMeant, availableItemIds, byId, inspectItem, openMenu, step } from '../lib/store';

/**
 * One collection order, placed through the storefront as a customer would: an item with no
 * required choice and an item with one, the basket, checkout with a name and a phone, Place
 * order, then the order page. IT PLACES A REAL ORDER on the store in .env. It arrives on that
 * store's till, where you accept it and move it on by hand.
 */
const codeCheckIsOn = 'this store confirms orders by an e-mail code, which a flow cannot read: turn that off on the store';

test('a collection order', async ({ page }) => {
  const customer = pickCustomer();
  await step(page, 'the menu', async () => {
    await openMenu(page);
  });

  // Find one simple item and one that asks for a choice
  let simple: string | undefined;
  let withChoice: { id: string; unmet: boolean } | undefined;
  for (const id of await availableItemIds(page)) {
    if (simple && withChoice?.unmet) break;
    const { required, unmet } = await inspectItem(page, id);
    if (!required) simple ??= id;
    else if (!withChoice || (unmet && !withChoice.unmet)) withChoice = { id, unmet };
  }
  expect(simple ?? withChoice, 'at least one item that can be ordered').toBeDefined();
  const wanted = [simple, withChoice?.id].filter((id): id is string => Boolean(id));

  await step(page, 'items added', async () => {
    for (const id of wanted) await addToBasket(page, id);
    await expect(byId(page, 'menu-cart-bar')).toHaveAttribute('data-count', String(wanted.length));
  });

  await step(page, 'the basket', async () => {
    await byId(page, 'menu-cart-bar').click();
    await expect(byId(byId(page, 'basket-sheet'), 'basket-line')).toHaveCount(wanted.length);
  });

  const form = byId(page, 'checkout-form');
  await step(page, 'checkout filled in', async () => {
    await byId(byId(page, 'basket-sheet'), 'basket-checkout').click();
    await expect(form).toBeVisible();
    // Collection: pick it where the store offers both, check it where it offers one
    if (await byId(form, 'checkout-fulfilment-collection').count()) {
      await byId(form, 'checkout-fulfilment-collection').check({ force: true });
    } else {
      await expect(byId(form, 'checkout-fulfilment'), 'this store does not offer collection').toHaveAttribute('data-fulfilment', 'collection');
    }
    // "As soon as possible" when the store allows it, else the first time offered
    const time = byId(form, 'checkout-time');
    if ((await time.count()) && (await time.inputValue()) === '') {
      const asap = await time.locator('option[value=""]').evaluate(option => !(option as HTMLOptionElement).disabled);
      if (!asap) await time.selectOption({ index: 1 });
    }
    await byId(form, 'checkout-field-name').fill(customer.name);
    await byId(form, 'checkout-field-phone').fill(customer.phone);
    await byId(form, 'checkout-field-note').fill(`Placed by the automation kit for ${settings.name}`);
    // An optional e-mail is left empty. A required one means the store confirms by e-mail code
    const email = byId(form, 'checkout-field-email');
    const emailRequired = (await email.count()) > 0 && (await email.evaluate(input => (input as HTMLInputElement).required));
    expect(emailRequired, codeCheckIsOn).toBe(false);
    await expect(byId(form, 'checkout-place-order')).toHaveAttribute('data-status', 'ready');
  });

  await assertOrdersAreMeant(page);

  await step(page, 'order placed', async () => {
    await byId(form, 'checkout-place-order').click();
    // Either the order page opens, or the store asks for an e-mail code
    const codeStep = byId(page, 'email-code-step');
    await Promise.race([
      page.waitForURL(/\/orders\/[0-9a-f-]+/, { timeout: 30_000 }),
      codeStep.waitFor({ state: 'visible', timeout: 30_000 }),
    ]);
    expect(await codeStep.count(), codeCheckIsOn).toBe(0);
    await expect(byId(page, 'order-code')).toHaveText(/\S/);
    await expect(byId(page, 'order-status')).toHaveAttribute('data-status', /\S/);
  });

  const code = (await byId(page, 'order-code').innerText()).replace(/^Order\s*/, '').trim();
  const status = await byId(page, 'order-status').getAttribute('data-status');
  console.log(`  placed order ${code} (${status}) as ${customer.name}, ${customer.phone}, for ${settings.name}`);
  console.log(`  follow it at ${page.url()}`);
});
