'use client';
import { load } from '@cashfreepayments/cashfree-js';

let checkout: ReturnType<typeof load> | undefined;

/** Initialize checkout only after an explicit browser action, with retry on failure. */
export async function getCashfree() {
  if (typeof window === 'undefined') throw new Error('Checkout is only available in the browser.');
  checkout ??= load({ mode: 'production' });
  try {
    const client = await checkout;
    if (!client) throw new Error('Could not load checkout. Please try again.');
    return client;
  } catch (error) { checkout = undefined; throw error; }
}
