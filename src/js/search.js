import { supabase } from './supabase.js';
import { normalizeText } from './utils.js';

// Escapa curingas do LIKE para o usuário digitar "%" ou "_" sem efeito colateral
const escapeLike = (t) => t.replace(/[\\%_]/g, '\\$&');

export async function searchContacts({
    term = '', profession = '', birthMonth = null, page = 0, pageSize = 10
} = {}) {
    let query = supabase.from('contacts').select('*', { count: 'exact' });

    const normalized = escapeLike(normalizeText(term));
    if (normalized) query = query.ilike('name_normalized', `%${normalized}%`);
    if (profession) query = query.eq('profession', profession);
    if (birthMonth) query = query.eq('birth_month', birthMonth);

    const from = page * pageSize;
    const { data, count, error } = await query
        .order('is_favorite', { ascending: false })
        .order('name', { ascending: true })
        .range(from, from + pageSize - 1);

    if (error) throw error;
    return { contacts: data, total: count };
}