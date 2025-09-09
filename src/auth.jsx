import React, { useState } from 'react';
import { useApi, registerUser, verifyUser } from './api.js';

// The authentication component handles both registration and verification
const Auth = ({ setIsAuthenticated }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);

  const {
    loading: registerLoading,
    error: registerError,
    execute: register
  } = useApi(registerUser);
  const {
    loading: verifyLoading,
    error: verifyError,
    execute: verify
  } = useApi(verifyUser);

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await register(phoneNumber);
      setIsOtpSent(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      await verify(phoneNumber, otp);
      setIsAuthenticated(true);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md text-gray-900 dark:text-gray-100">
      <h2 className="text-2xl font-bold mb-4 text-center text-blue-600 dark:text-blue-400">
        {isOtpSent ? 'Verify Your Phone Number' : 'Sign In / Register'}
      </h2>
      {!isOtpSent ? (
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label htmlFor="phone" className="block text-sm font-medium">Phone Number</label>
            <input
              type="tel"
              id="phone"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="mt-1 block w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              required
            />
          </div>
          <button
            type="submit"
            disabled={registerLoading}
            className="w-full py-3 rounded-lg bg-blue-500 text-white font-bold text-lg hover:bg-blue-600 transition-colors disabled:bg-gray-400"
          >
            {registerLoading ? 'Sending OTP...' : 'Send OTP'}
          </button>
          {registerError && <p className="text-red-500 text-sm mt-2">{registerError}</p>}
        </form>
      ) : (
        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label htmlFor="otp" className="block text-sm font-medium">OTP</label>
            <input
              type="text"
              id="otp"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="mt-1 block w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              required
            />
          </div>
          <button
            type="submit"
            disabled={verifyLoading}
            className="w-full py-3 rounded-lg bg-green-500 text-white font-bold text-lg hover:bg-green-600 transition-colors disabled:bg-gray-400"
          >
            {verifyLoading ? 'Verifying...' : 'Verify'}
          </button>
          {verifyError && <p className="text-red-500 text-sm mt-2">{verifyError}</p>}
        </form>
      )}
    </div>
  );
};

export default Auth;
