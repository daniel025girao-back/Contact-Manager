import { signOut, watchAuth } from './auth.js';

const links = [
    ['Dashboard', '/pages/dashboard.html'],
    ['Contatos', '/pages/contacts.html'],
    ['Novo contato', '/pages/contact-form.html'],
    ['Configurações', '/pages/settings.html']
];

const nav = document.querySelector('#sidebar');

if (nav) {
    nav.className = 'sidebar';

    const title = document.createElement('strong');
    title.textContent = 'Contact Manager';
    nav.append(title);

    for (const [label, href] of links) {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = label;
        if (window.location.pathname === href) a.classList.add('active');
        nav.append(a);
    }

    const logout = document.createElement('button');
    logout.type = 'button';
    logout.textContent = 'Sair';
    logout.addEventListener('click', () => signOut());
    nav.append(logout);
}

watchAuth();