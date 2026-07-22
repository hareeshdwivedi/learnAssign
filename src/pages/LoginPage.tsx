import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { login } from '../api/auth';
import { getErrorMessage } from '../api/client';
import { useAuthStore } from '../store/authStore';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Logo } from '../components/brand/Logo';
import { LoginIllustration } from '../components/brand/LoginIllustration';

const loginSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showResetHint, setShowResetHint] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      userId: 'vedant-admin',
      password: 'vedant123',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      setApiError('');
      const response = await login(values);
      if (response.status === 'success') {
        setAuth(response.data.token, response.data.user);
        navigate('/dashboard');
      } else {
        setApiError(response.message);
      }
    } catch (error) {
      setApiError(getErrorMessage(error, 'Login failed. Please check your credentials.'));
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="relative hidden items-center justify-center bg-[#f3f6fc] p-12 lg:flex">
        <LoginIllustration />
      </div>

      <div className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm">
          <Logo className="mb-10" />

          <h1 className="text-2xl font-bold text-slate-900">Login</h1>
          <p className="mt-1 text-sm text-slate-500">Use your company provided login credentials</p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
            <Input
              label="User ID"
              placeholder="Enter User ID"
              error={errors.userId?.message}
              {...register('userId')}
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter Password"
                error={errors.password?.message}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-[38px] rounded-lg p-1 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowResetHint((value) => !value)}
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
              aria-expanded={showResetHint}
            >
              Forgot password?
            </button>

            {showResetHint && (
              <Alert variant="info">
                Password resets are managed by your administrator. Please contact your team lead to
                regain access.
              </Alert>
            )}

            {apiError && <Alert variant="error">{apiError}</Alert>}

            <Button type="submit" className="w-full" loading={isSubmitting}>
              Login
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
