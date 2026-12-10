// Deve espelhar a política configurada no Supabase:
// Authentication → Sign In / Providers → Email → Password
export const PASSWORD_MIN = 8;

const SYMBOLS = /[!@#$%^&*()_+\-=\[\]{};':"\\|<>?,./`~]/;

export const PASSWORD_RULES = [
    {
        id: 'length',
        label: `Mínimo de ${PASSWORD_MIN} caracteres`,
        test: (p) => p.length >= PASSWORD_MIN
    },
    {
        id: 'lower',
        label: 'Uma letra minúscula (a-z)',
        test: (p) => /[a-z]/.test(p)
    },
    {
        id: 'upper',
        label: 'Uma letra maiúscula (A-Z)',
        test: (p) => /[A-Z]/.test(p)
    },
    {
        id: 'digit',
        label: 'Um número (0-9)',
        test: (p) => /[0-9]/.test(p)
    },
    {
        id: 'symbol',
        label: 'Um símbolo (por exemplo: ! @ # $ % & *)',
        test: (p) => SYMBOLS.test(p)
    }
];

export function missingRules(password) {
    return PASSWORD_RULES.filter((rule) => !rule.test(password));
}