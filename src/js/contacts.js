import { requireAuth } from './auth.js';
import { deleteContact, setFavorite } from './api.js';
import { searchContacts } from './search.js';
import { exportContactsCsv, importContactsCsv } from './csv.js';
import { debounce } from './utils.js';
import { exportContactsExcel } from './excel.js';

await requireAuth();

const PAGE_SIZE = 10;
let page = 0;
let requestId = 0;

const searchInput = document.querySelector('#searchInput');
const tbody = document.querySelector('#contactsBody');
const pageInfo = document.querySelector('#pageInfo');
const prevBtn = document.querySelector('#prevBtn');
const nextBtn = document.querySelector('#nextBtn');
const message = document.querySelector('#listMessage');
const exportBtn = document.querySelector('#exportBtn');
const excelBtn = document.querySelector('#excelBtn');
const importBtn = document.querySelector('#importBtn');
const importInput = document.querySelector('#importInput');

function cell(text) {
    const td = document.createElement('td');
    td.textContent = text ?? '';
    return td;
}

function render(contacts) {
    tbody.replaceChildren();

    if (contacts.length === 0) {
        const tr = document.createElement('tr');
        const td = cell('Nenhum contato encontrado.');
        td.colSpan = 5;
        tr.append(td);
        tbody.append(tr);
        return;
    }

    for (const c of contacts) {
        const tr = document.createElement('tr');
        tr.append(cell(c.name), cell(c.phone), cell(c.email), cell(c.profession));

        const actions = document.createElement('td');

        const fav = document.createElement('button');
        fav.type = 'button';
        fav.textContent = c.is_favorite ? '★' : '☆';
        fav.title = 'Favoritar';
        fav.addEventListener('click', async () => {
            try {
                await setFavorite(c.id, !c.is_favorite);
                await loadContacts();
            } catch (error) {
                message.textContent = 'Erro ao favoritar: ' + error.message;
            }
        });

        const edit = document.createElement('a');
        edit.href = `/pages/contact-form.html?id=${c.id}`;
        edit.textContent = 'Editar';

        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'danger';
        del.textContent = 'Excluir';
        del.addEventListener('click', async () => {
            if (!confirm(`Excluir ${c.name}?`)) return;
            try {
                await deleteContact(c.id);
                await loadContacts();
            } catch (error) {
                message.textContent = 'Erro ao excluir: ' + error.message;
            }
        });

        actions.append(fav, ' ', edit, ' ', del);
        tr.append(actions);
        tbody.append(tr);
    }
}

async function loadContacts() {
    const current = ++requestId;

    try {
        const { contacts, total } = await searchContacts({
            term: searchInput.value,
            page,
            pageSize: PAGE_SIZE
        });

        if (current !== requestId) return; // resposta antiga: ignora

        // Excluiu o último item da página: volta uma página
        if (contacts.length === 0 && page > 0) {
            page--;
            return loadContacts();
        }

        render(contacts);

        const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
        pageInfo.textContent = `Página ${page + 1} de ${totalPages} (${total} contatos)`;
        prevBtn.disabled = page === 0;
        nextBtn.disabled = page + 1 >= totalPages;
    } catch (error) {
        message.textContent = 'Erro ao carregar: ' + error.message;
    }
}

// Busca com debounce
searchInput.addEventListener('input', debounce(() => {
    page = 0;
    loadContacts();
}, 300));

// Paginação
prevBtn.addEventListener('click', () => { page--; loadContacts(); });
nextBtn.addEventListener('click', () => { page++; loadContacts(); });

// Atalho Ctrl + K
document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInput.focus();
    }
});

// Exportar CSV
exportBtn.addEventListener('click', async () => {
    exportBtn.disabled = true;
    message.textContent = '';

    try {
        await exportContactsCsv();
        message.textContent = 'Arquivo contatos.csv gerado.';
    } catch (error) {
        message.textContent = 'Erro ao exportar: ' + error.message;
    } finally {
        exportBtn.disabled = false;
    }
});

// Exportar Excel
excelBtn.addEventListener('click', async () => {
    excelBtn.disabled = true;
    message.textContent = 'Gerando planilha…';

    try {
        await exportContactsExcel();
        message.textContent = 'Planilha Excel gerada.';
    } catch (error) {
        message.textContent = 'Erro ao gerar o Excel: ' + error.message;
    } finally {
        excelBtn.disabled = false;
    }
});

// Importar CSV: o botão visível abre o seletor de arquivo escondido
importBtn.addEventListener('click', () => importInput.click());

importInput.addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    importBtn.disabled = true;
    message.textContent = 'Importando…';

    try {
        const result = await importContactsCsv(file);

        message.textContent = result.cancelled
            ? 'Importação cancelada.'
            : `${result.imported} importado(s), ${result.skipped} ignorado(s).`;

        page = 0;
        await loadContacts();
    } catch (error) {
        message.textContent = 'Erro ao importar: ' + error.message;
    } finally {
        importBtn.disabled = false;
        event.target.value = ''; // permite escolher o mesmo arquivo de novo
    }
});

loadContacts();