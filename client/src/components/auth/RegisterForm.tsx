import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { registerUser } from '../../api/authApi';
import { ShadButton } from '../shadcn/button';
import { ShadInput } from '../shadcn/input';
import { Mail, Lock, ArrowRight, Rocket } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RegisterForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      const data = await registerUser(email, password);
      login(data.token, data.user);
      toast.success('Account created successfully!');
      navigate('/board');
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left branding panel */}
      <div className="hidden w-1/2 flex-col items-center justify-center bg-slate-50 px-16 lg:flex dark:bg-slate-900">
        <div className="w-full max-w-md animate-slide-in-left">
          <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
            <Rocket className="h-7 w-7 text-slate-700 dark:text-slate-300" />
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Your Pipeline,
          </h1>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-400 dark:text-slate-500">
            Starts Here.
          </h1>

          <p className="mt-6 text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">
            Centralize job tracking, move cards across your pipeline, and generate role-specific resume bullets instantly. Built for focused job seekers.
          </p>

          <div className="mt-12 flex gap-12">
            <div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">100%</p>
              <p className="text-sm text-slate-400 dark:text-slate-500">Free to use</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">AI</p>
              <p className="text-sm text-slate-400 dark:text-slate-500">Resume bullets</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex w-full flex-col items-center justify-center bg-white px-6 lg:w-1/2 dark:bg-slate-950">
        <div className="w-full max-w-sm animate-fade-in-up">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Create your account</h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Start tracking applications in one place.
          </p>

          <div className="mt-8 space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <ShadInput
                label="Work Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                icon={<Mail className="h-4 w-4" />}
                required
              />
              <ShadInput
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 characters"
                icon={<Lock className="h-4 w-4" />}
                required
                minLength={8}
              />
              <ShadInput
                label="Confirm Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                icon={<Lock className="h-4 w-4" />}
                required
                minLength={8}
              />
              <ShadButton type="submit" className="w-full h-11" isLoading={isLoading}>
                Create Account
                <ArrowRight className="h-4 w-4" />
              </ShadButton>
            </form>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-slate-900 hover:underline dark:text-white">
              Sign in
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}
