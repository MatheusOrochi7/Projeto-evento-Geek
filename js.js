const REGISTRATION_COUNT_KEY = 'league-jf-demo-registration-count';
const TICKET_COUNT_KEY = 'league-jf-demo-ticket-count';

function readCount(key) {
    try {
        const value = Number.parseInt(localStorage.getItem(key) || '0', 10);
        return Number.isFinite(value) && value >= 0 ? value : 0;
    } catch (error) {
        showStorageUnavailable();
        return null;
    }
}

function showStorageUnavailable() {
    document.querySelectorAll('#registration-count, #ticket-count').forEach((counter) => {
        counter.textContent = 'Indisponível';
    });
    document.querySelectorAll('.nota-local, .aviso-demonstracao').forEach((notice) => {
        notice.textContent = 'O armazenamento local está bloqueado. Os contadores demonstrativos não estão disponíveis.';
    });
}

function updateRegistrationCounts() {
    const count = readCount(REGISTRATION_COUNT_KEY);
    if (count === null) return;
    document.querySelectorAll('#registration-count').forEach((counter) => {
        counter.textContent = String(count);
    });
}

function setupRegistrationForm() {
    const form = document.querySelector('#registration-form');
    if (!form) return;

    const feedback = document.querySelector('#registration-feedback');
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        try {
            const count = readCount(REGISTRATION_COUNT_KEY);
            if (count === null) {
                feedback.textContent = 'O navegador bloqueou o armazenamento local; não foi possível registrar a demonstração.';
                return;
            }
            localStorage.setItem(REGISTRATION_COUNT_KEY, String(count + 1));
            feedback.textContent = 'Inscrição demonstrativa registrada neste navegador. Nenhum dado foi enviado.';
            form.reset();
            updateRegistrationCounts();
        } catch (error) {
            feedback.textContent = 'Não foi possível atualizar o contador local. Verifique as configurações de armazenamento do navegador.';
        }
    });
}

function setupTicketDemo() {
    const button = document.querySelector('#ticket-button');
    if (!button) return;

    const counter = document.querySelector('#ticket-count');
    const feedback = document.querySelector('#ticket-feedback');
    const updateTicketCount = () => {
        const count = readCount(TICKET_COUNT_KEY);
        if (count !== null) counter.textContent = `${count} reservas simuladas neste navegador`;
    };

    updateTicketCount();
    button.addEventListener('click', () => {
        try {
            const count = readCount(TICKET_COUNT_KEY);
            if (count === null) {
                feedback.textContent = 'O navegador bloqueou o armazenamento local; não foi possível simular a reserva.';
                return;
            }
            localStorage.setItem(TICKET_COUNT_KEY, String(count + 1));
            feedback.textContent = 'Reserva simulada. Esta página não processa pagamentos nem emite ingressos.';
            updateTicketCount();
        } catch (error) {
            showStorageUnavailable();
            feedback.textContent = 'Não foi possível atualizar a simulação. Verifique as configurações de armazenamento do navegador.';
        }
    });
}

function setupScheduleFilters() {
    const buttons = document.querySelectorAll('.botao-filtro');
    const cards = document.querySelectorAll('.cartao-programacao');
    if (!buttons.length || !cards.length) return;

    const emptyMessage = document.querySelector('.filtro-vazio');
    buttons.forEach((button) => {
        button.addEventListener('click', () => {
            const filter = button.dataset.filter;
            let visibleCards = 0;

            buttons.forEach((item) => {
                const isActive = item === button;
                item.classList.toggle('ativo', isActive);
                item.setAttribute('aria-pressed', String(isActive));
            });

            cards.forEach((card) => {
                const isVisible = filter === 'all' || card.dataset.category === filter;
                card.hidden = !isVisible;
                if (isVisible) visibleCards += 1;
            });
            emptyMessage.hidden = visibleCards > 0;
        });
    });
}

function setupFoodCarousel() {
    const list = document.querySelector('.lista-alimentacao');
    const previous = document.querySelector('.carrossel-anterior');
    const next = document.querySelector('.carrossel-proximo');
    if (!list || !previous || !next) return;

    previous.addEventListener('click', () => {
        list.scrollBy({ left: -list.clientWidth * 0.8, behavior: 'smooth' });
    });
    next.addEventListener('click', () => {
        list.scrollBy({ left: list.clientWidth * 0.8, behavior: 'smooth' });
    });
}

updateRegistrationCounts();
setupRegistrationForm();
setupTicketDemo();
setupScheduleFilters();
setupFoodCarousel();

window.addEventListener('storage', (event) => {
    if (event.key === REGISTRATION_COUNT_KEY || event.key === null) updateRegistrationCounts();
    if (event.key === TICKET_COUNT_KEY) {
        const ticketCount = document.querySelector('#ticket-count');
        if (ticketCount) ticketCount.textContent = `${readCount(TICKET_COUNT_KEY)} reservas simuladas neste navegador`;
    }
});
