import { settings } from './settings';

export interface Customer { name: string; phone: string }

/**
 * Invented customers for an Irish demo store. OrderWire tells customers apart by PHONE NUMBER,
 * not by name: two orders with one phone are one customer on the till, whatever names they
 * carry. So each of these has a number of its own. The numbers are made up, shaped like Irish
 * mobiles because the store checks the number is valid for its country.
 */
export const customers: Customer[] = [
  { name: 'Orla Brennan', phone: '+353 87 550 1201' },
  { name: 'Cathal Nolan', phone: '+353 86 550 1202' },
  { name: 'Maeve Gallagher', phone: '+353 85 550 1203' },
  { name: 'Eoin Farrell', phone: '+353 83 550 1204' },
  { name: 'Sinéad Kavanagh', phone: '+353 89 550 1205' },
  { name: 'Tadhg Moran', phone: '+353 87 550 1206' },
  { name: 'Róisín Healy', phone: '+353 86 550 1207' },
  { name: 'Fionn Duffy', phone: '+353 85 550 1208' },
  { name: 'Aisling Power', phone: '+353 83 550 1209' },
  { name: 'Conor Maguire', phone: '+353 89 550 1210' },
  { name: 'Clodagh Whelan', phone: '+353 87 550 1211' },
  { name: 'Oisín Regan', phone: '+353 86 550 1212' },
];

const anyOf = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** A made-up Irish mobile number nobody in the list has: a customer the till has not seen. */
export function newPhone(): string {
  const digits = String(Math.floor(Math.random() * 10_000_000)).padStart(7, '0');
  return `+353 ${anyOf(['83', '85', '86', '87', '89'])} ${digits.slice(0, 3)} ${digits.slice(3)}`;
}

/**
 * The customer for this run, from ML_CUSTOMER in .env:
 *   random (or empty)  one of the list, a different one each run
 *   1 to 12            that one from the list, so the orders pile up under one customer
 *   new                a name from the list with a brand-new phone: a new customer every run
 * ML_PHONE, when set, replaces the phone (for a store outside Ireland).
 */
export function pickCustomer(): Customer {
  const choice = settings.customer.toLowerCase();
  let customer: Customer;
  if (choice === 'new') customer = { name: anyOf(customers).name, phone: newPhone() };
  else if (/^\d+$/.test(choice)) {
    const picked = customers[Number(choice) - 1];
    if (!picked) throw new Error(`ML_CUSTOMER=${choice}: the list has customers 1 to ${customers.length}.`);
    customer = picked;
  } else if (choice === '' || choice === 'random') customer = anyOf(customers);
  else throw new Error(`ML_CUSTOMER="${settings.customer}" is not understood. Use random, new, or a number from 1 to ${customers.length}.`);
  return settings.phone ? { ...customer, phone: settings.phone } : customer;
}
