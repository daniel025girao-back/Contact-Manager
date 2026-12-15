import { signOut, watchAuth } from './auth.js';

const links = [
    ['Dashboard', '/pages/dashboard.html'],
    ['Contatos', '/pages/contacts.html'],
    ['Novo contato', '/pages/contact-form.html'],
    ['Configurações', '/pages/settings.html']
];

const clean = (path) => path.replace(/\.html$/, '').replace(/\/$/, '');
const current = clean(window.location.pathname);

const nav = document.querySelector('#sidebar');

if (nav) {
    nav.className = 'sidebar';

    const brand = document.createElement('div');
    brand.className = 'brand';

    const mark = document.createElement('span');
    mark.className = 'brand-mark';
    mark.textContent = 'C';

    const title = document.createElement('span');
    title.textContent = 'Contact Manager';

    brand.append(mark, title);
    nav.append(brand);

    for (const [label, href] of links) {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = label;

        if (clean(href) === current) {
            a.classList.add('active');
            a.setAttribute('aria-current', 'page');
        }

        nav.append(a);
    }

    const logout = document.createElement('button');
    logout.type = 'button';
    logout.className = 'logout';
    logout.textContent = 'Sair';
    logout.addEventListener('click', () => signOut());
    nav.append(logout);
    const credit = document.createElement('p');
    credit.className = 'credit';
    credit.textContent = 'Desenvolvido por D. Girão Dos Santos';
    nav.append(credit);
}

watchAuth();