
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, addDoc, query, where, getDocs, serverTimestamp, writeBatch, Timestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile, Investment, InvestmentPlan, WithdrawalRequest } from '../types';

// AUTHENTICATION
export const signUpWithReferral = async (name: string, email: string, password: string, referrerId?: string) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  await updateProfile(user, { displayName: name });

  const userProfile: UserProfile = {
    uid: user.uid,
    name,
    email,
    balance: 0,
    referralLink: `${window.location.origin}${window.location.pathname}#/signup?ref=${user.uid}`,
    referrerId: referrerId,
    createdAt: serverTimestamp() as Timestamp,
  };

  await setDoc(doc(db, 'users', user.uid), userProfile);
};


// FIRESTORE
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as UserProfile;
  }
  return null;
};

export const createInvestmentAndHandleReferral = async (userId: string, plan: InvestmentPlan, referrerId?: string) => {
  const batch = writeBatch(db);

  // 1. Create investment record
  const startDate = new Date();
  const endDate = new Date();
  endDate.setMonth(startDate.getMonth() + plan.durationMonths);

  const investmentData: Omit<Investment, 'id'> = {
    userId,
    plan: plan.name,
    amount: plan.price,
    status: 'active',
    startDate: Timestamp.fromDate(startDate),
    endDate: Timestamp.fromDate(endDate),
    commissionEligible: plan.commissionEligible || false,
  };
  const investmentRef = doc(collection(db, 'investments'));
  batch.set(investmentRef, investmentData);

  // 2. Handle referral if applicable
  if (referrerId) {
    const commission = plan.price * 0.05;
    const referrerRef = doc(db, 'users', referrerId);
    const referrerSnap = await getDoc(referrerRef);

    if (referrerSnap.exists()) {
      const referrerData = referrerSnap.data() as UserProfile;
      const newBalance = (referrerData.balance || 0) + commission;
      batch.update(referrerRef, { balance: newBalance });

      // 3. Log referral transaction
      const referralLogRef = doc(collection(db, 'referrals'));
      batch.set(referralLogRef, {
        referrerId,
        referredUserId: userId,
        commissionEarned: commission,
        investmentAmount: plan.price,
        date: serverTimestamp(),
      });
    }
  }
  
  await batch.commit();
};

export const getUserInvestment = async (userId: string): Promise<Investment | null> => {
  const q = query(collection(db, 'investments'), where('userId', '==', userId), where('status', '==', 'active'));
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    const doc = querySnapshot.docs[0];
    return { id: doc.id, ...doc.data() } as Investment;
  }
  return null;
};

export const requestWithdrawal = async (userId: string, amount: number) => {
    const withdrawalRequest: Omit<WithdrawalRequest, 'id'> = {
        userId,
        amount,
        date: serverTimestamp() as Timestamp,
        status: 'pending'
    };
    await addDoc(collection(db, 'withdrawRequests'), withdrawalRequest);
};
