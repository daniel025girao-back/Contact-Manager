import { requireAuth } from './auth.js';
import { createContact, updateContact, getContactById } from './api.js';

await requireAuth();

const form = document.querySelector('#contactForm');
const message = document.querySelector('#formMessage');
const button = form.querySelector('button[type="submit"]');
const contactId = new URLSearchParams(window.location.search).get('id');
const fields = ['name', 'birth_date', 'email', 'phone', 'profession', 'notes'];

if (contactId) {
    const contact = await getContactById(contactId);
    fields.forEach((f) => { form.elements[f].value = contact[f] ?? ''; });
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const contact = Object.fromEntries(
        fields.map((f) => [f, form.elements[f].value.trim()])
    );

    if (!contact.name || !contact.phone) {
        message.textContent = 'Preencha nome e telefone.';
        return;
    }

    button.disabled = true;
    try {
        if (contactId) await updateContact(contactId, contact);
        else { await createContact(contact); form.reset(); }
        message.textContent = 'Contato salvo com sucesso!';
    } catch (error) {
        message.textContent = 'Erro ao salvar: ' + error.message;
    } finally {
        button.disabled = false;
    }
});