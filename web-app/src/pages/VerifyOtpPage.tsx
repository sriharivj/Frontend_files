import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { OtpInput } from '../components/OtpInput';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/apiClient';
import { useToast } from '../store/ToastContext';

interface RegisterState {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export const VerifyOtpPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const state = location.state as RegisterState | null;
  const [otp, setOtp] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(300); // 5 minutes matching Android CountDownTimer
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!state?.email) {
      navigate('/register', { replace: true });
    }
  }, [state, navigate]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleResend = async () => {
    if (!state?.email) return;
    setResending(true);
    setError('');
    try {
      await authService.sendEmailOtp({ email: state.email });
      setSecondsLeft(300);
      showToast('A new OTP has been sent to your email.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to resend OTP.'), 'error');
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state) return;
    setError('');

    if (otp.length !== 6) {
      setError('Please enter the 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      // 1. Verify OTP
      await authService.verifyEmailOtp({ email: state.email, otp });
      // 2. Register user
      await authService.register({ email: state.email, password: state.password });
      // 3. Save profile details
      await authService.saveProfile({
        email: state.email,
        fullName: state.fullName,
        phoneNumber: state.phone,
        profilePhoto: null,
      });

      showToast('Registration complete! Please log in.', 'success');
      navigate('/login', { replace: true });
    } catch (err) {
      const msg = extractErrorMessage(err, 'OTP verification failed.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Card className="p-6 sm:p-8">
        <Link to="/register" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-4">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-[#3F51B5]">
            <MailCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Verify Your Email</h2>
            <p className="text-xs text-slate-500">{state?.email}</p>
          </div>
        </div>

        <p className="text-sm text-slate-600 mb-6">
          Enter the 6-digit verification code sent to your email address.
        </p>

        <form onSubmit={handleVerify} className="space-y-5">
          <OtpInput value={otp} onChange={setOtp} disabled={loading} />

          <div className="flex items-center justify-between text-xs">
            <span className={secondsLeft > 0 ? 'text-slate-500' : 'text-red-600 font-medium'}>
              {secondsLeft > 0 ? `Expires in ${formatTime(secondsLeft)}` : 'OTP expired'}
            </span>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="font-semibold text-[#3F51B5] hover:underline disabled:opacity-50 cursor-pointer"
            >
              {resending ? 'Sending...' : 'Resend OTP'}
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <Button type="submit" fullWidth size="lg" loading={loading}>
            Verify &amp; Complete Registration
          </Button>
        </form>
      </Card>
    </AuthLayout>
  );
};
