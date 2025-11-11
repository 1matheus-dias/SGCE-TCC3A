// public/js/agd.js
(function () {
    const calendarTable = document.getElementById("calendar-table");
    const monthYear = document.getElementById("month-year");
    if (!calendarTable || !monthYear) return; // nada pra fazer nesta página
  
    // evita reinicializar se já foi
    if (window.__basicCalendarInit) return;
    window.__basicCalendarInit = true;
  
    let currentDate = new Date();
  
    function renderCalendar(date) {
      const year = date.getFullYear();
      const month = date.getMonth();
  
      const monthNames = [
        "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
      ];
  
      monthYear.textContent = `${monthNames[month]} ${year}`;
  
      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
  
      calendarTable.innerHTML = `
        <thead>
          <tr>
            <th>Dom</th><th>Seg</th><th>Ter</th><th>Qua</th>
            <th>Qui</th><th>Sex</th><th>Sáb</th>
          </tr>
        </thead>
        <tbody></tbody>
      `;
  
      const tbody = calendarTable.querySelector("tbody");
      let row = document.createElement("tr");
  
      for (let i = 0; i < firstDay; i++) {
        row.appendChild(document.createElement("td"));
      }
  
      for (let day = 1; day <= daysInMonth; day++) {
        if (row.children.length === 7) {
          tbody.appendChild(row);
          row = document.createElement("tr");
        }
  
        const cell = document.createElement("td");
        const button = document.createElement("button");
        const dateNumber = document.createElement("div");
        dateNumber.className = "date-number";
        dateNumber.textContent = day;
  
        button.appendChild(dateNumber);
        button.onclick = () => {
          alert(`Você clicou no dia ${day}/${month + 1}/${year}`);
        };
        cell.appendChild(button);
        row.appendChild(cell);
      }
  
      while (row.children.length < 7) {
        row.appendChild(document.createElement("td"));
      }
  
      tbody.appendChild(row);
    }
  
    function changeMonth(offset) {
      currentDate.setMonth(currentDate.getMonth() + offset);
      renderCalendar(currentDate);
    }
  
    // expõe de forma segura (não sobrescreve se já existir na página)
    if (!window.changeMonth) window.changeMonth = changeMonth;
    if (!window.renderCalendarBasic) window.renderCalendarBasic = renderCalendar;
  
    // inicia
    renderCalendar(currentDate);
  })();
  