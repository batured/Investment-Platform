
import React, { useState } from 'react';
import { InvestmentPlan, UserProfile } from '../types';
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { createInvestmentAndHandleReferral } from '../services/api';
import { PAYPAL_CLIENT_ID } from '../constants';
import { useAuth } from '../contexts/AuthContext';

interface InvestmentPlanCardProps {
  plan: InvestmentPlan;
  userProfile: UserProfile | null;
  hasActiveInvestment: boolean;
  onSuccessfulInvestment: () => void;
}

const InvestmentPlanCard: React.FC<InvestmentPlanCardProps> = ({ plan, userProfile, hasActiveInvestment, onSuccessfulInvestment }) => {
  const [error, setError] = useState<string | null>(null);
  const { currentUser } = useAuth();

  const handleCreateOrder = (data: Record<string, unknown>, actions: any) => {
    return actions.order.create({
      purchase_units: [
        {
          description: `AI SmartInvest - ${plan.name}`,
          amount: {
            value: plan.price.toString(),
          },
        },
      ],
    });
  };

  const handleApprove = async (data: any, actions: any) => {
    try {
      setError(null);
      await actions.order.capture();
      if (currentUser) {
        await createInvestmentAndHandleReferral(currentUser.uid, plan, userProfile?.referrerId);
        onSuccessfulInvestment();
        alert('Payment successful and investment activated!');
      } else {
        throw new Error("User not logged in.");
      }
    } catch (err) {
      console.error(err);
      setError('Payment failed or was cancelled. Please try again.');
    }
  };

  const handleError = (err: any) => {
    console.error('PayPal Error:', err);
    setError('An error occurred with the PayPal payment. Please check your details and try again.');
  };
  
  return (
    <div className="bg-gray-800 rounded-lg shadow-xl p-6 flex flex-col transform hover:scale-105 transition-transform duration-300 border border-gray-700">
      <h3 className="text-2xl font-bold text-cyan-400">{plan.name}</h3>
      <p className="text-4xl font-extrabold my-4">${plan.price}<span className="text-lg font-normal text-gray-400">/{plan.durationMonths === 1 ? 'mo' : `${plan.durationMonths} mos`}</span></p>
      <p className="text-gray-400 mb-6 flex-grow">{plan.description}</p>
      {plan.earningPercentage && (
        <p className="text-green-400 font-semibold mb-6">Earn {plan.earningPercentage}% after 1 year</p>
      )}

      {error && <div className="text-red-400 mb-4">{error}</div>}

      {hasActiveInvestment ? (
        <div className="mt-auto text-center py-2 px-4 rounded-md bg-gray-700 text-gray-400">
          Plan Active
        </div>
      ) : (
        <div className="mt-auto">
          <PayPalScriptProvider options={{ "client-id": PAYPAL_CLIENT_ID, currency: "USD" }}>
            <PayPalButtons
              style={{ layout: "vertical", color: "blue", shape: "rect", label: "pay" }}
              createOrder={handleCreateOrder}
              onApprove={handleApprove}
              onError={handleError}
            />
          </PayPalScriptProvider>
        </div>
      )}
    </div>
  );
};

export default InvestmentPlanCard;
