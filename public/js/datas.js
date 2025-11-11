document.getElementById('event-date').min = new Date().toISOString().split('T')[0];

// Serviços toggle buttons
const toggleButton = (button) => {
    button.classList.toggle('active');
};

document.getElementById('churrasco-btn').addEventListener('click', () => toggleButton(document.getElementById('churrasco-btn')));
document.getElementById('salgados-btn').addEventListener('click', () => toggleButton(document.getElementById('salgados-btn')));
document.getElementById('bebidas-btn').addEventListener('click', () => toggleButton(document.getElementById('bebidas-btn')));

let selectedEventCard = null;

// Helper to clear form fields
function clearFields() {
    document.getElementById('client-name').value = '';
    document.getElementById('event-name').value = '';
    document.getElementById('qtd-pessoas').value = '';
    document.getElementById('event-date').value = '';
    document.getElementById('event-start-time').value = '';
    document.getElementById('event-end-time').value = '';
    document.getElementById('event-price').value = '';
    document.getElementById('payment-method').value = '';
    document.getElementById('event-notes').value = '';
    document.getElementById('churrasco-btn').classList.remove('active');
    document.getElementById('salgados-btn').classList.remove('active');
    document.getElementById('bebidas-btn').classList.remove('active');
    // Clear selection
    if (selectedEventCard) {
        selectedEventCard.classList.remove('selected');
        selectedEventCard = null;
    }
}

// Select event card and toggle selection style
function selectEvent(eventCard) {
    if (selectedEventCard === eventCard) {
        eventCard.classList.remove('selected');
        selectedEventCard = null;
    } else {
        if (selectedEventCard) {
            selectedEventCard.classList.remove('selected');
        }
        eventCard.classList.add('selected');
        selectedEventCard = eventCard;
    }
}

// Fill form with event data for editing
function fillFormWithEventData(event) {
    document.getElementById('client-name').value = event.clientName;
    document.getElementById('event-name').value = event.eventName;
    document.getElementById('qtd-pessoas').value = event.qtdpessoas;
    document.getElementById('event-date').value = event.eventDate.split('/').reverse().join('-');
    document.getElementById('event-start-time').value = event.eventStartTime;
    document.getElementById('event-end-time').value = event.eventEndTime;
    document.getElementById('event-price').value = event.price;
    document.getElementById('payment-method').value = event.paymentMethod;
    document.getElementById('event-notes').value = event.eventNotes;
    document.getElementById('churrasco-btn').classList.toggle('active', event.churrasco === 'Sim');
    document.getElementById('salgados-btn').classList.toggle('active', event.salgados === 'Sim');
    document.getElementById('bebidas-btn').classList.toggle('active', event.bebidas === 'Sim');
}

// Confirm and perform event editing
function confirmEdit(eventObj) {
    const conf = confirm('Você realmente deseja editar esse evento?');
    if (conf) {
        fillFormWithEventData(eventObj);
    }
}

// Save event function
function saveEvent() {
    const clientName = document.getElementById('client-name').value.trim();
    const eventName = document.getElementById('event-name').value.trim();
    const qtdpessoas = document.getElementById('qtd-pessoas').value.trim();
    const eventDateRaw = document.getElementById('event-date').value;
    const eventStartTime = document.getElementById('event-start-time').value;
    const eventEndTime = document.getElementById('event-end-time').value;
    const price = document.getElementById('event-price').value.trim();
    const paymentMethod = document.getElementById('payment-method').value;
    const eventNotes = document.getElementById('event-notes').value.trim();

    const churrasco = document.getElementById('churrasco-btn').classList.contains('active') ? 'Sim' : 'Não';
    const salgados = document.getElementById('salgados-btn').classList.contains('active') ? 'Sim' : 'Não';
    const bebidas = document.getElementById('bebidas-btn').classList.contains('active') ? 'Sim' : 'Não';

    // Required fields validation - including qtdpessoas as number > 0
    if (!clientName || !eventName || !qtdpessoas || Number(qtdpessoas) <= 0 || !eventDateRaw || !eventStartTime || !eventEndTime || !price || !paymentMethod) {
        alert('Por favor, preencha todos os campos obrigatórios corretamente.');
        return;
    }

    // Format date for display dd/mm/yyyy
    const eventDate = eventDateRaw.split('-').reverse().join('/');

    const eventObj = {
        clientName,
        eventName,
        qtdpessoas,
        eventDate,
        eventStartTime,
        eventEndTime,
        price,
        paymentMethod,
        eventNotes,
        churrasco,
        salgados,
        bebidas
    };

    const eventsList = document.getElementById('events-list');

    // If editing an existing event (selectedEventCard), update it. Otherwise, create new.
    if (selectedEventCard) {
        selectedEventCard.innerHTML = `
            <strong>${eventObj.eventName}</strong>
            <p><strong>Cliente:</strong> ${eventObj.clientName}</p>
            <p><strong>Quantidade de Pessoas:</strong> ${eventObj.qtdpessoas}</p>
            <p><strong>Data:</strong> ${eventObj.eventDate}</p>
            <p><strong>Início:</strong> ${eventObj.eventStartTime}</p>
            <p><strong>Fim:</strong> ${eventObj.eventEndTime}</p>
            <p><strong>Preço:</strong> R$ ${eventObj.price}</p>
            <p><strong>Forma de Pagamento:</strong> ${eventObj.paymentMethod}</p>
            <p><strong>Serviços:</strong> Churrasco: ${eventObj.churrasco}, Salgados: ${eventObj.salgados}, Bebidas: ${eventObj.bebidas}</p>
            <p><strong>Observações:</strong> ${eventObj.eventNotes}</p>
            <span class="edit-icon" title="Editar evento">✏️</span>
        `;
        // Remove selection highlight and reset selection
        selectedEventCard.classList.remove('selected');
        selectedEventCard = null;
    } else {
        // Create new event card element
        const eventCard = document.createElement('div');
        eventCard.className = 'event-card';
        eventCard.innerHTML = `
            <strong>${eventObj.eventName}</strong>
            <p><strong>Cliente:</strong> ${eventObj.clientName}</p>
            <p><strong>Quantidade de Pessoas:</strong> ${eventObj.qtdpessoas}</p>
            <p><strong>Data:</strong> ${eventObj.eventDate}</p>
            <p><strong>Início:</strong> ${eventObj.eventStartTime}</p>
            <p><strong>Fim:</strong> ${eventObj.eventEndTime}</p>
            <p><strong>Preço:</strong> R$ ${eventObj.price}</p>
            <p><strong>Forma de Pagamento:</strong> ${eventObj.paymentMethod}</p>
            <p><strong>Serviços:</strong> Churrasco: ${eventObj.churrasco}, Salgados: ${eventObj.salgados}, Bebidas: ${eventObj.bebidas}</p>
            <p><strong>Observações:</strong> ${eventObj.eventNotes}</p>
            <span class="edit-icon" title="Editar evento">✏️</span>
        `;

        // Add event listeners for selection and editing on the new card
        eventCard.addEventListener('click', () => selectEvent(eventCard));
        eventCard.querySelector('.edit-icon').addEventListener('click', (e) => {
            e.stopPropagation(); // prevent select toggle
            confirmEdit(eventObj);
        });

        eventsList.appendChild(eventCard);
    }

    clearFields();
}

// Exclude selected event
function deleteEvent() {
    if (!selectedEventCard) {
        alert('Selecione um evento para excluir.');
        return;
    }
    const confirmDelete = confirm('Você realmente deseja excluir esse evento?');
    if (confirmDelete) {
        selectedEventCard.remove();
        selectedEventCard = null;
    }
}

// Archive event - just alert placeholder (require clarification)
function archiveEvent() {
    if (!selectedEventCard) {
        alert('Selecione um evento para arquivar.');
        return;
    }
    alert('Funcionalidade de arquivar evento estará disponível em breve.');
}

// Generate PDF - just alert placeholder (require clarification or 3rd party library)
function generatePDF() {
    alert('Funcionalidade Gerar PDF estará disponível em breve.');
}

// Wiring button clicks
document.getElementById('save-event-btn').addEventListener('click', saveEvent);
document.getElementById('clear-fields-btn').addEventListener('click', clearFields);
document.getElementById('delete-event-btn').addEventListener('click', deleteEvent);
document.getElementById('archive-event-btn').addEventListener('click', archiveEvent);
document.getElementById('generate-pdf-btn').addEventListener('click', generatePDF);

