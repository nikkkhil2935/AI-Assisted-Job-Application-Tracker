import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { loginUser } from '../../api/authApi';
import { ShadButton } from '../shadcn/button';
import { ShadInput } from '../shadcn/input';
import { Mail, Lock, ArrowRight, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      const data = await loginUser(email, password);
      login(data.token, data.user);
      toast.success('Welcome back!');
      navigate('/board');
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed';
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
            <Briefcase className="h-7 w-7 text-slate-700 dark:text-slate-300" />
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Job Tracking,
          </h1>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-400 dark:text-slate-500">
            Elevated by AI.
          </h1>

          <p className="mt-6 text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">
            Pipeline Tracker combines intelligent JD parsing, visual pipeline management, and AI-powered resume suggestions into a single, cohesive workflow for modern job seekers.
          </p>

          <div className="mt-12 flex gap-12">
            <div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">5-stage</p>
              <p className="text-sm text-slate-400 dark:text-slate-500">Visual pipeline</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">AI</p>
              <p className="text-sm text-slate-400 dark:text-slate-500">Smart parsing</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex w-full flex-col items-center justify-center bg-white px-6 lg:w-1/2 dark:bg-slate-950">
        <div className="w-full max-w-sm animate-fade-in-up">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome back</h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Enter your credentials to access your workspace.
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
                placeholder="Enter your password"
                icon={<Lock className="h-4 w-4" />}
                required
                minLength={8}
              />
              <ShadButton type="submit" className="w-full h-11" isLoading={isLoading}>
                Sign in
                <ArrowRight className="h-4 w-4" />
              </ShadButton>
            </form>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-slate-900 hover:underline dark:text-white">
              Sign up
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}
