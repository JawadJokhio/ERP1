import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, ShieldCheck, KeyRound, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';
import { useForgotPasswordMutation, useVerifyOTPMutation, useResetPasswordMutation } from '../../store/api/authApiSlice';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import PasswordStrengthBar from '../../components/ui/PasswordStrengthBar';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: Reset
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [timer, setTimer] = useState(0);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [forgotPassword, { isLoading: isEmailLoading }] = useForgotPasswordMutation();
  const [verifyOTP, { isLoading: isOTPLoading }] = useVerifyOTPMutation();
  const [resetPassword, { isLoading: isResetLoading }] = useResetPasswordMutation();

  const navigate = useNavigate();

  // Timer logic for Resend OTP
  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email) {
      setError('Please provide your email.');
      return;
    }

    try {
      await forgotPassword({ email }).unwrap();
      setSuccessMsg('OTP has been sent to your email. Please check inbox and spam folder.');
      setStep(2);
      setTimer(60);
    } catch (err) {
      setError(err?.data?.message || 'Failed to send OTP.');
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');

    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    try {
      await verifyOTP({ email, otp }).unwrap();
      setStep(3);
    } catch (err) {
      setError(err?.data?.message || 'Wrong OTP.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    try {
      await resetPassword({ email, password }).unwrap();
      setStep(4); // Success state
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err?.data?.message || 'Failed to reset password.');
    }
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="mb-6">
              <h2 className="text-2xl font-black text-slate-900 mb-2">Forgot Password?</h2>
              <p className="text-slate-500 font-medium">Enter your email and we'll send you an OTP to reset your password.</p>
            </div>
            <form onSubmit={handleSendOTP}>
              <Input
                label="Corporate Email"
                id="email"
                type="email"
                placeholder="name@zenithflowtech.com"
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={error}
              />
              <Button type="submit" className="w-full mt-4" loading={isEmailLoading}>
                Send OTP
                <Send size={18} className="ml-2" />
              </Button>
            </form>
          </motion.div>
        );
      case 2:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="mb-6">
              <h2 className="text-2xl font-black text-slate-900 mb-2">Verify OTP</h2>
              <p className="text-slate-500 font-medium">Enter the 6-digit code sent to <span className="text-slate-900 font-bold">{email}</span></p>
            </div>
            <form onSubmit={handleVerifyOTP}>
              <Input
                label="OTP Code"
                id="otp"
                type="text"
                maxLength={6}
                placeholder="000000"
                icon={ShieldCheck}
                value={otp}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  if (val.length <= 6) setOtp(val);
                }}
                error={error}
              />
              <div className="flex flex-col gap-4 mt-6">
                <Button type="submit" className="w-full" loading={isOTPLoading}>
                  Verify OTP
                </Button>
                <button
                  type="button"
                  disabled={timer > 0}
                  onClick={handleSendOTP}
                  className={`text-sm font-bold transition-colors ${timer > 0 ? 'text-slate-400 cursor-not-allowed' : 'text-primary-600 hover:text-primary-700'}`}
                >
                  {timer > 0 ? `Resend OTP in ${timer}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          </motion.div>
        );
      case 3:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="mb-6">
              <h2 className="text-2xl font-black text-slate-900 mb-2">Reset Password</h2>
              <p className="text-slate-500 font-medium">Create a strong new password for your account.</p>
            </div>
            <form onSubmit={handleResetPassword}>
              <Input
                label="New Password"
                id="password"
                type="password"
                placeholder="••••••••"
                icon={KeyRound}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <PasswordStrengthBar password={password} />
              <Input
                label="Confirm New Password"
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                icon={KeyRound}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={error}
              />
              <Button type="submit" className="w-full mt-6" loading={isResetLoading}>
                Update Password
              </Button>
            </form>
          </motion.div>
        );
      case 4:
        return (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 text-green-600 mb-6">
              <CheckCircle2 size={48} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Password Updated!</h2>
            <p className="text-slate-500 font-medium mb-8">Your password has been reset successfully. Redirecting you to login...</p>
            <Button onClick={() => navigate('/login')} variant="secondary" className="w-full">
              Go to Login Now
            </Button>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-primary-50">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <Link to="/login" className="inline-flex items-center text-sm font-bold text-slate-500 hover:text-primary-600 transition-colors group">
            <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Login
          </Link>
        </div>

        <div className="glass-card p-8">
          {successMsg && step === 2 && (
             <div className="mb-6 p-3 rounded-xl bg-green-50 border border-green-100 text-green-600 text-[11px] font-bold">
                {successMsg}
             </div>
          )}
          {renderStep()}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
