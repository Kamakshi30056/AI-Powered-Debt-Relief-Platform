import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser as loginUserAPI, registerUser as registerUserAPI, getProfile } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setToken(null);
  };

  const login = async (credentials) => {
    const response = await loginUserAPI(credentials);
    const receivedToken = response.data.token || response.data.access_token;
    localStorage.setItem('token', receivedToken);
    setToken(receivedToken);

    const profileResponse = await getProfile();
    setUser(profileResponse.data.user || profileResponse.data);

    return response;
  };

  const register = async (data) => {
    const response = await registerUserAPI(data);
    const receivedToken = response.data.token || response.data.access_token;
    localStorage.setItem('token', receivedToken);
    setToken(receivedToken);

    const profileResponse = await getProfile();
    setUser(profileResponse.data.user || profileResponse.data);

    return response;
  };

  useEffect(() => {
    const loadUser = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const profileResponse = await getProfile();
          setUser(profileResponse.data.user || profileResponse.data);
        } catch (error) {
          logout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!token && !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
