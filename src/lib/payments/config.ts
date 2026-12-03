export interface CreditPack {
  id: string;
  name: string;
  credits: number;
  priceInCents: number;
  polarProductId?: string;
  stripePriceId?: string;
}

export const CREDIT_PACKS: CreditPack[] = [
  {
    id: 'pack-starter',
    name: 'Starter Pack',
    credits: 100,
    priceInCents: 1000
  },
  {
    id: 'pack-pro',
    name: 'Pro Pack',
    credits: 500,
    priceInCents: 4000
  },
  {
    id: 'pack-scale',
    name: 'Scale Pack',
    credits: 2000,
    priceInCents: 12000
  }
];
