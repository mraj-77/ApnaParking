import { createContext, useContext, useEffect, useState } from 'react';
import {
    onAuthStateChanged,
    signOut,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification,
    sendPasswordResetEmail
} from 'firebase/auth';
import { auth } from '../firebase';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load existing logged-in user
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async currentUser => {
            if (!currentUser) {
                setUser(null);
                setLoading(false);
                return;
            }

            try {
                await currentUser.reload();

                if (!currentUser.emailVerified) {
                    setUser(null);
                    setLoading(false);
                    return;
                }

                const { data } = await api.get('/auth/me');
                setUser(data.user);

            } catch (error) {
                console.error('Firebase session error:', error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        });

        return () => unsubscribe();
    }, []);

    // Login
    const login = async credentials => {
        const { user: firebaseUser } = await signInWithEmailAndPassword(
            auth,
            credentials.email.trim().toLowerCase(),
            credentials.password
        );

        await firebaseUser.reload();

        if (!firebaseUser.emailVerified) {
            await sendEmailVerification(firebaseUser);
            await signOut(auth);

            throw new Error(
                'Please verify your email first. A new verification email has been sent.'
            );
        }

        const pendingProfile = JSON.parse(
            localStorage.getItem('fms_pending_profile') || 'null'
        );

        const profile = pendingProfile || {
            name: firebaseUser.displayName ||
                firebaseUser.email.split('@')[0],
            accountType: 'DRIVER'
        };

        const { data } = await api.post('/auth/sync', profile);

        localStorage.removeItem('fms_pending_profile');
        setUser(data.user);

        return data.user;
    };

    // Register: account creation does not log the user in
    const register = async payload => {
        const profile = {
            name: payload.name,
            phone: payload.phone || '',
            accountType: payload.accountType || 'DRIVER',
            businessName: payload.businessName || ''
        };

        localStorage.setItem(
            'fms_pending_profile',
            JSON.stringify(profile)
        );

        try {
            const { user } = await createUserWithEmailAndPassword(
                auth,
                payload.email.trim().toLowerCase(),
                payload.password
            );

            await sendEmailVerification(user);

            return {
                message: 'Verification email sent. Please verify your email before logging in.'
            };

        } catch (error) {
            localStorage.removeItem('fms_pending_profile');
            throw error;
        }
    };
    // reset password
    const resetPassword = async email => {
        await sendPasswordResetEmail(
            auth,
            email.trim().toLowerCase()
        );

        return {
            message: 'Password reset link has been sent to your email.'
        };
    };

    // Update logged-in user data
    const updateUser = updatedUser => {
        setUser(current => ({
            ...current,
            ...updatedUser
        }));
    };

    // Logout
    const logout = async () => {
        await signOut(auth);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                resetPassword,
                logout,
                updateUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);