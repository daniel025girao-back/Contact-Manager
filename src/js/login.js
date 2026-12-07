import { supabase } from './supabase.js';
import { signIn, signUp } from './auth.js';

const form = document.querySelector('#authForm');
const message = document.querySelector('#authMessage');
const buttons = form.querySelectorAll('button');

// Já está logado? Vai direto para o dashboard.
const { data: { session } } = await supabase.auth.getSession();
if (session) window.location.replace('/pages/dashboard.html');

function showMessage(text, success = false) {
    message.textContent = text;
    message.classList.toggle('success', success);
}

function translateError(error) {
    const text = error.message || '';

    if (text.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.';
    if (text.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar.';
    if (text.includes('already registered')) return 'Este e-mail já está cadastrado.';
    if (text.includes('at least')) return 'A senha é muito curta (mínimo de 6 caracteres).';
    if (text.toLowerCase().includes('rate limit')) return 'Muitas tentativas. Aguarde um pouco e tente de novo.';

    return text;
}

async function run(action) {
    if (!form.reportValidity()) return;

    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;

    showMessage('');
    buttons.forEach((b) => { b.disabled = true; });

    try {
        await action(email, password);
    } catch (error) {
        showMessage(translateError(error));
    } finally {
        buttons.forEach((b) => { b.disabled = false; });
    }
}

// Botão "Entrar" e tecla Enter
form.addEventListener('submit', (event) => {
    event.preventDefault();

    run(async (email, password) => {
        await signIn(email, password);
        window.location.replace('/pages/dashboard.html');
    });
});

// Botão "Criar conta"
document.querySelector('#signupBtn').addEventListener('click', () => {
    run(async (email, password) => {
        const data = await signUp(email, password);

        if (data.session) {
            // Confirmação de e-mail desligada: já entra
            window.location.replace('/pages/dashboard.html');
        } else {
            showMessage('Conta criada! Verifique seu e-mail para confirmar o cadastro.', true);
        }
    });
});