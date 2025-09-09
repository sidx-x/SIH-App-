import { useState } from 'react';
import { ArrowLeft, Mail, Key, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { attendanceAPI } from '../utils/supabase/client';
import { toast } from 'sonner@2.0.3';

interface ForgotPasswordProps {
  onBack: () => void;
}

export function ForgotPassword({ onBack }: ForgotPasswordProps) {
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleRequestReset = async () => {
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await attendanceAPI.forgotPassword(email);
      
      if (result.success) {
        setSuccess(true);
        
        // For demo purposes, show the reset token
        if (result.resetToken) {
          setResetToken(result.resetToken);
          toast.success('Reset link generated!', {
            description: 'For demo: The reset token has been auto-filled below',
            duration: 5000
          });
          setTimeout(() => {
            setStep('reset');
            setSuccess(false);
          }, 2000);
        } else {
          toast.success('Reset link sent!', {
            description: 'Check your email for the reset link',
            duration: 5000
          });
        }
      }
    } catch (error: any) {
      setError(error.message || 'Failed to send reset email. Please try again.');
      toast.error('Failed to send reset email', {
        description: error.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!resetToken.trim()) {
      setError('Please enter the reset token from your email');
      return;
    }

    if (!newPassword) {
      setError('Please enter a new password');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await attendanceAPI.resetPassword(resetToken, newPassword);
      
      if (result.success) {
        setSuccess(true);
        toast.success('Password reset successful!', {
          description: 'You can now login with your new password',
          duration: 5000
        });
        
        setTimeout(() => {
          onBack();
        }, 2000);
      }
    } catch (error: any) {
      setError(error.message || 'Failed to reset password. Please try again.');
      toast.error('Password reset failed', {
        description: error.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = () => {
    // Pre-fill with demo credentials
    setEmail('wadherasiddhant@gmail.com');
    toast.info('Demo email filled', {
      description: 'This is a demo account for testing'
    });
  };

  if (step === 'request') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={onBack}
                className="rounded-full p-2"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-2xl flex items-center justify-center">
                  <Key className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <CardTitle>Forgot Password</CardTitle>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Enter your email address and we'll send you a link to reset your password.
            </p>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Reset link has been sent to your email address.
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  disabled={isLoading}
                />
              </div>
            </div>

            <Button
              onClick={handleRequestReset}
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending Reset Link...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4 mr-2" />
                  Send Reset Link
                </>
              )}
            </Button>

            {/* Demo section */}
            <div className="border-t pt-4 mt-6">
              <p className="text-xs text-center text-gray-500 dark:text-gray-400 mb-3">
                Demo Mode
              </p>
              <Button
                variant="outline"
                onClick={handleDemoLogin}
                className="w-full text-sm"
              >
                Use Demo Account
              </Button>
            </div>

            <div className="text-center">
              <Button
                variant="link"
                onClick={onBack}
                className="text-sm"
              >
                Back to Login
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep('request')}
              className="rounded-full p-2"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-2xl flex items-center justify-center">
                <Key className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle>Reset Password</CardTitle>
            </div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Enter the reset token from your email and create a new password.
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Password reset successful! Redirecting to login...
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="resetToken">Reset Token</Label>
            <Input
              id="resetToken"
              type="text"
              placeholder="Enter reset token from email"
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
              disabled={isLoading}
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Check your email for the reset token
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword">New Password</Label>
            <Input
              id="newPassword"
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm New Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <Button
            onClick={handleResetPassword}
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Resetting Password...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Reset Password
              </>
            )}
          </Button>

          <div className="text-center">
            <Button
              variant="link"
              onClick={onBack}
              className="text-sm"
            >
              Back to Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}