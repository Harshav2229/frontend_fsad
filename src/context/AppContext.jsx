import React, { createContext, useContext, useEffect, useReducer, useCallback } from 'react';

const AppContext = createContext(null);

const THEME_STORAGE_KEY = 'researchhub-theme';

function getInitialTheme() {
    if (typeof window === 'undefined') {
        return 'dark';
    }

    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (storedTheme === 'light' || storedTheme === 'dark') {
        return storedTheme;
    }

    return 'dark';
}

const initialState = {
    notifications: [],
    globalError: null,
    globalLoading: false,
    themeMode: getInitialTheme(),
};

function appReducer(state, action) {
    switch (action.type) {
        case 'SET_NOTIFICATIONS':
            return { ...state, notifications: action.payload };
        case 'MARK_READ':
            return {
                ...state,
                notifications: state.notifications.map((n) =>
                    n.id === action.payload ? { ...n, read: true } : n
                ),
            };
        case 'MARK_ALL_READ':
            return {
                ...state,
                notifications: state.notifications.map((n) => ({ ...n, read: true })),
            };
        case 'ADD_NOTIFICATION':
            return { ...state, notifications: [action.payload, ...state.notifications] };
        case 'SET_GLOBAL_ERROR':
            return { ...state, globalError: action.payload };
        case 'CLEAR_GLOBAL_ERROR':
            return { ...state, globalError: null };
        case 'SET_GLOBAL_LOADING':
            return { ...state, globalLoading: action.payload };
        case 'SET_THEME_MODE':
            return { ...state, themeMode: action.payload };
        default:
            return state;
    }
}

export function AppProvider({ children }) {
    const [state, dispatch] = useReducer(appReducer, initialState);

    useEffect(() => {
        document.documentElement.dataset.theme = state.themeMode;
        document.documentElement.style.colorScheme = state.themeMode;
        window.localStorage.setItem(THEME_STORAGE_KEY, state.themeMode);
    }, [state.themeMode]);

    const setNotifications = useCallback((notifs) => {
        dispatch({ type: 'SET_NOTIFICATIONS', payload: notifs });
    }, []);

    const markRead = useCallback((id) => {
        dispatch({ type: 'MARK_READ', payload: id });
    }, []);

    const markAllRead = useCallback(() => {
        dispatch({ type: 'MARK_ALL_READ' });
    }, []);

    const addNotification = useCallback((notif) => {
        dispatch({ type: 'ADD_NOTIFICATION', payload: notif });
    }, []);

    const setGlobalError = useCallback((msg) => {
        dispatch({ type: 'SET_GLOBAL_ERROR', payload: msg });
    }, []);

    const clearGlobalError = useCallback(() => {
        dispatch({ type: 'CLEAR_GLOBAL_ERROR' });
    }, []);

    const toggleTheme = useCallback(() => {
        dispatch({
            type: 'SET_THEME_MODE',
            payload: state.themeMode === 'dark' ? 'light' : 'dark',
        });
    }, [state.themeMode]);

    const unreadCount = state.notifications.filter((n) => !n.read).length;

    return (
        <AppContext.Provider
            value={{
                ...state,
                unreadCount,
                setNotifications,
                markRead,
                markAllRead,
                addNotification,
                setGlobalError,
                clearGlobalError,
                toggleTheme,
            }}
        >
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useApp must be used within AppProvider');
    return ctx;
}
