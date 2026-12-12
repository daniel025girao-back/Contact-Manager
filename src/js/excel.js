import { supabase } from './supabase.js';

const COLUMNS = [
    { header: 'Nome', key: 'name', width: 32 },
    { header: 'Telefone', key: 'phone', width: 18 },
    { header: 'E-mail', key: 'email', width: 32 },
    { header: 'Data de nascimento', key: 'birth_date', width: 20, style: { numFmt: 'dd/mm/yyyy' } },
    { header: 'Profissão', key: 'profession', width: 24 },
    { header: 'Observações', key: 'notes', width: 40 },
    { header: 'Favorito', key: 'is_favorite', width: 11 }
];

// "AAAA-MM-DD" → data em UTC, para o Excel não mostrar um dia a menos
function toExcelDate(iso) {
    if (!iso) return null;
    const [year, month, day] = iso.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day));
}

export async function exportContactsExcel() {
    const { data, error } = await supabase
        .from('contacts')
        .select('name, phone, email, birth_date, profession, notes, is_favorite')
        .order('name', { ascending: true });

    if (error) throw error;

    // Carrega a biblioteca só no momento do clique
    const module = await import('exceljs/dist/exceljs.min.js');
    const ExcelJS = module.default ?? module;

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Contact Manager';

    const sheet = workbook.addWorksheet('Contatos', {
        views: [{ state: 'frozen', ySplit: 1 }]
    });

    sheet.columns = COLUMNS;

    for (const c of data) {
        sheet.addRow({
            name: c.name,
            phone: c.phone,
            email: c.email ?? '',
            birth_date: toExcelDate(c.birth_date),
            profession: c.profession ?? '',
            notes: c.notes ?? '',
            is_favorite: c.is_favorite ? 'Sim' : 'Não'
        });
    }

    // Cabeçalho azul com texto branco em negrito
    const header = sheet.getRow(1);
    header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    header.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF3B82F6' }
    };
    header.alignment = { vertical: 'middle' };

    sheet.autoFilter = 'A1:G1';

    const buffer = await workbook.xlsx.writeBuffer();

    const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `contatos-${new Date().toISOString().slice(0, 10)}.xlsx`;
    link.click();

    URL.revokeObjectURL(url);
}