
import { InvestmentPlan } from './types';

export const PLANS: InvestmentPlan[] = [
  {
    id: 'monthly',
    name: 'Monthly Plan',
    price: 10,
    durationMonths: 1,
    description: 'A great starting point for short-term growth.',
  },
  {
    id: 'five-month',
    name: 'Five-Month Plan',
    price: 40,
    durationMonths: 5,
    description: 'Best value for medium-term investment strategies.',
  },
  {
    id: 'yearly',
    name: 'Yearly Plan',
    price: 100,
    durationMonths: 12,
    description: 'Maximize your returns with our long-term plan.',
    commissionEligible: true,
    earningPercentage: 10,
  },
];

export const PAYPAL_CLIENT_ID = "YOUR_PAYPAL_CLIENT_ID";
