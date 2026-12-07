import { supabase } from './supabase.js';

const toDb = (c) => ({
    name: c.name,
    birth_date: c.birth_date || null,
    email: c.email || null,
    phone: c.phone,
    profession: c.profession || null,
    notes: c.notes || null
});

export async function createContact(contact) {
    const { data, error } = await supabase
        .from('contacts').insert(toDb(contact)).select().single();
    if (error) throw error;
    return data;
}

export async function getContactById(id) {
    const { data, error } = await supabase
        .from('contacts').select('*').eq('id', id).single();
    if (error) throw error;
    return data;
}

export async function updateContact(id, contact) {
    const { data, error } = await supabase
        .from('contacts').update(toDb(contact)).eq('id', id).select().single();
    if (error) throw error;
    return data;
}

export async function deleteContact(id) {
    const { error } = await supabase.from('contacts').delete().eq('id', id);
    if (error) throw error;
}

export async function setFavorite(id, isFavorite) {
    const { error } = await supabase
        .from('contacts').update({ is_favorite: isFavorite }).eq('id', id);
    if (error) throw error;
}

export async function getDashboardStats() {
    const { data, error } = await supabase.rpc('get_dashboard_stats').single();
    if (error) throw error;
    return data;
}

export async function getContactsWithBirthDate() {
    const { data, error } = await supabase
        .from('contacts')
        .select('id, name, phone, birth_date')
        .not('birth_date', 'is', null);

    if (error) throw error;
    return data;
}