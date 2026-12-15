import { requireAuth } from './auth.js';
import { getDashboardStats, getContactsWithBirthDate } from './api.js';
import { getUpcomingBirthdays } from './birthdays.js';
import { initials } from './utils.js';

await requireAuth();

const message = document.querySelector('#dashboardMessage');
const list = document.querySelector('#birthdayList');

const setText = (selector, value) => {
    document.querySelector(selector).textContent = value;
};

function whenLabel(daysLeft) {
    if (daysLeft === 0) return 'Hoje!';
    if (daysLeft === 1) return 'Amanhã';
    return `em ${daysLeft} dias`;
}

async function loadStats() {
    const stats = await getDashboardStats();
    setText('#statTotal', stats.total_contacts);
    setText('#statBirthdays', stats.birthdays_this_month);
    setText('#statEmail', stats.contacts_with_email);
    setText('#statProfessions', stats.distinct_professions);
}

async function loadBirthdays() {
    const contacts = await getContactsWithBirthDate();
    const upcoming = getUpcomingBirthdays(contacts, 10);

    list.replaceChildren();

    if (upcoming.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'Nenhum aniversário cadastrado.';
        list.append(li);
        return;
    }

     for (const c of upcoming) {
     const li = document.createElement('li');

     const avatar = document.createElement('span');
     avatar.className = 'avatar';
     avatar.textContent = initials(c.name);

     const who = document.createElement('div');
     who.className = 'who';

     const name = document.createElement('strong');
     name.textContent = c.name;

     const info = document.createElement('span');
     info.textContent = `fará ${c.turningAge} anos em ` +
        c.date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

     who.append(name, info);

     const when = document.createElement('span');
     when.className = c.daysLeft === 0 ? 'when today' : 'when';
     when.textContent = whenLabel(c.daysLeft);

     const copy = document.createElement('button');
     copy.type = 'button';
     copy.className = 'sm';
     copy.textContent = 'Copiar telefone';
     copy.addEventListener('click', async () => {
        await navigator.clipboard.writeText(c.phone);
        copy.textContent = 'Copiado!';
        setTimeout(() => { copy.textContent = 'Copiar telefone'; }, 1500);
    });
        li.append(avatar, who, when, copy);
        list.append(li);
    }          // fecha o for
}              // fecha a função loadBirthdays

try {
    await Promise.all([loadStats(), loadBirthdays()]);
} catch (error) {
    message.textContent = 'Erro ao carregar o dashboard: ' + error.message;
}