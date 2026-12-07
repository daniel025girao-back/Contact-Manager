import Papa from 'papaparse';
import { supabase } from './supabase.js';

const FIELDS = ['name', 'phone', 'email', 'birth_date', 'profession', 'notes'];

// Evita "CSV injection": células iniciadas por = + - @ viram texto no Excel
const protectCell = (value) => {
    const text = String(value ?? '');
    return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
};

export async function exportContactsCsv() {
    const { data, error } = await supabase
        .from('contacts')
        .select(FIELDS.join(','))
        .order('name');

    if (error) throw error;

    const rows = data.map((c) => FIELDS.map((f) => protectCell(c[f])));

    // \uFEFF (BOM) faz o Excel abrir os acentos corretamente
    const csv = '\uFEFF' + Papa.unparse({ fields: FIELDS, data: rows });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'contatos.csv';
    link.click();

    URL.revokeObjectURL(url);
}

export async function importContactsCsv(file) {
    if (file.size > 1_000_000) {
        throw new Error('Arquivo muito grande (máximo 1 MB).');
    }

    const text = (await file.text()).replace(/^\uFEFF/, '');

    const { data } = Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        transformHeader: (h) => h.trim().toLowerCase()
    });

    const clean = (v) => String(v ?? '').trim().replace(/^'/, '');
    const valid = [];
    let skipped = 0;

    for (const row of data) {
        const name = clean(row.name);
        const phone = clean(row.phone);

        // Nome e telefone são obrigatórios
        if (!name || !phone) {
            skipped++;
            continue;
        }

        const birth = clean(row.birth_date);

        valid.push({
            name,
            phone,
            email: clean(row.email) || null,
            // Só aceita AAAA-MM-DD; qualquer outro formato fica sem data
            birth_date: /^\d{4}-\d{2}-\d{2}$/.test(birth) ? birth : null,
            profession: clean(row.profession) || null,
            notes: clean(row.notes) || null
        });
    }

    if (valid.length === 0) {
        return { imported: 0, skipped };
    }

    const proceed = confirm(
        `${valid.length} contato(s) válido(s) e ${skipped} ignorado(s). Importar?`
    );

    if (!proceed) return { imported: 0, skipped, cancelled: true };

    // Insere em lotes de 100
    for (let i = 0; i < valid.length; i += 100) {
        const { error } = await supabase
            .from('contacts')
            .insert(valid.slice(i, i + 100));

        if (error) throw error;
    }

    return { imported: valid.length, skipped };
}