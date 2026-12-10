import { supabase } from './supabase.js';
import { signIn, signUp } from './auth.js';
import { PASSWORD_MIN, PASSWORD_RULES, missingRules } from './password.js';

const form = document.querySelector('#authForm');
const message = document.querySelector('#authMessage');
const buttons = form.querySelectorAll('button');
const passwordInput = form.elements.password;
const rulesList = document.querySelector('#passwordRules');

// Já está logado? Vai direto para o dashboard.
const { data: { session } } = await supabase.auth.getSession();
if (session) window.location.replace('/pages/dashboard.html');

// Lista de requisitos que acende enquanto a pessoa digita
for (const rule of PASSWORD_RULES) {
    const li = document.createElement('li');
    li.dataset.rule = rule.id;
    li.textContent = rule.label;
    rulesList.append(li);
}

function updateRules() {
    for (const rule of PASSWORD_RULES) {
        rulesList
            .querySelector(`[data-rule="${rule.id}"]`)
            .classList.toggle('ok', rule.test(passwordInput.value));
    }
}

passwordInput.addEventListener('input', updateRules);
updateRules();

function showMessage(text, success = false) {
    message.textContent = text;
    message.classList.toggle('success', success);
}

function translateError(error) {
    const text = error.message || '';

    // Política de senha aplicada pelo Supabase (servidor)
    if (error.code === 'weak_password' || text.includes('Password should')) {
        return `A senha não atende aos requisitos: mínimo de ${PASSWORD_MIN} caracteres, ` +
               'com letra minúscula, letra maiúscula, número e símbolo.';
    }
    if (text.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.';
    if (text.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar.';
    if (text.includes('already registered')) return 'Este e-mail já está cadastrado.';
    if (text.toLowerCase().includes('rate limit')) return 'Muitas tentativas. Aguarde um pouco e tente de novo.';

    return text;
}

async function run(action) {
    if (!form.reportValidity()) return;

    const email = form.elements.email.value.trim();
    const password = passwordInput.value;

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

// Botão "Entrar" e tecla Enter (não aplica a regra de senha: contas antigas continuam entrando)
form.addEventListener('submit', (event) => {
    event.preventDefault();

    run(async (email, password) => {
        await signIn(email, password);
        window.location.replace('/pages/dashboard.html');
    });
});

// Botão "Criar conta": valida a senha ANTES de enviar ao Supabase
document.querySelector('#signupBtn').addEventListener('click', () => {
    run(async (email, password) => {
        const missing = missingRules(password);

        if (missing.length > 0) {
            const list = missing
                .map((rule) => rule.label.charAt(0).toLowerCase() + rule.label.slice(1))
                .join('; ');
            throw new Error(`Senha fora do padrão. Faltam: ${list}.`);
        }

        const data = await signUp(email, password);

        if (data.session) {
            // Confirmação de e-mail desligada: já entra
            window.location.replace('/pages/dashboard.html');
        } else {
            showMessage('Conta criada! Verifique seu e-mail para confirmar o cadastro.', true);
        }
    });
});