import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AuthLayout } from '../layouts/AuthLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { OtpInput } from '../components/OtpInput';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/apiClient';
import { useToast } from '../store/ToastContext';

export const ForgotOtpPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const email = (location.state as { email?: string } | null)?.email || '';
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!email) navigate('/forgot-password', { replace: true });
  }, [email, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (otp.length !== 6) {
      setError('Please enter the 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      await authService.forgotPasswordVerifyOtp({ email, otp });
      showToast('OTP verified!', 'success');
      navigate('/reset-password', { state: { email }, replace: true });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Invalid or expired OTP.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Card className="p-6 sm:p-8">
        <Link to="/forgot-password" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-4">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>

        <h2 className="text-2xl font-bold text-slate-900">Verify Reset OTP</h2>
        <p className="mt-1 text-sm text-slate-500 mb-6">Enter the 6-digit OTP sent to {email}.</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <OtpInput value={otp} onChange={setOtp} disabled={loading} />

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <Button type="submit" fullWidth size="lg" loading={loading}>
            Verify OTP
          </Button>
        </form>
      </Card>
    </AuthLayout>
  );
};
