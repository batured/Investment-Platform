
import { Timestamp } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  balance: number;
  referralLink: string;
  referrerId?: string;
  createdAt: Timestamp;
}

export interface InvestmentPlan {
  id: string;
  name: string;
  price: number;
  durationMonths: number;
  description: string;
  commissionEligible?: boolean;
  earningPercentage?: number;
}

export interface Investment {
  id?: string;
  userId: string;
  plan: string;
  amount: number;
  status: 'active' | 'expired';
  startDate: Timestamp;
  endDate: Timestamp;
  commissionEligible: boolean;
}

export interface WithdrawalRequest {
  id?: string;
  userId: string;
  amount: number;
  date: Timestamp;
  status: 'pending' | 'completed' | 'rejected';
}
