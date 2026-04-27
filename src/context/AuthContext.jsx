import React, { createContext, useContext, useReducer, useEffect } from 'react';

const AuthContext = createContext(null);

const initialState = {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
};

function authReducer(state, action) {
    switch (action.type) {
        case 'LOGIN_SUCCESS':
            return {
                ...state,
                user: action.payload.user,
                token: action.payload.token,
                isAuthenticated: true,
                isLoading: false,
            };
        case 'LOGOUT':
            return { ...initialState, isLoading: false };
        case 'UPDATE_USER':
            return { ...state, user: { ...state.user, ...action.payload } };
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };
        default:
            return state;
    }
}

export function AuthProvider({ children }) {
    const [state, dispatch] = useReducer(authReducer, initialState);

    // Rehydrate from localStorage on mount
    useEffect(() => {
        const token = localStorage.getItem('rh_token');
        const userStr = localStorage.getItem('rh_user');
        if (token && userStr) {
            try {
                const user = JSON.parse(userStr);
                dispatch({ type: 'LOGIN_SUCCESS', payload: { token, user } });
            } catch {
                dispatch({ type: 'SET_LOADING', payload: false });
            }
        } else {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    }, []);

    const login = (user, token) => {
        localStorage.setItem('rh_token', token);
        localStorage.setItem('rh_user', JSON.stringify(user));
        dispatch({ type: 'LOGIN_SUCCESS', payload: { user, token } });
    };

    const logout = () => {
        localStorage.removeItem('rh_token');
        localStorage.removeItem('rh_user');
        dispatch({ type: 'LOGOUT' });
    };

    const updateUser = (updates) => {
        const updated = { ...state.user, ...updates };
        localStorage.setItem('rh_user', JSON.stringify(updated));
        dispatch({ type: 'UPDATE_USER', payload: updates });
    };

    return (
        <AuthContext.Provider value={{ ...state, login, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
