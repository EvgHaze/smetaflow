(() => {
      const defaults = [
        { id: 'walls', name: 'Ремонт стен', unit: 'м²', priceText: 'за м²', price: 2500, qty: 30, on: true },
        { id: 'floors', name: 'Ремонт полов', unit: 'м²', priceText: 'за м²', price: 1800, qty: 20, on: true },
        { id: 'electrics', name: 'Электрика', unit: 'точка', priceText: 'за точку', price: 1200, qty: 10, on: true },
        { id: 'demolition', name: 'Демонтаж', unit: 'м²', priceText: 'за м²', price: 900, qty: 20, on: false }
      ];
      const labels = ['Расчёт', 'Заявка', 'Смета', 'Принятие', 'Депозит'];
      const numberFormat = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
      const stepsEl = document.getElementById('demo-steps');
      const box = document.getElementById('demo-box');

      let state = {
        step: 0,
        services: defaults.map((item) => ({ ...item })),
        name: 'Иван Петров',
        email: 'client@example.com',
        paid: false
      };

      const money = (value) => numberFormat.format(value);
      const selected = () => state.services.filter((service) => service.on);
      const total = () => selected().reduce((sum, service) => sum + service.qty * service.price, 0);
      const deposit = () => Math.round(total() * 0.3);
      const lines = () => selected().map((service) =>
        `<div class="demo-line"><span>${service.name} · ${service.qty} ${service.unit}</span><b>${money(service.qty * service.price)}</b></div>`
      ).join('');

      function renderSteps() {
        stepsEl.innerHTML = labels.map((label, index) => {
          const stateClass = index === state.step ? 'active' : (index < state.step ? 'done' : '');
          return `<li class="${stateClass}"><span>${index + 1}</span>${label}</li>`;
        }).join('');
      }

      function render() {
        renderSteps();
        if (state.step === 0) renderEstimate();
        if (state.step === 1) renderRequest();
        if (state.step === 2) renderQuote();
        if (state.step === 3) renderClientQuote();
        if (state.step === 4) renderDeposit();
        bindActions();
      }

      function renderEstimate() {
        box.innerHTML = `
          <h2>Клиент считает услугу</h2>
          <p class="step-caption">Отметьте услуги и количество — итог обновляется сразу.</p>
          <div id="services-list">
            ${state.services.map((service) => `
              <div class="demo-service">
                <input type="checkbox" id="on-${service.id}" data-service="on" data-id="${service.id}" ${service.on ? 'checked' : ''}>
                <label for="on-${service.id}">${service.name}<span class="unit">${money(service.price)} ${service.priceText || 'за ' + service.unit}</span></label>
                <div class="qty"><input type="number" min="0" step="1" value="${service.qty}" data-service="qty" data-id="${service.id}" aria-label="Количество: ${service.name}"><span class="unit">${service.unit}</span></div>
              </div>
            `).join('')}
          </div>
          <div class="demo-total"><span>Предварительная оценка</span><b id="estimate-total">${money(total())}</b></div>
          <div class="demo-deposit"><span>Депозит 30% (в смете)</span><b id="estimate-deposit">${money(deposit())}</b></div>
          <div class="demo-client-fields">
            <div><label for="demo-name">Имя клиента</label><input id="demo-name" type="text" value="${escapeHtml(state.name)}" maxlength="80"></div>
            <div><label for="demo-email">Email клиента</label><input id="demo-email" type="email" value="${escapeHtml(state.email)}" maxlength="120"></div>
          </div>
          <div class="demo-actions">
            <button class="btn" type="button" data-next="1">Оставить заявку →</button>
            <span class="fine">Демо: данные не отправляются.</span>
          </div>
        `;
        box.querySelectorAll('[data-service]').forEach((input) => {
          input.addEventListener('input', () => {
            const service = state.services.find((item) => item.id === input.dataset.id);
            if (!service) return;
            if (input.dataset.service === 'on') service.on = input.checked;
            if (input.dataset.service === 'qty') service.qty = Math.max(0, Number(input.value) || 0);
            const totalEl = document.getElementById('estimate-total');
            const depositEl = document.getElementById('estimate-deposit');
            if (totalEl) totalEl.textContent = money(total());
            if (depositEl) depositEl.textContent = money(deposit());
          });
        });
      }

      function rememberClient() {
        const nameEl = document.getElementById('demo-name');
        const emailEl = document.getElementById('demo-email');
        if (nameEl && nameEl.value.trim()) state.name = nameEl.value.trim();
        if (emailEl && emailEl.value.trim()) state.email = emailEl.value.trim();
      }

      function renderRequest() {
        box.innerHTML = `
          <h2>Заявка в админке</h2>
          <p class="step-caption">Клиент нажал «Оставить заявку». Теперь у вас есть контакт и расчёт.</p>
          <div class="demo-card">
            <span class="number">Заявка № 104 · новая</span>
            <div class="demo-line"><span>Клиент</span><b>${escapeHtml(state.name)}</b></div>
            <div class="demo-line"><span>Email</span><b>${escapeHtml(state.email)}</b></div>
            ${lines()}
          </div>
          <div class="demo-total"><span>Итого</span><b>${money(total())}</b></div>
          <div class="demo-actions">
            <button class="btn" type="button" data-next="2">Создать смету →</button>
            <button class="btn btn-ghost" type="button" data-prev>Назад</button>
          </div>
        `;
      }

      function renderQuote() {
        box.innerHTML = `
          <h2>Смета готова</h2>
          <p class="step-caption">Проверьте позиции и отправьте клиенту одну ссылку.</p>
          <div class="demo-card">
            <span class="number">Смета № 104 · черновик</span>
            <div class="demo-line"><span>Клиент</span><b>${escapeHtml(state.name)}</b></div>
            ${lines()}
          </div>
          <div class="demo-total"><span>Итого</span><b>${money(total())}</b></div>
          <div class="demo-deposit"><span>Депозит 30%</span><b>${money(deposit())}</b></div>
          <div class="demo-actions">
            <button class="btn" type="button" data-next="3">Отправить клиенту →</button>
            <button class="btn btn-ghost" type="button" data-prev>Назад</button>
          </div>
        `;
      }

      function renderClientQuote() {
        box.innerHTML = `
          <h2>Клиент открыл смету</h2>
          <p class="step-caption">Одна страница без личного кабинета: принять или отклонить.</p>
          <div class="demo-card">
            <span class="number">Смета № 104 · действительна 14 дней</span>
            ${lines()}
          </div>
          <div class="demo-total"><span>Итого</span><b>${money(total())}</b></div>
          <div class="demo-deposit"><span>Депозит 30%</span><b>${money(deposit())}</b></div>
          <div class="demo-actions">
            <button class="btn" type="button" data-accept>Принять смету</button>
            <button class="btn btn-ghost" type="button" data-reset>Отклонить</button>
            <button class="btn btn-ghost" type="button" data-prev>Назад</button>
          </div>
        `;
      }

      function renderDeposit() {
        if (state.paid) {
          box.innerHTML = `
            <h2>Готово</h2>
            <p class="step-caption">В продукте здесь заказ получил бы статус «депозит оплачен», а вы — уведомление.</p>
            <div class="demo-message">Демо-оплата прошла. В реальном сценарии клиент платит по вашей платёжной ссылке (ЮKassa, CloudPayments, СБП и т.п.).</div>
            <div class="demo-card">
              <span class="number">Смета № 104 · принята · депозит оплачен</span>
              <div class="demo-line"><span>Клиент</span><b>${escapeHtml(state.name)}</b></div>
              <div class="demo-line"><span>Депозит</span><b>${money(deposit())}</b></div>
              <div class="demo-line"><span>Остаток</span><b>${money(total() - deposit())}</b></div>
            </div>
            <div class="demo-actions">
              <button class="btn btn-ghost" type="button" data-reset>Начать заново</button>
            </div>
          `;
          return;
        }
        box.innerHTML = `
          <h2>Смета принята</h2>
          <p class="step-caption">Клиент нажал «Принять». Теперь — депозит по вашей ссылке.</p>
          <div class="demo-card">
            <span class="number">Смета № 104 · принята</span>
            <div class="demo-line"><span>Клиент</span><b>${escapeHtml(state.name)}</b></div>
            <div class="demo-line"><span>Депозит 30%</span><b>${money(deposit())}</b></div>
            <div class="demo-line"><span>Остаток</span><b>${money(total() - deposit())}</b></div>
          </div>
          <div class="demo-message">В демо оплата не выполняется. Нажмите кнопку, чтобы посмотреть, как выглядел бы следующий статус.</div>
          <div class="demo-actions">
            <button class="btn" type="button" data-pay>Оплатить депозит (демо)</button>
            <button class="btn btn-ghost" type="button" data-prev>Назад</button>
          </div>
        `;
      }

      function bindActions() {
        box.querySelectorAll('[data-next]').forEach((button) => {
          button.addEventListener('click', () => {
            rememberClient();
            state.step = Number(button.dataset.next);
            render();
          });
        });
        box.querySelectorAll('[data-prev]').forEach((button) => {
          button.addEventListener('click', () => {
            rememberClient();
            state.step = Math.max(0, state.step - 1);
            render();
          });
        });
        box.querySelectorAll('[data-accept]').forEach((button) => {
          button.addEventListener('click', () => { state.paid = false; state.step = 4; render(); });
        });
        box.querySelectorAll('[data-pay]').forEach((button) => {
          button.addEventListener('click', () => { state.paid = true; render(); });
        });
        box.querySelectorAll('[data-reset]').forEach((button) => {
          button.addEventListener('click', () => {
            state = { step: 0, services: defaults.map((item) => ({ ...item })), name: 'Иван Петров', email: 'client@example.com', paid: false };
            render();
          });
        });
      }

      function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
      }

      render();
    })();
