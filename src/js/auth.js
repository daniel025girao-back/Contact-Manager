import { supabase } from './supabase.js';

export async function signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data;
}

export async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
}

export async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    window.location.href = '/login.html';
}

// Proteção de página (experiência do usuário; a segurança real é a RLS)
export async function requireAuth() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
        window.location.href = '/login.html';
        return null;
    }
    return session.user;
}

// Reage a login/logout, inclusive em outras abas
export function watchAuth() {
    supabase.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') window.location.href = '/login.html';
    });
}