
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getUserProfile, getUserInvestment, requestWithdrawal } from '../services/api';
import { UserProfile, Investment } from '../types';
import Spinner from '../components/Spinner';
import { PLANS } from '../constants';
import InvestmentPlanCard from '../components/InvestmentPlanCard';
import CopyButton from '../components/CopyButton';

const DashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [investment, setInvestment] = useState<Investment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [withdrawalAmount, setWithdrawalAmount] = useState('');

  const fetchData = useCallback(async () => {
    if (currentUser) {
      try {
        setLoading(true);
        const profile = await getUserProfile(currentUser.uid);
        setUserProfile(profile);
        if (profile) {
            const currentInvestment = await getUserInvestment(currentUser.uid);
            setInvestment(currentInvestment);
        }
      } catch (err) {
        setError('Failed to fetch user data.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  }, [currentUser]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleWithdrawalRequest = async () => {
    const amount = parseFloat(withdrawalAmount);
    if (currentUser && userProfile && amount > 0 && amount <= userProfile.balance) {
      try {
        await requestWithdrawal(currentUser.uid, amount);
        alert('Withdrawal request submitted!');
        setWithdrawalAmount('');
        fetchData(); // Refresh data
      } catch (err) {
        alert('Failed to submit withdrawal request.');
      }
    } else {
      alert('Invalid withdrawal amount or insufficient balance.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return <div className="text-center text-red-500">{error}</div>;
  }

  const investmentAmount = investment?.amount || 0;
  const referralEarnings = userProfile?.balance || 0;
  const totalBalance = investmentAmount + referralEarnings;
  const yearlyPlan = PLANS.find(p => p.id === 'yearly');
  const potentialYearlyEarning = investment?.plan === 'Yearly' && yearlyPlan ? investment.amount * (yearlyPlan.earningPercentage! / 100) : 0;

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold">Welcome, {userProfile?.name}!</h1>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Balance" value={`$${totalBalance.toFixed(2)}`} />
        <StatCard title="Active Investment" value={`$${investmentAmount.toFixed(2)}`} />
        <StatCard title="Referral Earnings" value={`$${referralEarnings.toFixed(2)}`} />
        <StatCard title="Potential Yearly Bonus" value={`$${potentialYearlyEarning.toFixed(2)}`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Investment Details */}
        <div className="lg:col-span-1 bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700 space-y-4">
          <h2 className="text-2xl font-bold text-cyan-400">Investment Status</h2>
          {investment ? (
            <div>
              <p><strong>Plan:</strong> <span className="capitalize">{investment.plan}</span></p>
              <p><strong>Status:</strong> <span className="capitalize text-green-400">{investment.status}</span></p>
              <p><strong>Start Date:</strong> {new Date(investment.startDate.seconds * 1000).toLocaleDateString()}</p>
              <p><strong>End Date:</strong> {new Date(investment.endDate.seconds * 1000).toLocaleDateString()}</p>
            </div>
          ) : (
            <p>You have no active investments. Choose a plan to get started!</p>
          )}
        </div>

        {/* Referral System */}
        <div className="lg:col-span-2 bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700 space-y-4">
          <h2 className="text-2xl font-bold text-cyan-400">Referral System</h2>
          <p>Earn 5% commission on every investment made by users who sign up with your link.</p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <input type="text" readOnly value={userProfile?.referralLink} className="w-full flex-grow p-2 bg-gray-700 border border-gray-600 rounded-md"/>
            <CopyButton textToCopy={userProfile?.referralLink || ''} />
          </div>
        </div>
      </div>
      
      {/* Withdrawal Section */}
      <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-700">
        <h2 className="text-2xl font-bold text-cyan-400">Withdraw Earnings</h2>
        <p className="text-gray-400 mb-4">You can request to withdraw your referral earnings. Your current withdrawable balance is ${referralEarnings.toFixed(2)}.</p>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <input 
            type="number" 
            value={withdrawalAmount} 
            onChange={(e) => setWithdrawalAmount(e.target.value)}
            placeholder="Amount" 
            className="w-full sm:w-auto flex-grow p-2 bg-gray-700 border border-gray-600 rounded-md"
            max={referralEarnings}
            min="1"
          />
          <button 
            onClick={handleWithdrawalRequest} 
            className="w-full sm:w-auto px-6 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition"
            disabled={!withdrawalAmount || parseFloat(withdrawalAmount) <= 0 || parseFloat(withdrawalAmount) > referralEarnings}
          >
            Request Withdrawal
          </button>
        </div>
      </div>

      {/* Investment Plans */}
      <div>
        <h2 className="text-3xl font-bold mb-6 text-center">Investment Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {PLANS.map(plan => (
            <InvestmentPlanCard 
              key={plan.id} 
              plan={plan}
              userProfile={userProfile}
              hasActiveInvestment={!!investment} 
              onSuccessfulInvestment={fetchData} 
            />
          ))}
        </div>
      </div>
    </div>
  );
};


const StatCard: React.FC<{title: string, value: string}> = ({title, value}) => (
  <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
    <h3 className="text-gray-400 text-sm font-medium">{title}</h3>
    <p className="text-3xl font-bold text-white">{value}</p>
  </div>
);

export default DashboardPage;
