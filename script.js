const parkingApp = {
    selectedHours: 2,
    pricePerHour: 50,
    timerInterval: null,
    currentName: '',
    currentAddress: '',
    isParkingAvailable: true,
    
    // === НОВЫЕ СВОЙСТВА ДЛЯ ПРОДЛЕНИЯ ===
    isExtending: false,           // Режим продления активной сессии
    originalHours: 0,             // Изначально купленные часы
    remainingSeconds: 0,          // Оставшееся время в секундах (для расчёта)
    basePricePaid: 0,             // Уже оплаченная сумма
    // =====================================

    get total() {
        return this.pricePerHour * this.selectedHours;
    }
};

function showToast(msg) {
    const toast = document.getElementById('toast');
    document.getElementById('toastMessage').textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

function goToDetails(name, address, free, price, available) {
    // 1. ЖЁСТКИЙ СБРОС DOM ПЕРЕД ЛОГИКОЙ
    document.querySelectorAll('.time-option').forEach(btn => {
        btn.classList.remove('selected', 'disabled');
        btn.style.pointerEvents = '';
    });
    const payBtn = document.getElementById('payBtn');
    if (payBtn) {
        payBtn.classList.remove('btn-disabled');
        payBtn.disabled = false;
        payBtn.style.pointerEvents = '';
    }

    // 2. Установка состояния
    parkingApp.isParkingAvailable = !!available;
    parkingApp.currentName = name;
    parkingApp.currentAddress = address;
    parkingApp.pricePerHour = parseInt(price) || 50;

    // 3. Обновление текстов
    document.getElementById('detailName').textContent = name;
    document.getElementById('detailAddress').textContent = address + ' • 200м от вас';
    const detailsContent = document.querySelector('.details-content');
if (parkingApp.isExtending) {
    detailsContent.classList.add('extend-mode');
    // Добавляем бейдж "Продление"
    const badge = document.createElement('div');
    badge.className = 'extend-badge';
    badge.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M21 12a9 9 0 11-6.22-8.55M21 3v6h-6"/></svg>Продление сессии`;
    detailsContent.insertBefore(badge, detailsContent.firstChild);
} else {
    detailsContent.classList.remove('extend-mode');
    // Удаляем бейдж если есть
    const existingBadge = detailsContent.querySelector('.extend-badge');
    if (existingBadge) existingBadge.remove();
}
    // 4. Логика статуса и кнопок
    const badge = document.getElementById('statusBadge');
    if (parkingApp.isParkingAvailable) {
        document.getElementById('detailPrice').textContent = price;
        badge.className = 'status-badge free';
        badge.innerHTML = `<div class="status-dot"></div>Свободно мест: <span id="detailFree">${free}</span>`;
        parkingApp.selectedHours = 2;
        const defaultTime = document.querySelector('.time-option[data-hours="2"]');
        if (defaultTime) defaultTime.classList.add('selected');
    } else {
        document.getElementById('detailPrice').textContent = 'Мест нет';
        badge.className = 'status-badge busy';
        badge.innerHTML = `<div class="status-dot"></div>Мест нет`;
        parkingApp.selectedHours = 0;
        document.querySelectorAll('.time-option').forEach(opt => {
            opt.classList.add('disabled');
            opt.classList.remove('selected');
            opt.style.pointerEvents = 'none';
        });
    }

    updatePrices();
    updatePayButton();

    // 5. Переход
    document.getElementById('screen1').className = 'screen hidden-left';
    document.getElementById('screen2').className = 'screen active';
}

function updatePrices() {
    document.getElementById('price1').textContent = (parkingApp.pricePerHour * 1) + ' ₽';
    document.getElementById('price2').textContent = (parkingApp.pricePerHour * 2) + ' ₽';
    document.getElementById('price3').textContent = (parkingApp.pricePerHour * 3) + ' ₽';
}

function selectTime(el, hours) {
    if (!parkingApp.isParkingAvailable) return;
    document.querySelectorAll('.time-option').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');
    parkingApp.selectedHours = hours;
    updatePayButton();
}

function updatePayButton() {
    const btn = document.getElementById('payBtn');
    if (!btn) return;
    
    if (!parkingApp.isParkingAvailable) {
        btn.textContent = 'Парковка занята';
        btn.classList.add('btn-disabled');
        btn.disabled = true;
    } else if (parkingApp.selectedHours === 0) {
        btn.textContent = 'Выберите время';
        btn.classList.add('btn-disabled');
        btn.disabled = true;
    } else {
        // === ЛОГИКА ПРОДЛЕНИЯ ===
        if (parkingApp.isExtending) {
            const additionalPrice = parkingApp.pricePerHour * parkingApp.selectedHours;
            const newTotalHours = parkingApp.originalHours + parkingApp.selectedHours;
            btn.innerHTML = `Оплатить +${additionalPrice} ₽ <small style="opacity:0.8;font-weight:400">(${newTotalHours} ч всего)</small>`;
        } else {
            // Обычный режим
            const total = parkingApp.total;
            btn.textContent = 'Оплатить ' + total + ' ₽';
        }
        // ======================
        
        btn.classList.remove('btn-disabled');
        btn.disabled = false;
    }
}

function handlePay() {
    if (!parkingApp.isParkingAvailable || parkingApp.selectedHours === 0) {
        showToast('Невозможно оплатить. Проверьте доступность парковки и выберите время.');
        return;
    }
    goToSuccess();
}

function goBack() {
    parkingApp.isParkingAvailable = true;
    parkingApp.selectedHours = 2;

    const timeOptions = document.querySelectorAll('.time-option');
    timeOptions.forEach(opt => {
        opt.classList.remove('disabled');
        opt.classList.remove('selected');
        opt.style.pointerEvents = '';
    });
    const defaultTime = document.querySelector('.time-option[data-hours="2"]');
    if (defaultTime) defaultTime.classList.add('selected');

    const payBtn = document.getElementById('payBtn');
    if (payBtn) {
        payBtn.classList.remove('btn-disabled');
        payBtn.disabled = false;
        payBtn.style.pointerEvents = '';
        payBtn.textContent = 'Оплатить ' + (parkingApp.pricePerHour * 2) + ' ₽';
    }

    document.getElementById('screen2').className = 'screen hidden-right';
    document.getElementById('screen1').className = 'screen active';
}

function goToSuccess() {
    if (!parkingApp.isParkingAvailable || parkingApp.selectedHours === 0) {
        showToast('Невозможно оплатить. Проверьте доступность парковки и выберите время.');
        return;
    }
    
    // === ЛОГИКА ПРОДЛЕНИЯ ===
    let totalSeconds, displayHours;
    
    if (parkingApp.isExtending) {
        // Продление: добавляем новые часы к оставшемуся времени
        const additionalSeconds = parkingApp.selectedHours * 3600;
        totalSeconds = parkingApp.remainingSeconds + additionalSeconds;
        displayHours = parkingApp.originalHours + parkingApp.selectedHours;
        
        // Сбрасываем флаг продления после успешного платежа
        parkingApp.isExtending = false;
        parkingApp.originalHours = 0;
        parkingApp.basePricePaid = 0;
    } else {
        // Новая парковка: стандартный расчёт
        totalSeconds = parkingApp.selectedHours * 3600;
        displayHours = parkingApp.selectedHours;
    }
    // ======================
    
    const now = new Date();
    now.setMilliseconds(now.getMilliseconds() + totalSeconds * 1000);
    const until = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

    document.getElementById('receiptName').textContent = parkingApp.currentName;
    document.getElementById('receiptAddress').textContent = parkingApp.currentAddress;
    
    // === Отображение правильной суммы в чеке ===
    const receiptPrice = document.getElementById('receiptPrice');
    if (parkingApp.isExtending) {
        // Показываем только доплату
        receiptPrice.textContent = (parkingApp.pricePerHour * parkingApp.selectedHours) + ' ₽';
    } else {
        receiptPrice.textContent = parkingApp.total + ' ₽';
    }
    // =========================================
    
    document.getElementById('receiptUntil').textContent = until;

    document.getElementById('screen2').className = 'screen hidden-left';
    document.getElementById('screen3').className = 'screen active';

    startTimer(totalSeconds);
    
    // Обновляем selectedHours для корректного отображения в таймере
    parkingApp.selectedHours = displayHours;
}

function startTimer(totalSeconds) {
    if (totalSeconds <= 0) {
        console.error("Некорректное время для таймера:", totalSeconds);
        const timerDisplay = document.getElementById('timerDisplay');
        if (timerDisplay) timerDisplay.textContent = "00:00:00";
        return;
    }

    if (parkingApp.timerInterval) clearInterval(parkingApp.timerInterval);

    let remaining = totalSeconds;
    const timerDisplay = document.getElementById('timerDisplay');
    
    if (!timerDisplay) {
        console.error("Элемент #timerDisplay не найден!");
        return;
    }

    function tick() {
        if (remaining <= 0) {
            clearInterval(parkingApp.timerInterval);
            showToast('Время парковки истекло.');
            return;
        }
        const h = Math.floor(remaining / 3600);
        const m = Math.floor((remaining % 3600) / 60);
        const s = remaining % 60;
        timerDisplay.textContent = 
            String(h).padStart(2, '0') + ':' +
            String(m).padStart(2, '0') + ':' +
            String(s).padStart(2, '0');
        remaining--;
    }

    tick();
    parkingApp.timerInterval = setInterval(tick, 1000);
}

function goToMap() {
    if (parkingApp.timerInterval) clearInterval(parkingApp.timerInterval);
    document.getElementById('screen3').className = 'screen hidden-right';
    document.getElementById('screen1').className = 'screen active';
}
function extendParkingTime() {
    // Сохраняем текущее состояние сессии
    parkingApp.isExtending = true;
    parkingApp.originalHours = parkingApp.selectedHours;
    parkingApp.basePricePaid = parkingApp.total;
    
    // Сохраняем оставшееся время из таймера (парсим из строки "ЧЧ:ММ:СС")
    const timerText = document.getElementById('timerDisplay')?.textContent || "00:00:00";
    const [h, m, s] = timerText.split(':').map(Number);
    parkingApp.remainingSeconds = h * 3600 + m * 60 + s;
    
    // Возвращаемся на экран деталей той же парковки
    document.getElementById('screen3').className = 'screen hidden-right';
    document.getElementById('screen2').className = 'screen active';
    
    // Обновляем заголовок и цену для режима продления
    const detailTitle = document.querySelector('.detail-title');
    if (detailTitle) {
        detailTitle.textContent = 'Продление парковки';
        detailTitle.style.color = '#0ea5e9'; // Визуальный акцент
    }
    
    // Блокируем изменение парковки (только время)
    updatePayButton();
}
// Фильтры
document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', function () {
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        this.classList.add('active');
    });
});
// === Обработчик кнопки продления ===
document.addEventListener('DOMContentLoaded', function() {
    const extendBtn = document.querySelector('#screen3 .btn-secondary');
    if (extendBtn) {
        extendBtn.addEventListener('click', extendParkingTime);
    }
});