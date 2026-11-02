/** Server-owned product grants; never take prices, plans, or credits from a client. */
export const TOPUP_CREDITS: Record<string, number> = {
  pdt_T7aka1lSsnl94HjzUY3bR: 30, pdt_DFN298osBMM2oMGyXBDXq: 70,
  pdt_G4UijxWRs5wgUT0IjucdW: 110, pdt_zp4eoauiLFpgLvSzHHPSf: 230,
  pdt_QOYZeqkult7DNlBjRTKs2: 390, pdt_E4KnSMHV4IsXic8CEH8pY: 800,
};
export const SUBSCRIPTION_PRODUCTS: Record<string, { credits: number; plan: string }> = {
  pdt_29gaEK10xqxVdT4jPDPJY: { credits: 50, plan: 'Basic' },
  pdt_jC8Dlk43ygEva1ZEy6Rjx: { credits: 170, plan: 'Plus' },
  pdt_Oeircq7YmGIC1FjGlOjuM: { credits: 530, plan: 'Pro' },
  pdt_d8QqZSJZlqMBI8Yz4s72E: { credits: 600, plan: 'Basic' },
  pdt_H5JH9GRMVLL7bJJUlT894: { credits: 2040, plan: 'Plus' },
  pdt_RQFlsEURFBhr8XBqfIydH: { credits: 6360, plan: 'Pro' },
};
export const INDIA_PRODUCTS: Record<string, { credits: number; amount: number; plan: string }> = {
  prod_Ft4WKaxpswNuKvib0qApC: { credits: 100, amount: 999, plan: 'Basic' },
  prod_5WNtnHvbBJfYDPc1UqcdFg: { credits: 200, amount: 1999, plan: 'Plus' },
  prod_2dMAyU00glhtpHLDwlAmzZ: { credits: 500, amount: 4999, plan: 'Pro' },
};
