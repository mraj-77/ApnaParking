import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load existing logged-in user
    useEffect(() => {
        if (localStorage.getItem('fms_token')) {
            api.get('/auth/me')
                .then(r => setUser(r.data.user))
                .catch(() => {
                    localStorage.removeItem('fms_token');
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    // Login
    const login = async credentials => {
        const { data } = await api.post('/auth/login', credentials);

        localStorage.setItem('fms_token', data.token);
        setUser(data.user);

        return data.user;
    };

    // Register: account creation does not log the user in
    const register = async payload => {
        const { data } = await api.post('/auth/register', payload);

        return data;
    };

    // Update logged-in user data
    const updateUser = updatedUser => {
        setUser(current => ({
            ...current,
            ...updatedUser
        }));
    };

    // Logout
    const logout = () => {
        localStorage.removeItem('fms_token');
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout, updateUser }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);