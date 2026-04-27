/* ============================================================
    ApiService.js
    - /api           -> json-server (mock feature modules)
    - /backend-api   -> Spring Boot (auth + MySQL)
    ============================================================ */

const BASE = '/api';
const BACKEND_BASE = '/backend-api';

function normalizeAuthenticatedUser(user) {
    if (!user) return user;

    const normalizedId = typeof user.id === 'number' ? `u${user.id}` : user.id;
    return {
        ...user,
        id: normalizedId,
        backendId: user.id,
    };
}

function getToken() {
    return localStorage.getItem('rh_token');
}

async function requestWithBase(base, method, path, body = null) {
    const headers = { 'Content-Type': 'application/json' };
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(`${base}${path}`, opts);
    if (!res.ok) {
        const contentType = res.headers.get('content-type') || '';
        let errorMessage = '';

        if (contentType.includes('application/json')) {
            const payload = await res.json();
            errorMessage = payload?.message || payload?.error || '';
        } else {
            errorMessage = await res.text();
        }

        if (!errorMessage && res.status === 500 && base === BASE) {
            throw new Error('API unavailable. Start the mock server with "npm run server" or run "npm run dev".');
        }

        if (!errorMessage && res.status === 500 && base === BACKEND_BASE) {
            throw new Error('Backend unavailable. Start your Spring Boot app on port 8080.');
        }

        throw new Error(errorMessage || `HTTP ${res.status}`);
    }
    // 204 No Content
    if (res.status === 204) return null;
    return res.json();
}

async function request(method, path, body = null) {
    return requestWithBase(BASE, method, path, body);
}

async function requestBackend(method, path, body = null) {
    return requestWithBase(BACKEND_BASE, method, path, body);
}

// ── Auth ─────────────────────────────────────────────────────
export const AuthApi = {
    async login(email, password) {
        const response = await requestBackend('POST', '/auth/login', { email, password });
        return {
            ...response,
            user: normalizeAuthenticatedUser(response.user),
        };
    },

    async signup(name, email, password, role = 'researcher') {
        const response = await requestBackend('POST', '/auth/signup', { name, email, password, role });
        return {
            ...response,
            user: normalizeAuthenticatedUser(response.user),
        };
    },
};

// ── Users ─────────────────────────────────────────────────────
// Users are stored in MySQL via Spring Boot — always use /backend-api/users
export const UsersApi = {
    getAll: () => requestBackend('GET', '/users'),
    getById: (id) => requestBackend('GET', `/users/${id}`),
    update: (id, data) => requestBackend('PATCH', `/users/${id}`, data),
    delete: (id) => requestBackend('DELETE', `/users/${id}`),
};

// ── Projects ──────────────────────────────────────────────────
export const ProjectsApi = {
    getAll: () => request('GET', '/projects'),
    getById: (id) => request('GET', `/projects/${id}`),
    create: async (data) => {
        const created = await request('POST', '/projects', { ...data, id: `p${Date.now()}` });

        // Also persist to MySQL via Spring Boot backend
        try {
            await requestBackend('POST', '/projects', {
                title: data.title,
                description: data.description,
                createdBy: data.ownerId || data.createdBy || '',
            });
        } catch (err) {
            // Log clearly so you can debug — project saved to json-server but NOT to MySQL
            console.error(
                '[ProjectsApi.create] ⚠️ Failed to save project to MySQL backend.\n' +
                'Make sure Spring Boot is running on port 8080 and has a POST /projects endpoint.\n' +
                'Error:', err.message
            );
        }

        return created;
    },
    update: (id, data) => request('PATCH', `/projects/${id}`, data),
    delete: (id) => request('DELETE', `/projects/${id}`),
};

// ── Documents ─────────────────────────────────────────────────
export const DocumentsApi = {
    getByProject: (projectId) => request('GET', `/documents?projectId=${projectId}`),
    create: (data) => request('POST', '/documents', { ...data, id: `d${Date.now()}` }),
    update: (id, data) => request('PATCH', `/documents/${id}`, data),
    delete: (id) => request('DELETE', `/documents/${id}`),
};

// ── Milestones ────────────────────────────────────────────────
export const MilestonesApi = {
    getByProject: (projectId) => request('GET', `/milestones?projectId=${projectId}`),
    create: (data) => request('POST', '/milestones', { ...data, id: `m${Date.now()}` }),
    update: (id, data) => request('PATCH', `/milestones/${id}`, data),
    delete: (id) => request('DELETE', `/milestones/${id}`),
};

// ── Messages ──────────────────────────────────────────────────
export const MessagesApi = {
    getByProject: (projectId) => request('GET', `/messages?projectId=${projectId}&_sort=createdAt&_order=asc`),
    create: (data) =>
        request('POST', '/messages', {
            ...data,
            id: `msg${Date.now()}`,
            createdAt: new Date().toISOString(),
        }),
};

// ── Notifications ─────────────────────────────────────────────
export const NotificationsApi = {
    getByUser: (userId) =>
        request('GET', `/notifications?userId=${userId}&_sort=createdAt&_order=desc`),
    markRead: (id) => request('PATCH', `/notifications/${id}`, { read: true }),
    create: (data) => request('POST', '/notifications', { ...data, id: `n${Date.now()}` }),
};

export default {
    Auth: AuthApi,
    Users: UsersApi,
    Projects: ProjectsApi,
    Documents: DocumentsApi,
    Milestones: MilestonesApi,
    Messages: MessagesApi,
    Notifications: NotificationsApi,
};
