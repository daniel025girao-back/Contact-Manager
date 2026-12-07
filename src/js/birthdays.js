// Interpreta "AAAA-MM-DD" sem passar por UTC (evita o erro de um dia a menos)
export function nextBirthday(isoDate, today = new Date()) {
    const [birthYear, month, day] = isoDate.split('-').map(Number);
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    // 29/02 em ano não bissexto vira 28/02
    const build = (year) => {
        const date = new Date(year, month - 1, day);
        return date.getMonth() !== month - 1 ? new Date(year, month - 1, 28) : date;
    };

    let next = build(start.getFullYear());
    if (next < start) next = build(start.getFullYear() + 1);

    return {
        date: next,
        daysLeft: Math.round((next - start) / 86400000),
        turningAge: next.getFullYear() - birthYear
    };
}

export function getUpcomingBirthdays(contacts, limit = 10) {
    return contacts
        .map((c) => ({ ...c, ...nextBirthday(c.birth_date) }))
        .sort((a, b) => a.daysLeft - b.daysLeft)
        .slice(0, limit);
}