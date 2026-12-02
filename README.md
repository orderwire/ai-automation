# Menu.Live automation kit

Drive your own Menu.Live store in a browser by talking to Claude. Watch it open your menu, fill
a basket and place a collection order; ask it for screenshots; ask it to write new automation
for you. No experience with browser automation is needed.

**You need:**

- A Windows 10 or 11 PC (macOS and Linux work too; the steps below are for Windows) with these
  three tools. Check each; install only what is missing, then close and reopen PowerShell.

  | Tool | You have it if… | Missing? Paste this and press Enter |
  |---|---|---|
  | PowerShell 7 | Start, type `pwsh`, Enter: a window opens | in the old Windows PowerShell: `winget install Microsoft.PowerShell` |
  | Git | `git --version` prints a version | `winget install Git.Git` |
  | Node.js 20+ | `node --version` prints `v20` or higher | `winget install OpenJS.NodeJS.LTS` (older: `winget upgrade OpenJS.NodeJS.LTS`) |

- Claude, signed in with your own account: the desktop app, VS Code, or Claude Code in PowerShell.
- Your own Menu.Live demo store. In OrderWire, open **Online stores** and pick it, and check:
  - **Linked:** **Live** beside its address, and **Connection** says *connection Live*. The part
    before `.menu.live` is your store name.
  - **Menu published:** **Last publish** shows items. If not, press **Publish now**.
  - **Collection on:** **Storefront configuration** › **Fulfilment** has **Collection** ticked.
  - **No e-mail code:** **Storefront configuration** › **Verification method** is **None**.

## Set up, once

Open **PowerShell 7** (`pwsh`; a normal window, not "as administrator"). If you do not have it:
`winget install Microsoft.PowerShell`.

```powershell
git clone https://github.com/orderwire/ai-automation.git C:\ai-automation
cd C:\ai-automation
pwsh -ExecutionPolicy Bypass -File .\setup.ps1
```

Paste the lines and press Enter. You'll see `Cloning into…`, then the set-up's four parts
(`1/4` to `4/4`): it checks Node.js and Git, installs the kit and its browser, and opens your
settings file `.env` in Notepad. Fill in two lines, save (Ctrl+S) and close; the script then
checks everything and ends with `Ready.`

If the script stops and prints a `winget` line: paste it, press Enter, close PowerShell, open it
again, and run `cd C:\ai-automation` before running the script again (a new window starts in
your home folder). If the download says `Repository not found`, check the address was pasted in full.


```
ML_STORE=mystore        <- the name before .menu.live in your store's address
ML_NAME=Somchai         <- your first name; it goes in the note of your orders
```

**Who the customer is.** Each order is placed by one of twelve invented Irish customers
(`lib\customers.ts`), a different one each run. OrderWire tells customers apart by **phone
number**, not by name: five orders with one phone number show as one customer on the till, even
with five names. `ML_CUSTOMER` in `.env` chooses: `random`, a number such as `3` to keep one
customer, or `new` for a brand-new phone number every run. The phone numbers are made up.

`.env` stays on your PC. Git ignores it and Claude is not allowed to read it.

<details>
<summary>The same steps by hand</summary>

```powershell
winget install OpenJS.NodeJS.LTS      # if "node --version" says it is missing; then reopen PowerShell
winget install Git.Git                # if "git --version" says it is missing; then reopen PowerShell
cd C:\ai-automation
npm ci
npx playwright install chromium
copy .env.example .env
notepad .env
npm run check
```
</details>

## Run it yourself

| Type | What happens |
|---|---|
| `npm run check` | Says whether the PC is ready and your store answers |
| `npm run look` | Opens your Menu.Live store page and its first item. **Places no order** |
| `npm run order` | Places one collection order on your store |

With `ML_HEADED=yes` in `.env` you watch the browser do it. With `ML_HEADED=no` it runs hidden.
Either way every step saves a picture under `screenshots\<date and time>\`.

**`npm run order` places a real order.** It arrives on the till of your store. Accept it there
and move it on by hand, and watch the order page in the browser follow.

The kit orders on a demo store without asking. On a store that is not a demo it stops before
"Place order", unless you write `ML_ALLOW_ORDERS=yes` in `.env`.

## Talk to Claude

Pick the way you like; all three work the same.

- **Claude desktop app:** open the Code view, choose **Open folder** and pick `C:\ai-automation`.
- **VS Code:** open the folder `C:\ai-automation` and use the Claude Code panel.
- **PowerShell:** in `C:\ai-automation`, type `claude`.

The first time, Claude asks to use the **playwright** browser tools: say yes. Then just type, or
talk. Some things to try, easiest first:

1. *Check my setup and tell me what my store is.*
2. *Open my store and take a screenshot of the menu.*
3. *Open the first item with choices and show me a screenshot of the options.*
4. *Run the look flow and show me the screenshots.*
5. *Place a collection order and tell me the order code.*
6. *Explain what `flows/collection-order.spec.ts` does, step by step.*
7. *Write a flow that adds three of the same item and checks the basket total is three times
   the price. Run it and show me.*
8. *Write a flow that places an order, then waits until I accept it on the till and checks the
   order page shows it as accepted.*
9. *Write a flow that checks every item on the menu opens and shows a price.*
10. *Find "Pad Thai" on the menu, add 7 of them, then remove it from the basket again. Show me
    a screenshot after each step.* (Use an item from your own menu.)
11. *Place three orders from three different customers, then two more from the first one.
    Tell me which phone numbers you used so I can find them on the till.*
12. *I am going to take "Pad Thai" off the menu in OrderWire. Wait for me, then check it is gone
    from the storefront, or shows as unavailable.*

Claude writes new flows into `flows\`. They are yours: change them, break them, ask for more.

## What is in the kit

| | |
|---|---|
| `flows\` | The automation scripts ("flows"). Two to start with |
| `lib\` | Helpers the flows share |
| `docs\TEST-IDS.md` | The names Menu.Live gives every button and figure, which flows find them by |
| `CLAUDE.md` | The rules Claude follows in this folder |
| `screenshots\` | Your pictures. Never uploaded |
| `.env` | Your settings. Never uploaded |

## When it does not work

| You see | Do |
|---|---|
| `ML_STORE is empty` | Run `notepad .env` and write your store name |
| `no menu at https://...menu.live` | The store name is wrong, or the store has no published menu |
| `is not a demo store, so the kit will not place an order` | Check the store name. If you mean it, set `ML_ALLOW_ORDERS=yes` |
| `this store confirms orders by an e-mail code` | Turn the e-mail code check off on your store. An optional e-mail field is fine; the flow leaves it empty |
| `That phone number is not valid` | Your store is not in Ireland: set `ML_PHONE` in `.env` to a number valid in its country |
| The live browser does not open | It uses Microsoft Edge. In `.mcp.json` change `msedge` to `chrome` if you only have Chrome |
| Anything else | Ask Claude: *the last run failed, what happened?* |

## Limits

- It automates the Menu.Live storefront only. Nothing on the OrderWire side is automated.
- Collection orders only: no delivery, no online payment.
- Phone-sized browser only.
- A store accepts at most 20 orders a minute from one address.

## Licence

MIT. See `LICENSE`.
