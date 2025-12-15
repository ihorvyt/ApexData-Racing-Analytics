import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../App';
import { api } from '../services/api';
import { Button, Input, Card } from '../components/UI';
import { Activity } from 'lucide-react';

interface AuthPageProps {
  type: 'login' | 'register';
}

const AuthPage: React.FC<AuthPageProps> = ({ type }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [country, setCountry] = useState('UA');
  const [age, setAge] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (type === 'login') {
        const response = await api.login({ email, password });
        login(response);
        navigate('/');
      } else {
        await api.register({
          email,
          password,
          nickname: nickname || undefined,
          country: country || undefined,
          age: age ? parseInt(age) : undefined
        });
        const response = await api.login({ email, password });
        login(response);
        navigate('/');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-red-900/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="mb-8 text-center z-10">
        <div className="flex justify-center mb-4">
          <div className="bg-red-600 p-3 rounded-2xl shadow-lg shadow-red-900/50">
            <Activity className="h-10 w-10 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-white tracking-tight">Apex<span className="text-red-500">Data</span></h1>
        <p className="text-slate-400 mt-2">Professional Sim Racing Telemetry Analysis</p>
      </div>

      <Card className="w-full max-w-md z-10 !border-slate-800 !bg-slate-900/80 !backdrop-blur-xl">
        <h2 className="text-xl font-semibold text-white mb-6 border-b border-slate-800 pb-4">
          {type === 'login' ? 'Sign in to your account' : 'Create a new profile'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {type === 'register' && (
            <>
              <Input
                label="Nickname (Optional)"
                placeholder="SpeedRacer"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Country"
                  placeholder="e.g. UA"
                  maxLength={2}
                  value={country}
                  onChange={(e) => setCountry(e.target.value.toUpperCase())}
                />
                <Input
                  label="Age"
                  type="number"
                  placeholder="25"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
            </>
          )}

          <Input
            label="Email Address"
            type="email"
            required
            placeholder="racer@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && (
            <div className="p-3 bg-red-900/20 border border-red-900/50 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full py-3" isLoading={loading}>
            {type === 'login' ? 'Sign In' : 'Create Account'}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-800 text-center">
          <p className="text-sm text-slate-400">
            {type === 'login' ? "Don't have an account yet?" : "Already have an account?"}{' '}
            <Link
              to={type === 'login' ? '/register' : '/login'}
              className="font-medium text-red-400 hover:text-red-300 transition-colors"
            >
              {type === 'login' ? 'Register now' : 'Sign in'}
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default AuthPage;