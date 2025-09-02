
import { useState, useEffect, useCallback } from 'react';
import { User } from '../types';

// In a real app, this would be an API call. Here, we use localStorage as a mock DB.
const USERS_DB_KEY = 'flex-users-db';
const CURRENT_USER_KEY = 'flex-current-user';

// Note: Storing passwords in localStorage is highly insecure. This is for demonstration purposes only.
const getMockUsers = (): (User & { password: string })[] => {
  const users = localStorage.getItem(USERS_DB_KEY);
  return users ? JSON.parse(users) : [];
};

const saveMockUsers = (users: (User & { password: string })[]) => {
  localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
};

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for a logged-in user on initial load
    try {
      const storedUser = localStorage.getItem(CURRENT_USER_KEY);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem(CURRENT_USER_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    const users = getMockUsers();
    const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (foundUser && foundUser.password === password) {
      const userToSave: User = {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        plan: foundUser.plan,
        isAdmin: foundUser.isAdmin
      };
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userToSave));
      setUser(userToSave);
      return userToSave;
    } else {
      throw new Error('Invalid email or password.');
    }
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string): Promise<User> => {
    const users = getMockUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }

    const newUser: User & { password: string } = {
      id: `user-${Date.now()}`,
      name,
      email,
      password, // Insecure! For demo only.
      plan: 'free',
      isAdmin: false
    };

    users.push(newUser);
    saveMockUsers(users);

    // Automatically log in after signup
    const userToSave: User = { id: newUser.id, name: newUser.name, email: newUser.email, plan: newUser.plan, isAdmin: newUser.isAdmin };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userToSave));
    setUser(userToSave);

    return userToSave;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(CURRENT_USER_KEY);
    setUser(null);
  }, []);

  return { user, login, signup, logout, loading };
};
