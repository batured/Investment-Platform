
import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage: React.FC = () => {
  return (
    <div className="text-center py-20">
      <h1 className="text-5xl md:text-7xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-600">
        Welcome to AI Smart Investment
      </h1>
      <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-8">
        Harness the power of artificial intelligence to grow your portfolio. Secure, transparent, and profitable investment plans tailored for you.
      </p>
      <div className="flex justify-center space-x-4">
        <Link 
          to="/signup" 
          className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-transform transform hover:scale-105 shadow-lg"
        >
          Get Started
        </Link>
        <Link 
          to="/login" 
          className="px-8 py-3 bg-gray-700 text-white font-semibold rounded-lg hover:bg-gray-600 transition-transform transform hover:scale-105 shadow-lg"
        >
          Login
        </Link>
      </div>
    </div>
  );
};

export default LandingPage;
