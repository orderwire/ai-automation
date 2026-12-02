# Menu.Live automation kit: rules for Claude

This kit lets a person drive their own Menu.Live store (an online ordering storefront) in a
browser, with Playwright. Many people using it are new to Claude Code and to browser
automation. Say what you are about to do in a sentence, do it, then show the result: the
screenshot path, the order code, the line that failed. Keep answers short and plain.

## What is here

| Path | What |
|---|---|
| `.env` | The person's settings: their store, their name. **Never read, print or edit it.** `.env.example` lists the names |
| `lib/settings.ts` | Reads `.env` into `settings` (`storeUrl`, `name`, `customer`, `headed`, `allowOrders`) |
| `lib/customers.ts` | Twelve invented Irish customers, `pickCustomer()` and `newPhone()` |
| `lib/store.ts` | The helpers every flow uses: `byId`, `step`, `openMenu`, `itemIdsNamed`, `addToBasket`, `assertOrdersAreMeant` |
| `flows/*.spec.ts` | The flows. `look-at-the-menu` places no order; `collection-order` places one |
| `docs/TEST-IDS.md` | Every test id and data attribute of the storefront. **Read it before writing a flow** |
| `screenshots/` | Step screenshots, one folder per run. `screenshots/live/` holds the ones you take live |

## Two ways to drive the browser

1. **A flow** (a Playwright script in `flows/`), for anything worth repeating:
   `npm run look`, `npm run order`, or `npx playwright test flows/<file>`. Whether the browser
   is visible comes from `ML_HEADED` in `.env`; to override it for one run add `--headed`, and
   to hide it tell the person to set `ML_HEADED=no`.
2. **The live browser** (the `playwright` MCP tools), for "open my store and take a screenshot
   of the basket" and for looking at a page before you write a flow for it. It opens Microsoft
   Edge at a phone's size. Get the store's address by running `npm run check`, which prints it.

When the person asks for something they will want again, write a flow, run it, and show the
screenshots. When they are exploring, use the live browser.

## Rules for flows

1. **Find controls by test id only**, with `byId(page, '<id>')` and the data attributes in
   `docs/TEST-IDS.md`. Never by text, label, CSS class or position. If no test id fits, say so;
   do not fall back to text. The one exception: when the person names a menu item ("find the
   Pad Thai"), `itemIdsNamed(page, 'pad thai')` turns the name into item ids; hold the id after
   that. If it returns several, ask which one.
2. **Read state from data attributes** (`data-status`, `data-count`), not from wording.
3. **Wrap each thing a person would name in `step(page, 'name', async () => { ... })`.** Each
   step saves a screenshot. End a step with an `expect` of what it should have achieved.
4. **Call `assertOrdersAreMeant(page)` before every click on `checkout-place-order`.** It lets a
   demo store through and stops any other store unless the person set `ML_ALLOW_ORDERS=yes`.
   Never remove it, never work around it, and never set that value for them.
5. **Orders are collection orders.** Do not automate delivery or online payment. A collection
   order asks no address, so no Eircode is needed.
6. **The customer comes from `pickCustomer()`**, never typed into a flow. OrderWire tells
   customers apart by phone number, not name: orders with one phone are one customer on the
   till. For "five orders from five customers" use five different customers from the list or
   `newPhone()`; for "five orders from one customer" keep one phone. Write
   `Placed by the automation kit for ${settings.name}` in `checkout-field-note`. Never use a
   real person's phone number.
7. **One order per run.** A flow that places several orders needs the person to ask for that
   in so many words; the store limits orders to 20 a minute.
8. New flows go in `flows/`, named for what they prove: `flows/sold-out-item.spec.ts`.
9. Leave `lib/` helpers working for the flows that use them; add a helper rather than change
   what one does.

## What this kit does not do

- **Nothing on the OrderWire side.** The order arrives on the till of the store's OrderWire
  tenant. The person accepts it and changes its status there by hand; the storefront's order
  page (`order-status`, `order-step`) follows within a few seconds. A flow may wait for and
  check that change. It never signs in to OrderWire.
- **No e-mail codes.** A store that confirms orders by e-mail code cannot be ordered on by a
  flow; the person turns that off on their store.
- **No secrets.** The kit needs no password or key. If the person pastes one, tell them it is
  not needed and do not write it to a file.

## When something fails

Read the error first: the helpers say what to fix ("ML_STORE is empty", "not a demo store").
Run `npm run check` for setup problems. A failed flow keeps a trace:
`npx playwright show-trace test-results/<folder>/trace.zip` opens it for the person.
