# Menu.Live test ids

Every control and every figure of the order journey on a Menu.Live storefront carries a
`data-testid`. A flow finds things by these ids and by nothing else: not the label, not the
wording, not the position on the page. Wording and layout change; the ids are kept.

```ts
page.locator('[data-testid="menu-item"]')                       // every item row
page.locator('[data-testid="menu-item"][data-item-id="..."]')   // one item
```

How the ids work:

1. **The name is `<surface>-<thing>`.** There are five surfaces: `menu-`, `item-sheet-`,
   `basket-`, `checkout-` and `order-`. A stepper's parts are `<id>-minus`, `<id>-value` and
   `<id>-plus`. A sheet's close button is `<sheet id>-close`. A few older ids do not follow the
   pattern (`sheet-price`, `order-total`, `tax-included`); they are in the tables below.
2. **The id names a kind of control; a data attribute says which one.** There is no
   `menu-item-42`. There is `menu-item` with `data-item-id="42"`.
3. **State is in data attributes too**, mostly `data-status`. Read the state from there, not
   from the text on the button.
4. **An item's name is not its identity.** The same name can be listed in two sections. Use
   `data-item-id`.

## Data attributes


| Attribute | On | Value |
|---|---|---|
| `data-item-id` | `menu-item`, `item-sheet`, `basket-line` | the menu item's id (a basket line's `menuItemId`) |
| `data-category-id` | `menu-item`, `menu-section`, `menu-category-chip` | the category (section) id |
| `data-group-id` | `item-sheet-group`, `item-sheet-option`, `item-sheet-option-none`, `item-sheet-option-qty`, `item-sheet-option-place` | the modifier group id |
| `data-binding-id` | `item-sheet-group` | the reference's binding, when it has one (two references of one group under one owner) |
| `data-path` | `item-sheet-group` | the group's path in the sheet, unique even when a group is asked twice |
| `data-min`, `data-max` | `item-sheet-group` | the group's minimum, and the most it can take now (no `data-max` when there is no limit) |
| `data-option-id` | `item-sheet-option`, `item-sheet-option-qty`, `item-sheet-option-place` | the modifier id |
| `data-placement` | `item-sheet-option-place` | `first_half`, `whole` or `second_half` |
| `data-mode` | `item-sheet-halves-mode` | `whole` or `halves` |
| `data-line-id` | `basket-line` | the cart line's id |
| `data-count` | `menu-cart-bar` | the number of items in the basket |
| `data-fulfilment` | `checkout-fulfilment` | `collection` or `delivery`, on a store that offers only one of them |
| `data-payment` | `checkout-payment` | `at_collection` or `prepay` |
| `data-status` | `menu-item` | the item's state: `available`, `outOfStock`, `soldOut`, `unavailable`, `outsideSchedule` |
| `data-status` | `item-sheet-option`, `item-sheet-option-place` | the option's availability: `available`, `outOfStock`, `soldOut` |
| `data-status` | `item-sheet-add` | `ready`, `unmet` (pressing it goes to the unmet group) or `closed` (the store takes no orders) |
| `data-status` | `checkout-place-order` | `ready`, `submitting`, `held` (a refused line) or `awaiting-code` |
| `data-status`, `data-phase` | `order-status` | the order's status as the API sends it (`Pending`, `Accepted`, …), and the page's phase: `moving`, `completed`, `cancelled` or `rejected` |
| `data-status` | `order-progress` | the order's status |
| `data-step` | `order-step` | the step's id; the current step also has `aria-current="step"` |
| `data-delivery` | `order-till` | how the order is getting to the till (`posDelivery.state`) |

## The menu (`menu-`)

| Id | What |
|---|---|
| `menu-section` | a category's section, with its heading and rows |
| `menu-category-chip` | a chip in the category rail (shown on the phone and in the desktop column) |
| `menu-switcher` | the menu select, on a store that serves several menus |
| `menu-item` | an item row: the button that opens the item sheet |
| `menu-item-name` | the row's name |
| `menu-item-price` | the row's price, or the state word shown in its place |
| `menu-cart-bar` | the phone's cart bar: opens the basket |
| `menu-cart-bar-total` | the cart bar's amount |
| `menu-not-taking-orders` | the line that replaces the cart bar while the store takes no orders |
| `menu-added` | the "Added …" toast after Add to basket |

## The item sheet (`item-sheet-`)

| Id | What |
|---|---|
| `item-sheet` | the dialog |
| `item-sheet-close` | its close button |
| `item-sheet-name` | the item's name |
| `sheet-price` | the running price |
| `item-sheet-counter` | the item's cross-group counter, "Toppings · 3 of 3 chosen" |
| `item-sheet-group` | one asked group (a fieldset) |
| `item-sheet-option` | an option's radio or checkbox |
| `item-sheet-option-none` | an optional single choice's "None" |
| `item-sheet-option-qty` | a repeatable option's stepper |
| `item-sheet-option-qty-minus` | its minus |
| `item-sheet-option-qty-value` | its count |
| `item-sheet-option-qty-plus` | its plus |
| `item-sheet-halves-mode` | "Whole pizza" or "Half and half" |
| `item-sheet-option-place` | ◐ ● ◑ on an option, under "Half and half" |
| `item-sheet-note-open` | "Add a note for the kitchen" |
| `item-sheet-note` | the kitchen note |
| `item-sheet-qty` | the item quantity stepper |
| `item-sheet-qty-minus` | its minus |
| `item-sheet-qty-value` | its count |
| `item-sheet-qty-plus` | its plus |
| `item-sheet-add` | Add to basket |

## The basket (`basket-`)

The phone's sheet and the desktop column render the same lines. Scope your locator to the
basket you are using: `basket-sheet` or `basket-column`.

| Id | What |
|---|---|
| `basket-sheet` | the phone's basket dialog |
| `basket-sheet-close` | its close button |
| `basket-column` | the desktop's basket column |
| `basket-empty` | "Your basket is empty" |
| `basket-back` | "Back to the menu" in an empty basket |
| `basket-line` | a line, also shown at checkout |
| `basket-line-name` | its name |
| `basket-line-total` | its amount |
| `basket-line-choices` | its choices |
| `basket-line-note` | its kitchen note |
| `basket-line-qty` | its quantity stepper |
| `basket-line-qty-minus` | its minus |
| `basket-line-qty-value` | its count |
| `basket-line-qty-plus` | its plus |
| `basket-line-remove` | Remove |
| `basket-line-change` | Change, on a refused line at checkout |
| `refused-line` | a refused line's reasons |
| `tax-included` | an "includes VAT" row |
| `delivery-fee` | the delivery row |
| `order-total` | the basket's total |
| `basket-checkout` | Go to checkout |

## Checkout (`checkout-`)

| Id | What |
|---|---|
| `checkout-form` | the form |
| `checkout-fulfilment-collection` | the Collection radio, on a store that offers both |
| `checkout-fulfilment-delivery` | the Delivery radio, on a store that offers both |
| `checkout-fulfilment` | the sentence shown instead of the radios on a store that offers only one |
| `checkout-time` | the When select |
| `checkout-field-name` | Name |
| `checkout-field-phone` | Phone |
| `checkout-field-email` | E-mail, on a store that confirms orders by e-mail code |
| `checkout-field-address1` | Street and number |
| `checkout-field-address2` | Apartment or floor |
| `checkout-field-city` | Town or city |
| `checkout-field-postcode` | Eircode or postcode |
| `checkout-location` | "Use my location" |
| `delivery-location` | the location block |
| `checkout-field-driver-note` | For the driver |
| `checkout-field-note` | Note for the store |
| `payment-options` | the Payment fieldset |
| `checkout-payment` | a payment radio |
| `refusal-summary` | what changed since the lines were added |
| `checkout-blocker` | why the order cannot be placed now |
| `email-code-step` | the code step |
| `checkout-code` | the code input |
| `resend-code` | Resend |
| `checkout-place-order` | Place order |

## The order page (`order-`)

| Id | What |
|---|---|
| `order-code` | the order's short code |
| `order-status` | the status, in `data-status` and `data-phase`; its text is the screen reader's announcement |
| `order-summary` | where, when and how much |
| `order-progress` | the step rail |
| `order-step` | one step |
| `order-till` | how the order is getting to the till |
| `order-cancel` | Cancel order |
| `order-cancel-sheet` | the cancel dialog |
| `order-cancel-sheet-close` | its close button |
| `order-cancel-confirm` | Cancel order, in the dialog |
| `order-cancel-keep` | Keep it |
| `order-completed` | "Collected 12:40" or "Delivered 12:40" |
| `order-ended` | "You cancelled this order…" or "The restaurant couldn't take this order." |
| `order-reason` | the reason given for a cancel or a rejection |
| `order-again` | Order again |
| `order-back-to-menu` | Back to the menu |
| `order-line` | a line |
| `order-line-total` | its amount |
| `order-sum-subtotal` | the subtotal |
| `order-sum-total` | the total |

## Other ids you may meet

- States outside the usual journey: `tax-added`, `not-taking-orders`, `no-times`, `code-error`,
  `order-customer`, `verified-email`, `cancel-refusal` and `menu-not-published`.
- Outside the order journey: `menu-live-mark`, `phone-qr`, `demo-banner` and `demo-note`. A
  demo store shows `demo-banner` on every page; the kit's order guard reads it.

## The phone and the desktop

The flows in this kit run at a phone's width. There the basket is a sheet (`basket-sheet`),
opened from the cart bar (`menu-cart-bar`). On a wide screen the basket is a column
(`basket-column`) and there is no cart bar. Both render the same lines, so scope a locator to
the basket you are using.
