// script.js - общая логика приложения с отладочными сообщениями

console.log('=== script.js ЗАГРУЖЕН ===');
console.log('Время загрузки:', new Date().toLocaleTimeString());

// DOM элементы стартовой страницы
console.log('Поиск элементов...');
const startBtn = document.getElementById('startBtn');
const continueBtn = document.getElementById('continueBtn');
const exitBtn = document.getElementById('exitBtn');

console.log('startBtn найден:', startBtn);
console.log('continueBtn найден:', continueBtn);
console.log('exitBtn найден:', exitBtn);

// Элементы статистики
const lastScore = document.getElementById('lastScore');
const lastLevel = document.getElementById('lastLevel');
const lastTime = document.getElementById('lastTime');
const bestScore = document.getElementById('bestScore');
const gamesPlayed = document.getElementById('gamesPlayed');
const totalTime = document.getElementById('totalTime');

console.log('Элементы статистики найдены:', {
    lastScore: !!lastScore,
    lastLevel: !!lastLevel,
    lastTime: !!lastTime,
    bestScore: !!bestScore,
    gamesPlayed: !!gamesPlayed,
    totalTime: !!totalTime
});

// Проверка состояния DOM
console.log('Состояние DOM:', document.readyState);
console.log('GameStorage доступен:', typeof GameStorage !== 'undefined');

// Инициализация при загрузке страницы
function initializePage() {
    console.log('=== ФУНКЦИЯ initializePage ВЫЗВАНА ===');
    
    console.log('🎮 Игра "Три в ряд" загружается...');
    
    // Загружаем статистику
    console.log('Загрузка статистики...');
    loadPlayerStats();
    
    // Проверяем, есть ли сохраненная игра
    console.log('Проверка сохранений...');
    const savedGame = GameStorage ? GameStorage.loadGameState() : null;
    
    if (savedGame) {
        console.log('Найдено сохранение игры:', savedGame);
        if (continueBtn) {
            continueBtn.style.display = 'flex';
            continueBtn.innerHTML = `<i class="fas fa-redo"></i> Продолжить (${savedGame.score} очков)`;
            console.log('Кнопка "Продолжить" обновлена');
        }
    } else {
        console.log('Сохранений не найдено');
        if (continueBtn) {
            continueBtn.style.display = 'none';
        }
    }
    
    // Назначаем обработчики событий
    console.log('Назначение обработчиков...');
    
    if (startBtn) {
        console.log('Назначаем обработчик на startBtn');
        startBtn.addEventListener('click', startNewGame);
        startBtn.addEventListener('click', function() {
            console.log('Кнопка startBtn нажата!');
        });
    } else {
        console.error('startBtn не найден!');
    }
    
    if (continueBtn) {
        console.log('Назначаем обработчик на continueBtn');
        continueBtn.addEventListener('click', continueGame);
        continueBtn.addEventListener('click', function() {
            console.log('Кнопка continueBtn нажата!');
        });
    } else {
        console.warn('continueBtn не найден или скрыт');
    }
    
    if (exitBtn) {
        console.log('Назначаем обработчик на exitBtn');
        exitBtn.addEventListener('click', exitGame);
        exitBtn.addEventListener('click', function() {
            console.log('Кнопка exitBtn нажата!');
        });
    } else {
        console.error('exitBtn не найден!');
    }
    
    // Тестовый обработчик для проверки
    console.log('Добавляем тестовый обработчик...');
    document.body.addEventListener('click', function(e) {
        if (e.target.tagName === 'BUTTON') {
            console.log('Кликнута кнопка:', e.target.id, e.target.textContent);
        }
    });
    
    console.log('=== ИНИЦИАЛИЗАЦИЯ ЗАВЕРШЕНА ===');
}

// Функция загрузки статистики игрока
function loadPlayerStats() {
    console.log('Функция loadPlayerStats вызвана');
    
    if (!GameStorage) {
        console.error('GameStorage не доступен!');
        return;
    }
    
    // Загружаем информацию о последней игре
    const lastGame = GameStorage.loadLastGameInfo();
    if (lastGame) {
        console.log('Загружена последняя игра:', lastGame);
        if (lastScore) lastScore.textContent = lastGame.score;
        if (lastLevel) lastLevel.textContent = lastGame.level;
        if (lastTime) lastTime.textContent = formatTime(lastGame.gameTime);
    } else {
        console.log('Информация о последней игре отсутствует');
    }
    
    // Загружаем общую статистику
    const playerStats = GameStorage.loadPlayerStats();
    if (playerStats) {
        console.log('Загружена статистика игрока:', playerStats);
        if (bestScore) bestScore.textContent = playerStats.bestScore;
        if (gamesPlayed) gamesPlayed.textContent = playerStats.gamesPlayed;
        if (totalTime) totalTime.textContent = formatTime(playerStats.totalTime);
    } else {
        console.log('Статистика игрока отсутствует');
    }
}

// Форматирование времени (секунды в мм:сс)
function formatTime(seconds) {
    if (!seconds) return '0:00';
    
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Начать новую игру
function startNewGame() {
    console.log('=== ФУНКЦИЯ startNewGame ВЫЗВАНА ===');
    console.log('Запуск новой игры...');
    
    // Показываем индикатор загрузки
    if (startBtn) {
        startBtn.classList.add('loading');
        startBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Загрузка...';
        console.log('Индикатор загрузки показан');
    }
    
    // Очищаем старое сохранение
    if (GameStorage) {
        GameStorage.clearGameState();
        console.log('Старое сохранение очищено');
    }
    
    // Сохраняем время начала новой игры
    const gameStartInfo = {
        score: 0,
        level: 1,
        gameTime: 0,
        date: Date.now()
    };
    
    if (GameStorage) {
        GameStorage.saveLastGameInfo(gameStartInfo);
        console.log('Информация о начале игры сохранена');
    }
    
    // Переходим на страницу игры через 1 секунду
    console.log('Переход на game.html через 1 секунду...');
    setTimeout(() => {
        console.log('Выполняется переход на game.html');
        window.location.href = 'game.html?mode=new';
    }, 1000);
}

// Продолжить сохраненную игру
function continueGame() {
    console.log('=== ФУНКЦИЯ continueGame ВЫЗВАНА ===');
    console.log('Продолжение сохраненной игры...');
    
    // Показываем индикатор загрузки
    if (continueBtn) {
        continueBtn.classList.add('loading');
        continueBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Загрузка...';
        console.log('Индикатор загрузки показан');
    }
    
    // Переходим на страницу игры через 1 секунду
    console.log('Переход на game.html через 1 секунду...');
    setTimeout(() => {
        console.log('Выполняется переход на game.html');
        window.location.href = 'game.html?mode=continue';
    }, 1000);
}

// Выйти из игры
function exitGame() {
    console.log('=== ФУНКЦИЯ exitGame ВЫЗВАНА ===');
    console.log('Выход из игры...');
    
    // Показываем подтверждение
    if (confirm('Вы уверены, что хотите выйти?')) {
        console.log('Пользователь подтвердил выход');
        // Можно добавить анимацию выхода
        document.body.style.opacity = '0.7';
        
        setTimeout(() => {
            alert('Спасибо за игру! Возвращайтесь скорее! 🎮');
            console.log('Сообщение о выходе показано');
        }, 500);
    } else {
        console.log('Пользователь отменил выход');
    }
}

// Показать сообщение об ошибке
function showError(message) {
    console.error('Показана ошибка:', message);
    if (GameStorage) {
        GameStorage.showNotification(message, 'error');
    }
}

// Показать сообщение об успехе
function showSuccess(message) {
    console.log('Показано сообщение об успехе:', message);
    if (GameStorage) {
        GameStorage.showNotification(message, 'success');
    }
}

// Утилита для генерации случайного числа в диапазоне
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Утилита для перемешивания массива
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Ожидание загрузки DOM
console.log('Ожидание загрузки DOM...');

if (document.readyState === 'loading') {
    // Документ еще загружается
    console.log('Документ загружается, ждем DOMContentLoaded...');
    document.addEventListener('DOMContentLoaded', function() {
        console.log('=== DOMContentLoaded СРАБОТАЛ ===');
        console.log('Все элементы DOM доступны');
        initializePage();
    });
} else {
    // Документ уже загружен
    console.log('Документ уже загружен, запускаем инициализацию');
    setTimeout(initializePage, 100); // Небольшая задержка для надежности
}

// Обработчик ошибок
window.addEventListener('error', function(e) {
    console.error('Глобальная ошибка:', e.message);
    console.error('Файл:', e.filename);
    console.error('Строка:', e.lineno);
    console.error('Колонка:', e.colno);
    console.error('Ошибка:', e.error);
});

// Тестовая функция для проверки из консоли
window.testButtons = function() {
    console.log('=== ТЕСТ КНОПОК ===');
    console.log('1. Проверка наличия кнопок:');
    console.log('   startBtn:', document.getElementById('startBtn'));
    console.log('   continueBtn:', document.getElementById('continueBtn'));
    console.log('   exitBtn:', document.getElementById('exitBtn'));
    
    console.log('2. Проверка обработчиков:');
    const btn = document.getElementById('startBtn');
    if (btn) {
        const handlers = btn.onclick ? [btn.onclick] : [];
        console.log('   Обработчиков на startBtn:', handlers.length);
    }
    
    console.log('3. Тестовый клик (только в консоли):');
    console.log('   Введите: document.getElementById("startBtn").click()');
};

console.log('=== КОНЕЦ ЗАГРУЗКИ script.js ===');