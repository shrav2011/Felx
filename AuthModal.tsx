
import React, { useState } from 'react';
import { LoadingSpinner } from './icons';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onSignup: (name: string, email: string, password: string) => Promise<void>;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin, onSignup }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    // Reset form state on close
    setError(null);
    setIsLoading(false);
    setName('');
    setEmail('');
    setPassword('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      if (isLoginView) {
        await onLogin(email, password);
      } else {
        await onSignup(name, email, password);
      }
      handleClose();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleView = () => {
    setIsLoginView(!isLoginView);
    setError(null);
    // Clear fields on view toggle for better UX
    setName('');
    setEmail('');
    setPassword('');
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={handleClose}>
      <div className="bg-light-surface dark:bg-dark-surface rounded-lg shadow-xl p-8 w-full max-w-sm m-4 text-light-text dark:text-dark-text animate-fade-in-up" onClick={e => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-2 text-center text-light-primary dark:text-dark-primary">
          {isLoginView ? 'Welcome Back!' : 'Create an Account'}
        </h2>
        <p className="text-center text-light-text-secondary dark:text-dark-text-secondary mb-6">
          {isLoginView ? 'Log in to continue to Flex.' : 'Sign up to start your journey.'}
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLoginView && (
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="name">Name</label>
              <input 
                id="name"
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                required 
                className="w-full px-3 py-2 text-sm rounded-md bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="email">Email Address</label>
            <input 
              id="email"
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              required 
              autoComplete="email"
              className="w-full px-3 py-2 text-sm rounded-md bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="password">Password</label>
            <input 
              id="password"
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={isLoginView ? "current-password" : "new-password"}
              className="w-full px-3 py-2 text-sm rounded-md bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button 
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center items-center px-4 py-2.5 text-sm font-semibold rounded-md bg-light-primary dark:bg-dark-primary text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
          >
            {isLoading ? <LoadingSpinner /> : (isLoginView ? 'Log In' : 'Sign Up')}
          </button>
        </form>

        <p className="text-center text-sm mt-6">
          {isLoginView ? "Don't have an account? " : "Already have an account? "}
          <button onClick={toggleView} className="font-semibold text-light-primary dark:text-dark-primary hover:underline">
            {isLoginView ? 'Sign Up' : 'Log In'}
          </button>
        </p>
      </div>
       <style>{`
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default AuthModal;