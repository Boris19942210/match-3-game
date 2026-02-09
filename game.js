// game.js - полностью исправленная версия игры "Три в ряд"

console.log('🎮 game.js загружается...');

class Match3Game {
    constructor() {
        // Конфигурация игры
        this.BOARD_SIZE = 8;
        this.COLORS_COUNT = 6;
        this.MIN_MATCH = 3;
        this.MAX_COLORS = 8;
        
        // Состояние игры
        this.board = [];
        this.score = 0;
        this.level = 1;
        this.levelTarget = 1000; // 1000 очков для первого уровня
        this.moves = 0;
        this.time = 0;
        this.isPlaying = false;
        this.isPaused = false;
        this.selectedTile = null;
        this.matchedCount = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.specialTiles = 0;
        this.moveHistory = [];
        this.hintsCount = 3;
        
        // Настройки
        this.settings = {
            sound: true,
            music: true,
            animations: true,
            particles: true,
            hints: true,
            autoSave: true,
            difficulty: 'normal',
            vibrations: false,
            volume: 0.8
        };
        
        // Таймер
        this.timerInterval = null;
        this.startTime = null;
        
        // Эффекты
        this.effects = [];
        this.audioElements = {};
        
        // Цветовая статистика
        this.colorStats = {};
        this.initColorStats();
        
        // DOM элементы
        this.initializeDOM();
        
        // Инициализация
        this.init();
    }
    
    // Инициализация DOM элементов
    initializeDOM() {
        console.log('Инициализация DOM элементов...');
        
        // Основные элементы
        this.boardElement = document.getElementById('board');
        this.effectsContainer = document.getElementById('effects');
        
        // Элементы статистики
        this.scoreElement = document.getElementById('score');
        this.levelElement = document.getElementById('level');
        this.timerElement = document.getElementById('timer');
        this.movesElement = document.getElementById('moves');
        this.matchedCountElement = document.getElementById('matchedCount');
        this.comboElement = document.getElementById('combo');
        this.maxComboElement = document.getElementById('maxCombo');
        this.specialTilesElement = document.getElementById('specialTiles');
        this.bestScoreMiniElement = document.getElementById('bestScoreMini');
        this.levelProgressElement = document.getElementById('levelProgress');
        this.levelChartElement = document.getElementById('levelChart');
        this.targetScoreElement = document.getElementById('targetScore');
        this.levelTargetElement = document.getElementById('levelTarget');
        
        // Элементы комбо
        this.comboDisplay = document.getElementById('comboDisplay');
        this.comboCounter = document.getElementById('comboCounter');
        this.comboValueElement = document.getElementById('comboValue');
        this.comboBonusElement = document.getElementById('comboBonus');
        this.multiplierElement = document.getElementById('multiplier');
        
        // Кнопки управления
        this.hintBtn = document.getElementById('hintBtn');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.saveBtn = document.getElementById('saveBtn');
        this.exitBtn = document.getElementById('exitBtn');
        this.resumeBtn = document.getElementById('resumeBtn');
        this.menuBtn = document.getElementById('menuBtn');
        this.soundToggle = document.getElementById('soundToggle');
        this.musicToggle = document.getElementById('musicToggle');
        this.helpBtn = document.getElementById('helpBtn');
        this.settingsBtn = document.getElementById('settingsBtn');
        this.achievementsBtn = document.getElementById('achievementsBtn');
        this.timerToggle = document.getElementById('timerToggle');
        
        // Быстрые действия
        this.quickHint = document.getElementById('quickHint');
        this.quickShuffle = document.getElementById('quickShuffle');
        this.quickUndo = document.getElementById('quickUndo');
        
        // Модальные окна
        this.pauseModal = document.getElementById('pauseModal');
        this.helpModal = document.getElementById('helpModal');
        this.settingsModal = document.getElementById('settingsModal');
        this.achievementsModal = document.getElementById('achievementsModal');
        this.levelUpNotification = document.getElementById('levelUpNotification');
        this.comboNotification = document.getElementById('comboNotification');
        this.loadingScreen = document.getElementById('loadingScreen');
        
        // Элементы настроек
        this.soundSetting = document.getElementById('soundSetting');
        this.musicSetting = document.getElementById('musicSetting');
        this.animationsSetting = document.getElementById('animationsSetting');
        this.particlesSetting = document.getElementById('particlesSetting');
        this.hintsSetting = document.getElementById('hintsSetting');
        this.autoSaveSetting = document.getElementById('autoSaveSetting');
        this.difficultySetting = document.getElementById('difficultySetting');
        this.vibrationSetting = document.getElementById('vibrationSetting');
        this.volumeSlider = document.getElementById('volumeSlider');
        
        // Статистика цветов
        this.colorCountElements = {};
        for (let i = 1; i <= 6; i++) {
            this.colorCountElements[i] = document.getElementById(`colorCount${i}`);
        }
        
        // Подсказки
        this.selectionHint = document.getElementById('selectionHint');
        this.hintCountElement = document.getElementById('hintCount');
        
        // Аудио элементы
        this.audioElements = {
            click: document.getElementById('clickSound'),
            match: document.getElementById('matchSound'),
            combo: document.getElementById('comboSound')
        };
        
        console.log('DOM элементы инициализированы');
    }
    
    // Инициализация статистики цветов
    initColorStats() {
        for (let i = 1; i <= 6; i++) {
            this.colorStats[i] = 0;
        }
    }
    
    // Инициализация игры
    init() {
        console.log('🎮 Инициализация игры...');
        
        // Загрузка настроек
        this.loadSettings();
        
        // Загрузка сохраненной игры или создание новой
        this.loadGame();
        
        // Создание игрового поля
        this.createBoard();
        
        // Отрисовка поля
        this.renderBoard();
        
        // Запуск таймера
        this.startTimer();
        
        // Назначение обработчиков событий
        this.setupEventListeners();
        
        // Загрузка горячих клавиш
        this.setupHotkeys();
        
        // Обновление статистики
        this.updateStats();
        this.updateColorStats();
        
        // Сохранение при загрузке
        if (this.settings.autoSave) {
            setTimeout(() => this.saveGame(), 100);
        }
        
        // Запуск игры
        this.isPlaying = true;
        
        console.log('✅ Игра инициализирована');
    }
    
    // Загрузка настроек
    loadSettings() {
        try {
            if (typeof GameStorage !== 'undefined') {
                const savedSettings = GameStorage.loadSettings();
                if (savedSettings) {
                    this.settings = { ...this.settings, ...savedSettings };
                    console.log('Настройки загружены:', this.settings);
                    
                    this.updateSettingsUI();
                }
            }
        } catch (error) {
            console.error('Ошибка загрузки настроек:', error);
        }
    }
    
    // Обновление UI настроек
    updateSettingsUI() {
        if (this.soundToggle) this.soundToggle.classList.toggle('active', this.settings.sound);
        if (this.musicToggle) this.musicToggle.classList.toggle('active', this.settings.music);
        if (this.soundSetting) this.soundSetting.checked = this.settings.sound;
        if (this.musicSetting) this.musicSetting.checked = this.settings.music;
        if (this.animationsSetting) this.animationsSetting.checked = this.settings.animations;
        if (this.particlesSetting) this.particlesSetting.checked = this.settings.particles;
        if (this.hintsSetting) this.hintsSetting.checked = this.settings.hints;
        if (this.autoSaveSetting) this.autoSaveSetting.checked = this.settings.autoSave;
        if (this.vibrationSetting) this.vibrationSetting.checked = this.settings.vibrations;
        if (this.difficultySetting) this.difficultySetting.value = this.settings.difficulty;
        if (this.volumeSlider) this.volumeSlider.value = this.settings.volume * 100;
    }
    
    // Сохранение настроек
    saveSettings() {
        try {
            if (typeof GameStorage !== 'undefined') {
                GameStorage.saveSettings(this.settings);
                console.log('Настройки сохранены:', this.settings);
            }
        } catch (error) {
            console.error('Ошибка сохранения настроек:', error);
        }
    }
    
    // Создание игрового поля
    createBoard() {
        console.log('Создание игрового поля...');
        this.board = [];
        
        for (let row = 0; row < this.BOARD_SIZE; row++) {
            this.board[row] = [];
            for (let col = 0; col < this.BOARD_SIZE; col++) {
                this.board[row][col] = this.getRandomColor();
            }
        }
        
        this.removeInitialMatches();
        console.log('Новое поле создано');
    }
    
    // Получение случайного цвета (1-6)
    getRandomColor() {
        return Math.floor(Math.random() * this.COLORS_COUNT) + 1;
    }
    
    // Удаление начальных совпадений
    removeInitialMatches() {
        console.log('Удаление начальных совпадений...');
        let hasMatches = true;
        let attempts = 0;
        
        while (hasMatches && attempts < 100) {
            hasMatches = false;
            const matches = this.findAllMatches();
            
            if (matches.length > 0) {
                hasMatches = true;
                for (const match of matches) {
                    for (const tile of match) {
                        this.board[tile.row][tile.col] = this.getRandomColor();
                    }
                }
            }
            attempts++;
        }
        
        if (attempts >= 100) {
            console.warn('Не удалось удалить все начальные совпадения');
        }
    }
    
    // Отрисовка игрового поля
    renderBoard() {
        console.log('Отрисовка игрового поля...');
        this.boardElement.innerHTML = '';
        
        for (let row = 0; row < this.BOARD_SIZE; row++) {
            for (let col = 0; col < this.BOARD_SIZE; col++) {
                const tile = document.createElement('div');
                tile.className = 'tile';
                
                const value = this.board[row][col];
                if (typeof value === 'number') {
                    tile.classList.add(`color-${value}`);
                } else if (value === 'bomb') {
                    tile.classList.add('special', 'bomb');
                } else if (value === 'rocket') {
                    tile.classList.add('special', 'rocket');
                }
                
                tile.dataset.row = row;
                tile.dataset.col = col;
                tile.style.setProperty('--row', row);
                tile.style.setProperty('--col', col);
                
                if (this.settings.animations) {
                    tile.style.animationDelay = `${(row * this.BOARD_SIZE + col) * 0.05}s`;
                }
                
                tile.addEventListener('mousedown', (e) => this.handleTileStart(e, row, col));
                tile.addEventListener('touchstart', (e) => this.handleTileStart(e, row, col), { passive: false });
                tile.addEventListener('click', (e) => this.handleTileClick(e, row, col));
                
                this.boardElement.appendChild(tile);
            }
        }
        
        console.log('Поле отрисовано');
    }
    
    // Обработка начала перетаскивания/клика
    handleTileStart(event, row, col) {
        if (this.settings.animations) event.preventDefault();
        if (this.isPaused || !this.isPlaying) return;
        
        this.playSound('click');
        this.handleTileSelection(row, col);
    }
    
    // Обработка клика по фишке
    handleTileClick(event, row, col) {
        if (this.isPaused || !this.isPlaying) return;
        this.handleTileSelection(row, col);
    }
    
    // Обработка выбора фишки
    handleTileSelection(row, col) {
        const tileValue = this.board[row][col];
        if (tileValue === 'bomb' || tileValue === 'rocket') {
            this.activateSpecialTile(row, col);
            return;
        }
        
        if (!this.selectedTile) {
            this.selectedTile = { row, col };
            this.highlightTile(row, col, true);
            
            if (this.settings.hints) {
                this.showSelectionHint(row, col);
            }
            return;
        }
        
        if (this.selectedTile.row === row && this.selectedTile.col === col) {
            this.highlightTile(row, col, false);
            this.selectedTile = null;
            this.hideSelectionHint();
            return;
        }
        
        if (this.areNeighbors(this.selectedTile, { row, col })) {
            this.swapTiles(this.selectedTile.row, this.selectedTile.col, row, col);
            this.hideSelectionHint();
        } else {
            this.highlightTile(this.selectedTile.row, this.selectedTile.col, false);
            this.selectedTile = { row, col };
            this.highlightTile(row, col, true);
            
            if (this.settings.hints) {
                this.showSelectionHint(row, col);
            }
        }
    }
    
    // Активация специальной фишки
    activateSpecialTile(row, col) {
        const tileType = this.board[row][col];
        
        if (tileType === 'bomb') {
            this.activateBomb(row, col);
        } else if (tileType === 'rocket') {
            this.activateRocket(row, col);
        }
        
        this.playSound('combo');
    }
    
    // Активация бомбы
    activateBomb(row, col) {
        console.log('Активация бомбы в', row, col);
        
        const tilesToRemove = [];
        
        for (let r = Math.max(0, row - 1); r <= Math.min(this.BOARD_SIZE - 1, row + 1); r++) {
            for (let c = Math.max(0, col - 1); c <= Math.min(this.BOARD_SIZE - 1, col + 1); c++) {
                if (this.board[r][c] !== 0) {
                    tilesToRemove.push({ row: r, col: c });
                }
            }
        }
        
        const points = tilesToRemove.length * 50;
        this.score += points;
        this.specialTiles--;
        
        this.removeTiles(tilesToRemove);
        
        setTimeout(() => {
            this.fillEmptyTiles();
        }, 500);
        
        this.showNotification(`Бомба! +${points} очков`, 'success');
    }
    
    // Активация ракеты (ИСПРАВЛЕНА)
    activateRocket(row, col) {
        console.log('Активация ракеты в', row, col);
        
        const tilesToRemove = [];
        
        for (let r = 0; r < this.BOARD_SIZE; r++) {
            if (this.board[r][col] !== 0) {
                tilesToRemove.push({ row: r, col: col });
            }
        }
        
        for (let c = 0; c < this.BOARD_SIZE; c++) {
            if (c !== col && this.board[row][c] !== 0) {
                tilesToRemove.push({ row: row, col: c });
            }
        }
        
        const points = tilesToRemove.length * 75;
        this.score += points;
        this.specialTiles--;
        
        this.removeTiles(tilesToRemove);
        
        setTimeout(() => {
            this.fillEmptyTiles();
        }, 500);
        
        this.showNotification(`Ракета! +${points} очков`, 'success');
    }
    
    // Показать подсказку выбора
    showSelectionHint(row, col) {
        if (!this.selectionHint || !this.settings.hints) return;
        
        const tile = document.querySelector(`.tile[data-row="${row}"][data-col="${col}"]`);
        if (tile) {
            const rect = tile.getBoundingClientRect();
            this.selectionHint.style.left = `${rect.left + rect.width / 2}px`;
            this.selectionHint.style.top = `${rect.bottom + 10}px`;
            this.selectionHint.classList.remove('hidden');
            
            setTimeout(() => {
                this.hideSelectionHint();
            }, 3000);
        }
    }
    
    // Скрыть подсказку выбора
    hideSelectionHint() {
        if (this.selectionHint) {
            this.selectionHint.classList.add('hidden');
        }
    }
    
    // Проверка, являются ли фишки соседями
    areNeighbors(tile1, tile2) {
        const rowDiff = Math.abs(tile1.row - tile2.row);
        const colDiff = Math.abs(tile1.col - tile2.col);
        return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
    }
    
    // Подсветка фишки
    highlightTile(row, col, isHighlighted) {
        const tile = document.querySelector(`.tile[data-row="${row}"][data-col="${col}"]`);
        if (tile) {
            if (isHighlighted) {
                tile.classList.add('selected');
                this.createRippleEffect(tile);
            } else {
                tile.classList.remove('selected');
            }
        }
    }
    
    // Создать эффект пульсации
    createRippleEffect(element) {
        if (!this.settings.animations) return;
        
        const ripple = document.createElement('div');
        ripple.className = 'ripple';
        element.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }
    
    // Обмен двух фишек
    swapTiles(row1, col1, row2, col2) {
        console.log(`Обмен фишек: [${row1},${col1}] ↔ [${row2},${col2}]`);
        
        const originalState = {
            board: JSON.parse(JSON.stringify(this.board)),
            selectedTile: this.selectedTile
        };
        
        const temp = this.board[row1][col1];
        this.board[row1][col1] = this.board[row2][col2];
        this.board[row2][col2] = temp;
        
        this.updateTile(row1, col1);
        this.updateTile(row2, col2);
        
        const matches = this.findAllMatches();
        
        if (matches.length > 0) {
            this.selectedTile = null;
            this.moves++;
            
            this.moveHistory.push(originalState);
            if (this.moveHistory.length > 10) {
                this.moveHistory.shift();
            }
            
            this.processMatches(matches);
        } else {
            this.board[row2][col2] = this.board[row1][col1];
            this.board[row1][col1] = temp;
            
            this.updateTile(row1, col1);
            this.updateTile(row2, col2);
            
            this.showErrorAnimation(row1, col1, row2, col2);
            this.showNotification('Нет совпадений! Попробуйте другой ход.', 'warning');
        }
        
        this.highlightTile(row1, col1, false);
        this.highlightTile(row2, col2, false);
        
        this.updateStats();
        this.updateColorStats();
        this.checkLevelUp();
        
        if (this.settings.autoSave) {
            setTimeout(() => this.saveGame(), 100);
        }
    }
    
    // Показать анимацию ошибки
    showErrorAnimation(row1, col1, row2, col2) {
        if (!this.settings.animations) return;
        
        const tiles = [
            document.querySelector(`.tile[data-row="${row1}"][data-col="${col1}"]`),
            document.querySelector(`.tile[data-row="${row2}"][data-col="${col2}"]`)
        ];
        
        tiles.forEach(tile => {
            if (tile) {
                tile.classList.add('shake');
                setTimeout(() => {
                    tile.classList.remove('shake');
                }, 500);
            }
        });
    }
    
    // Обновление отображения фишки
    updateTile(row, col) {
        const tile = document.querySelector(`.tile[data-row="${row}"][data-col="${col}"]`);
        if (tile) {
            tile.className = 'tile';
            tile.dataset.row = row;
            tile.dataset.col = col;
            
            const value = this.board[row][col];
            if (typeof value === 'number' && value > 0) {
                tile.classList.add(`color-${value}`);
            } else if (value === 'bomb') {
                tile.classList.add('special', 'bomb');
            } else if (value === 'rocket') {
                tile.classList.add('special', 'rocket');
            }
            
            if (this.settings.animations) {
                tile.classList.add('new');
                setTimeout(() => {
                    tile.classList.remove('new');
                }, 300);
            }
        }
    }
    
    // Поиск всех совпадений на поле
    findAllMatches() {
        const matches = [];
        
        // Горизонтальные совпадения
        for (let row = 0; row < this.BOARD_SIZE; row++) {
            for (let col = 0; col < this.BOARD_SIZE - 2; col++) {
                const color = this.board[row][col];
                if (!color || typeof color !== 'number' || color <= 0) continue;
                
                if (color === this.board[row][col + 1] && color === this.board[row][col + 2]) {
                    const match = [{ row, col }, { row, col: col + 1 }, { row, col: col + 2 }];
                    
                    let currentCol = col + 3;
                    while (currentCol < this.BOARD_SIZE && this.board[row][currentCol] === color) {
                        match.push({ row, col: currentCol });
                        currentCol++;
                    }
                    
                    matches.push(match);
                    col = currentCol - 1;
                }
            }
        }
        
        // Вертикальные совпадения
        for (let col = 0; col < this.BOARD_SIZE; col++) {
            for (let row = 0; row < this.BOARD_SIZE - 2; row++) {
                const color = this.board[row][col];
                if (!color || typeof color !== 'number' || color <= 0) continue;
                
                if (color === this.board[row + 1][col] && color === this.board[row + 2][col]) {
                    const match = [{ row, col }, { row: row + 1, col }, { row: row + 2, col }];
                    
                    let currentRow = row + 3;
                    while (currentRow < this.BOARD_SIZE && this.board[currentRow][col] === color) {
                        match.push({ row: currentRow, col });
                        currentRow++;
                    }
                    
                    matches.push(match);
                    row = currentRow - 1;
                }
            }
        }
        
        return matches;
    }
    
    // Обработка совпадений (ИСПРАВЛЕНА - создание специальных фишек)
    processMatches(matches) {
        if (matches.length === 0) return;
        
        console.log(`Найдено совпадений: ${matches.length}`);
        
        const tilesToRemove = [];
        const specialTiles = [];
        
        for (const match of matches) {
            // Проверяем на создание специальных фишек
            if (match.length >= 4) {
                const centerIndex = Math.floor(match.length / 2);
                const centerTile = match[centerIndex];
                
                // Проверяем, можно ли создать спецфишку в этой ячейке
                const currentValue = this.board[centerTile.row][centerTile.col];
                if (currentValue !== 'bomb' && currentValue !== 'rocket') {
                    let specialType = 'bomb';
                    if (match.length >= 5) {
                        specialType = 'rocket';
                    }
                    
                    specialTiles.push({
                        row: centerTile.row,
                        col: centerTile.col,
                        type: specialType
                    });
                    
                    console.log(`Создана ${specialType} в [${centerTile.row},${centerTile.col}] (длина: ${match.length})`);
                }
            }
            
            // Добавляем все фишки из совпадения для удаления
            for (const tile of match) {
                // Проверяем, не является ли эта фишка центром для спецфишки
                const isSpecialCenter = specialTiles.some(st => 
                    st.row === tile.row && st.col === tile.col);
                
                if (!isSpecialCenter && !tilesToRemove.some(t => t.row === tile.row && t.col === tile.col)) {
                    tilesToRemove.push(tile);
                }
            }
        }
        
        // Создаем специальные фишки
        for (const special of specialTiles) {
            this.board[special.row][special.col] = special.type;
            this.specialTiles++;
            this.updateTile(special.row, special.col);
        }
        
        // Увеличиваем комбо
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        
        // Начисляем очки
        const baseScore = 100;
        const multiplier = 1 + (this.combo - 1) * 0.5;
        const points = Math.floor(baseScore * tilesToRemove.length * multiplier);
        this.score += points;
        this.matchedCount += tilesToRemove.length;
        
        // Обновляем статистику цветов
        for (const tile of tilesToRemove) {
            const color = this.board[tile.row][tile.col];
            if (color > 0 && color <= 6) {
                this.colorStats[color]++;
            }
        }
        
        // Воспроизводим звук
        if (this.combo > 1) {
            this.playSound('combo');
            this.showComboNotification(this.combo, points);
        } else {
            this.playSound('match');
        }
        
        // Удаляем фишки
        this.removeTiles(tilesToRemove);
        
        // Заполняем пустоты
        setTimeout(() => {
            this.fillEmptyTiles();
            
            // Проверяем, не появились ли новые совпадения
            setTimeout(() => {
                const newMatches = this.findAllMatches();
                if (newMatches.length > 0) {
                    this.processMatches(newMatches);
                } else {
                    // Сбрасываем комбо если нет новых совпадений
                    this.combo = 0;
                    
                    // Проверяем наличие возможных ходов
                    if (!this.hasPossibleMoves()) {
                        this.handleNoMoves();
                    }
                    
                    // Обновляем статистику
                    this.updateStats();
                    this.updateColorStats();
                    this.checkLevelUp();
                }
            }, 500);
        }, 300);
    }
    
    // Показать уведомление о комбо
    showComboNotification(combo, points) {
        if (!this.settings.animations) return;
        
        if (this.comboValueElement) this.comboValueElement.textContent = combo;
        if (this.comboBonusElement) this.comboBonusElement.textContent = points;
        if (this.comboNotification) this.comboNotification.classList.remove('hidden');
        
        if (this.comboDisplay) this.comboDisplay.classList.add('glow');
        if (this.comboCounter) this.comboCounter.textContent = combo;
        if (this.multiplierElement) this.multiplierElement.textContent = (1 + (combo - 1) * 0.5).toFixed(1);
        
        setTimeout(() => {
            if (this.comboNotification) this.comboNotification.classList.add('hidden');
            if (this.comboDisplay) this.comboDisplay.classList.remove('glow');
        }, 2000);
    }
    
    // Удаление фишек
    removeTiles(tiles) {
        console.log(`Удаление ${tiles.length} фишек`);
        
        for (const tile of tiles) {
            this.board[tile.row][tile.col] = 0;
            
            const tileElement = document.querySelector(`.tile[data-row="${tile.row}"][data-col="${tile.col}"]`);
            if (tileElement) {
                tileElement.classList.add('matched');
                
                if (this.settings.particles) {
                    this.createParticleEffect(tileElement);
                }
                
                setTimeout(() => {
                    tileElement.classList.remove('matched');
                    this.updateTile(tile.row, tile.col);
                }, 500);
            }
        }
    }
    
    // Создание эффекта частиц
    createParticleEffect(element) {
        if (!this.effectsContainer || !this.settings.particles) return;
        
        const rect = element.getBoundingClientRect();
        const color = getComputedStyle(element).backgroundColor;
        
        for (let i = 0; i < 10; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = `${rect.left + rect.width / 2}px`;
            particle.style.top = `${rect.top + rect.height / 2}px`;
            particle.style.backgroundColor = color;
            particle.style.width = '5px';
            particle.style.height = '5px';
            particle.style.borderRadius = '50%';
            particle.style.position = 'absolute';
            particle.style.zIndex = '100';
            
            this.effectsContainer.appendChild(particle);
            
            const angle = Math.random() * Math.PI * 2;
            const distance = 50 + Math.random() * 50;
            const duration = 500 + Math.random() * 500;
            
            particle.animate([
                {
                    transform: `translate(0, 0) scale(1)`,
                    opacity: 1
                },
                {
                    transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(0)`,
                    opacity: 0
                }
            ], {
                duration: duration,
                easing: 'ease-out'
            });
            
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.remove();
                }
            }, duration);
        }
    }
    
    // Заполнение пустых клеток
    fillEmptyTiles() {
        console.log('Заполнение пустых клеток...');
        
        for (let col = 0; col < this.BOARD_SIZE; col++) {
            let emptySpaces = 0;
            
            for (let row = this.BOARD_SIZE - 1; row >= 0; row--) {
                if (this.board[row][col] === 0) {
                    emptySpaces++;
                } else if (emptySpaces > 0) {
                    this.board[row + emptySpaces][col] = this.board[row][col];
                    this.board[row][col] = 0;
                    
                    this.updateTile(row + emptySpaces, col);
                    this.updateTile(row, col);
                }
            }
            
            for (let row = 0; row < emptySpaces; row++) {
                this.board[row][col] = this.getRandomColor();
                this.updateTile(row, col);
            }
        }
        
        console.log('Пустые клетки заполнены');
    }
    
    // Проверка повышения уровня (ИСПРАВЛЕННАЯ)
    checkLevelUp() {
        // Для уровня 1 нужно 1000 очков, для уровня 2 нужно 2000 очков итого и т.д.
        const totalScoreNeeded = this.level * 1000;
        const currentProgress = Math.min(100, (this.score / totalScoreNeeded) * 100);
        
        console.log(`Уровень: ${this.level}, Очков: ${this.score}, Нужно: ${totalScoreNeeded}, Прогресс: ${currentProgress}%`);
        
        // Обновляем прогресс-бар
        if (this.levelProgressElement) {
            this.levelProgressElement.style.width = `${currentProgress}%`;
        }
        if (this.levelChartElement) {
            this.levelChartElement.style.width = `${currentProgress}%`;
        }
        
        if (this.score >= totalScoreNeeded) {
            const oldLevel = this.level;
            this.level++;
            
            // Рассчитываем цель для следующего уровня
            const nextTarget = (this.level) * 1000;
            this.levelTarget = nextTarget;
            
            console.log(`🎉 Уровень повышен! Новый уровень: ${this.level}, следующая цель: ${nextTarget} очков`);
            
            // Показываем уведомление
            this.showLevelUpNotification();
            
            // Увеличиваем сложность каждые 3 уровня
            if (this.level % 3 === 0 && this.COLORS_COUNT < this.MAX_COLORS) {
                this.COLORS_COUNT++;
                console.log(`Добавлен новый цвет! Всего цветов: ${this.COLORS_COUNT}`);
            }
            
            // Обновляем UI
            if (this.targetScoreElement) {
                this.targetScoreElement.textContent = nextTarget;
            }
            if (this.levelTargetElement) {
                this.levelTargetElement.textContent = nextTarget;
            }
            
            this.updateStats();
            
            // Сохраняем игру
            if (this.settings.autoSave) {
                setTimeout(() => this.saveGame(), 100);
            }
        }
    }
    
    // Показать уведомление о новом уровне
    showLevelUpNotification() {
        if (!this.settings.animations) return;
        
        const newLevelElement = document.getElementById('newLevel');
        if (newLevelElement) {
            newLevelElement.textContent = this.level;
        }
        
        if (this.levelUpNotification) {
            this.levelUpNotification.classList.remove('hidden');
            this.levelUpNotification.classList.add('show');
            
            this.playSound('combo');
            
            setTimeout(() => {
                this.levelUpNotification.classList.remove('show');
                setTimeout(() => {
                    this.levelUpNotification.classList.add('hidden');
                }, 500);
            }, 3000);
        }
    }
    
    // Проверка наличия возможных ходов
    hasPossibleMoves() {
        const tempBoard = JSON.parse(JSON.stringify(this.board));
        
        for (let row = 0; row < this.BOARD_SIZE; row++) {
            for (let col = 0; col < this.BOARD_SIZE; col++) {
                if (tempBoard[row][col] === 0) continue;
                
                const neighbors = [
                    { row, col: col + 1 },
                    { row: row + 1, col }
                ];
                
                for (const neighbor of neighbors) {
                    if (neighbor.row < this.BOARD_SIZE && neighbor.col < this.BOARD_SIZE) {
                        if (tempBoard[neighbor.row][neighbor.col] === 0) continue;
                        
                        [tempBoard[row][col], tempBoard[neighbor.row][neighbor.col]] = 
                        [tempBoard[neighbor.row][neighbor.col], tempBoard[row][col]];
                        
                        let hasMatch = false;
                        
                        // Проверка горизонтальных
                        for (let r = 0; r < this.BOARD_SIZE; r++) {
                            for (let c = 0; c < this.BOARD_SIZE - 2; c++) {
                                const color = tempBoard[r][c];
                                if (color && typeof color === 'number' && color > 0) {
                                    if (color === tempBoard[r][c + 1] && color === tempBoard[r][c + 2]) {
                                        hasMatch = true;
                                        break;
                                    }
                                }
                            }
                            if (hasMatch) break;
                        }
                        
                        // Проверка вертикальных
                        if (!hasMatch) {
                            for (let c = 0; c < this.BOARD_SIZE; c++) {
                                for (let r = 0; r < this.BOARD_SIZE - 2; r++) {
                                    const color = tempBoard[r][c];
                                    if (color && typeof color === 'number' && color > 0) {
                                        if (color === tempBoard[r + 1][c] && color === tempBoard[r + 2][c]) {
                                            hasMatch = true;
                                            break;
                                        }
                                    }
                                }
                                if (hasMatch) break;
                            }
                        }
                        
                        [tempBoard[neighbor.row][neighbor.col], tempBoard[row][col]] = 
                        [tempBoard[row][col], tempBoard[neighbor.row][neighbor.col]];
                        
                        if (hasMatch) {
                            return true;
                        }
                    }
                }
            }
        }
        
        return false;
    }
    
    // Обработка отсутствия возможных ходов
    handleNoMoves() {
        console.log('Нет возможных ходов, перемешиваем поле...');
        this.showNotification('Нет возможных ходов! Перемешиваем поле...', 'warning', 3000);
        
        setTimeout(() => {
            this.shuffleBoard();
        }, 1000);
    }
    
    // Запуск таймера
    startTimer() {
        if (this.startTime === null) {
            this.startTime = Date.now();
        }
        
        this.timerInterval = setInterval(() => {
            if (!this.isPaused && this.isPlaying) {
                this.time = Math.floor((Date.now() - this.startTime) / 1000);
                this.updateTimer();
            }
        }, 1000);
    }
    
    // Обновление таймера
    updateTimer() {
        const minutes = Math.floor(this.time / 60);
        const seconds = this.time % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        if (this.timerElement) {
            this.timerElement.textContent = timeString;
        }
        
        if (this.pauseModal && !this.pauseModal.classList.contains('hidden')) {
            const pauseTimeElement = document.getElementById('pauseTime');
            if (pauseTimeElement) {
                pauseTimeElement.textContent = timeString;
            }
        }
    }
    
    // Обновление статистики
    updateStats() {
        if (this.scoreElement) this.scoreElement.textContent = this.score;
        if (this.levelElement) this.levelElement.textContent = this.level;
        if (this.movesElement) this.movesElement.textContent = this.moves;
        if (this.matchedCountElement) this.matchedCountElement.textContent = this.matchedCount;
        if (this.comboElement) this.comboElement.textContent = this.combo;
        if (this.maxComboElement) this.maxComboElement.textContent = this.maxCombo;
        if (this.specialTilesElement) this.specialTilesElement.textContent = this.specialTiles;
        if (this.hintCountElement) this.hintCountElement.textContent = this.hintsCount;
        
        if (this.pauseModal && !this.pauseModal.classList.contains('hidden')) {
            const pauseScoreElement = document.getElementById('pauseScore');
            const pauseLevelElement = document.getElementById('pauseLevel');
            if (pauseScoreElement) pauseScoreElement.textContent = this.score;
            if (pauseLevelElement) pauseLevelElement.textContent = this.level;
        }
        
        if (typeof GameStorage !== 'undefined') {
            try {
                const stats = GameStorage.loadPlayerStats();
                if (stats && stats.bestScore && this.bestScoreMiniElement) {
                    this.bestScoreMiniElement.textContent = stats.bestScore;
                }
            } catch (e) {
                console.log('Не удалось загрузить статистику');
            }
        }
    }
    
    // Обновление статистики цветов
    updateColorStats() {
        for (let i = 1; i <= 6; i++) {
            if (this.colorCountElements[i]) {
                this.colorCountElements[i].textContent = this.colorStats[i];
            }
        }
    }
    
    // Загрузка игры
    loadGame() {
        const urlParams = new URLSearchParams(window.location.search);
        const mode = urlParams.get('mode');
        
        console.log(`Режим игры: ${mode || 'new'}`);
        
        if (mode === 'continue' && typeof GameStorage !== 'undefined') {
            try {
                const savedState = GameStorage.loadGameState();
                if (savedState) {
                    this.board = savedState.board || [];
                    this.score = savedState.score || 0;
                    this.level = savedState.level || 1;
                    this.moves = savedState.moves || 0;
                    this.time = savedState.time || 0;
                    this.matchedCount = savedState.matchedCount || 0;
                    this.combo = savedState.combo || 0;
                    this.maxCombo = savedState.maxCombo || 0;
                    this.specialTiles = savedState.specialTiles || 0;
                    this.hintsCount = savedState.hintsCount || 3;
                    this.colorStats = savedState.colorStats || this.colorStats;
                    this.isPlaying = true;
                    
                    this.startTime = Date.now() - (this.time * 1000);
                    
                    console.log('Игра загружена из сохранения');
                    
                    const modeText = document.getElementById('modeText');
                    if (modeText) {
                        modeText.textContent = 'Продолжение игры';
                    }
                } else {
                    console.log('Сохранение не найдено, начинаем новую игру');
                    this.isPlaying = true;
                }
            } catch (e) {
                console.log('Ошибка загрузки сохранения:', e);
                this.isPlaying = true;
            }
        } else {
            this.isPlaying = true;
            
            const modeText = document.getElementById('modeText');
            if (modeText) {
                modeText.textContent = 'Новая игра';
            }
        }
    }
    
    // Сохранение игры (БЕЗОПАСНОЕ)
    saveGame() {
        if (typeof GameStorage === 'undefined') {
            console.warn('GameStorage не доступен для сохранения');
            return;
        }
        
        try {
            const gameState = {
                board: this.board,
                score: this.score,
                level: this.level,
                moves: this.moves,
                time: this.time,
                matchedCount: this.matchedCount,
                combo: this.combo,
                maxCombo: this.maxCombo,
                specialTiles: this.specialTiles,
                hintsCount: this.hintsCount,
                colorStats: this.colorStats,
                savedAt: Date.now()
            };
            
            try {
                GameStorage.saveGameState(gameState);
                console.log('Игра сохранена');
            } catch (saveError) {
                console.error('Ошибка в GameStorage.saveGameState:', saveError);
            }
            
        } catch (error) {
            console.error('Ошибка сохранения игры:', error);
        }
    }
    
    // Воспроизведение звука
    playSound(type) {
        if (!this.settings.sound || !this.audioElements[type]) return;
        
        try {
            const audio = this.audioElements[type].cloneNode();
            audio.volume = (this.volumeSlider ? this.volumeSlider.value / 100 : 0.8) * 0.5;
            audio.play().catch(e => console.log('Аудио не может быть воспроизведено:', e));
        } catch (error) {
            console.log('Ошибка воспроизведения звука:', error);
        }
    }
    
    // Показать уведомление (обертка для безопасности)
    showNotification(message, type = 'success', duration = 2000) {
        if (typeof GameStorage !== 'undefined') {
            try {
                GameStorage.showNotification(message, type, duration);
            } catch (e) {
                console.log('Не удалось показать уведомление:', e);
            }
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }
    
    // Настройка обработчиков событий
    setupEventListeners() {
        console.log('Настройка обработчиков событий...');
        
        if (this.hintBtn) this.hintBtn.addEventListener('click', () => this.showHint());
        if (this.shuffleBtn) this.shuffleBtn.addEventListener('click', () => this.shuffleBoard());
        if (this.pauseBtn) this.pauseBtn.addEventListener('click', () => this.togglePause());
        if (this.saveBtn) this.saveBtn.addEventListener('click', () => {
            this.saveGame();
            this.showNotification('Игра сохранена!', 'success', 2000);
        });
        if (this.exitBtn) this.exitBtn.addEventListener('click', () => this.exitToMenu());
        if (this.resumeBtn) this.resumeBtn.addEventListener('click', () => this.togglePause());
        if (this.menuBtn) this.menuBtn.addEventListener('click', () => this.exitToMenu());
        if (this.soundToggle) this.soundToggle.addEventListener('click', () => this.toggleSetting('sound'));
        if (this.musicToggle) this.musicToggle.addEventListener('click', () => this.toggleSetting('music'));
        if (this.timerToggle) this.timerToggle.addEventListener('click', () => this.togglePause());
        if (this.helpBtn) this.helpBtn.addEventListener('click', () => this.showModal('help'));
        if (this.settingsBtn) this.settingsBtn.addEventListener('click', () => this.showModal('settings'));
        if (this.achievementsBtn) this.achievementsBtn.addEventListener('click', () => this.showModal('achievements'));
        if (this.quickHint) this.quickHint.addEventListener('click', () => this.showHint());
        if (this.quickShuffle) this.quickShuffle.addEventListener('click', () => this.shuffleBoard());
        if (this.quickUndo) this.quickUndo.addEventListener('click', () => this.undoMove());
        
        // Настройки в модальном окне
        if (this.soundSetting) this.soundSetting.addEventListener('change', (e) => this.updateSetting('sound', e.target.checked));
        if (this.musicSetting) this.musicSetting.addEventListener('change', (e) => this.updateSetting('music', e.target.checked));
        if (this.animationsSetting) this.animationsSetting.addEventListener('change', (e) => this.updateSetting('animations', e.target.checked));
        if (this.particlesSetting) this.particlesSetting.addEventListener('change', (e) => this.updateSetting('particles', e.target.checked));
        if (this.hintsSetting) this.hintsSetting.addEventListener('change', (e) => this.updateSetting('hints', e.target.checked));
        if (this.autoSaveSetting) this.autoSaveSetting.addEventListener('change', (e) => this.updateSetting('autoSave', e.target.checked));
        if (this.vibrationSetting) this.vibrationSetting.addEventListener('change', (e) => this.updateSetting('vibrations', e.target.checked));
        if (this.difficultySetting) this.difficultySetting.addEventListener('change', (e) => this.updateSetting('difficulty', e.target.value));
        if (this.volumeSlider) {
            this.volumeSlider.addEventListener('input', (e) => {
                this.settings.volume = e.target.value / 100;
                this.saveSettings();
            });
        }
        
        // Кнопки сохранения настроек
        const saveSettingsBtn = document.getElementById('saveSettings');
        const resetSettingsBtn = document.getElementById('resetSettings');
        
        if (saveSettingsBtn) {
            saveSettingsBtn.addEventListener('click', () => {
                this.saveSettings();
                this.hideAllModals();
                this.showNotification('Настройки сохранены!', 'success', 2000);
            });
        }
        
        if (resetSettingsBtn) {
            resetSettingsBtn.addEventListener('click', () => this.resetSettings());
        }
        
        // Закрытие модальных окон
        const modalCloses = document.querySelectorAll('.modal-close');
        modalCloses.forEach(closeBtn => {
            closeBtn.addEventListener('click', () => this.hideAllModals());
        });
        
        // Автосохранение при закрытии
        window.addEventListener('beforeunload', () => {
            if (this.isPlaying && this.settings.autoSave) {
                this.saveGame();
            }
        });
        
        // Обработка видимости страницы
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.isPlaying && !this.isPaused) {
                this.togglePause();
            }
        });
        
        console.log('Обработчики событий настроены');
    }
    
    // Настройка горячих клавиш
    setupHotkeys() {
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            
            switch (e.key) {
                case ' ':
                case 'Spacebar':
                    e.preventDefault();
                    this.showHint();
                    break;
                case 'r':
                case 'R':
                    e.preventDefault();
                    this.shuffleBoard();
                    break;
                case 'p':
                case 'P':
                    e.preventDefault();
                    this.togglePause();
                    break;
                case 'Escape':
                    e.preventDefault();
                    if (this.isPaused) {
                        this.togglePause();
                    } else {
                        this.showModal('help');
                    }
                    break;
                case 'z':
                case 'Z':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.undoMove();
                    }
                    break;
            }
        });
    }
    
    // Переключение настройки
    toggleSetting(setting) {
        this.settings[setting] = !this.settings[setting];
        
        if (setting === 'sound' && this.soundToggle) {
            this.soundToggle.classList.toggle('active', this.settings.sound);
        }
        if (setting === 'music' && this.musicToggle) {
            this.musicToggle.classList.toggle('active', this.settings.music);
        }
        
        this.saveSettings();
        
        if (setting === 'sound' && this.settings.sound) {
            this.playSound('click');
        }
    }
    
    // Обновление настройки
    updateSetting(setting, value) {
        this.settings[setting] = value;
    }
    
    // Сброс настроек
    resetSettings() {
        if (confirm('Вы уверены, что хотите сбросить все настройки к значениям по умолчанию?')) {
            this.settings = {
                sound: true,
                music: true,
                animations: true,
                particles: true,
                hints: true,
                autoSave: true,
                difficulty: 'normal',
                vibrations: false,
                volume: 0.8
            };
            
            this.updateSettingsUI();
            this.saveSettings();
            this.showNotification('Настройки сброшены!', 'info', 2000);
        }
    }
    
    // Показать модальное окно
    showModal(type) {
        this.hideAllModals();
        
        switch (type) {
            case 'pause':
                if (this.pauseModal) this.pauseModal.classList.remove('hidden');
                break;
            case 'help':
                if (this.helpModal) this.helpModal.classList.remove('hidden');
                break;
            case 'settings':
                if (this.settingsModal) this.settingsModal.classList.remove('hidden');
                break;
            case 'achievements':
                if (this.achievementsModal) {
                    this.achievementsModal.classList.remove('hidden');
                    this.loadAchievements();
                }
                break;
        }
    }
    
    // Скрыть все модальные окна
    hideAllModals() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.classList.add('hidden');
        });
    }
    
    // Загрузка достижений
    loadAchievements() {
        if (typeof GameStorage === 'undefined' || !this.achievementsModal) return;
        
        const achievementsList = document.getElementById('achievementsList');
        if (!achievementsList) return;
        
        achievementsList.innerHTML = '';
        
        try {
            const achievements = GameStorage.loadAchievements();
            
            const allAchievements = [
                { id: 'first_game', name: 'Первая игра', description: 'Сыграйте первую игру' },
                { id: 'score_1000', name: 'Новичок', description: 'Наберите 1000 очков' },
                { id: 'score_5000', name: 'Профи', description: 'Наберите 5000 очков' },
                { id: 'combo_5', name: 'Комбинатор', description: 'Сделайте комбо x5' },
                { id: 'time_1h', name: 'Ветеран', description: 'Играйте более 1 часа' },
                { id: 'matches_100', name: 'Собиратель', description: 'Соберите 100 фишек' },
                { id: 'level_5', name: 'Мастер', description: 'Достигните 5 уровня' }
            ];
            
            allAchievements.forEach(achievement => {
                const achieved = achievements.includes(achievement.id);
                
                const item = document.createElement('div');
                item.className = `achievement-item ${achieved ? 'achieved' : 'locked'}`;
                
                item.innerHTML = `
                    <div class="achievement-icon">
                        <i class="fas ${achieved ? 'fa-trophy' : 'fa-lock'}"></i>
                    </div>
                    <div class="achievement-info">
                        <div class="achievement-title">${achievement.name}</div>
                        <div class="achievement-description">${achievement.description}</div>
                        <div class="achievement-status">${achieved ? 'Получено' : 'Не получено'}</div>
                    </div>
                `;
                
                achievementsList.appendChild(item);
            });
        } catch (e) {
            console.log('Ошибка загрузки достижений:', e);
        }
    }
    
    // Показать подсказку
    showHint() {
        if (this.hintsCount <= 0) {
            this.showNotification('Подсказки закончились!', 'warning', 2000);
            return;
        }
        
        for (let row = 0; row < this.BOARD_SIZE; row++) {
            for (let col = 0; col < this.BOARD_SIZE; col++) {
                if (this.board[row][col] === 'bomb' || this.board[row][col] === 'rocket') {
                    continue;
                }
                
                const neighbors = [
                    { row: row + 1, col },
                    { row, col: col + 1 }
                ];
                
                for (const neighbor of neighbors) {
                    if (neighbor.row < this.BOARD_SIZE && neighbor.col < this.BOARD_SIZE) {
                        if (this.board[neighbor.row][neighbor.col] === 'bomb' || 
                            this.board[neighbor.row][neighbor.col] === 'rocket') {
                            continue;
                        }
                        
                        const temp = this.board[row][col];
                        this.board[row][col] = this.board[neighbor.row][neighbor.col];
                        this.board[neighbor.row][neighbor.col] = temp;
                        
                        const matches = this.findAllMatches();
                        
                        this.board[neighbor.row][neighbor.col] = this.board[row][col];
                        this.board[row][col] = temp;
                        
                        if (matches.length > 0) {
                            this.highlightTile(row, col, true);
                            this.highlightTile(neighbor.row, neighbor.col, true);
                            
                            this.hintsCount--;
                            this.updateStats();
                            
                            setTimeout(() => {
                                this.highlightTile(row, col, false);
                                this.highlightTile(neighbor.row, neighbor.col, false);
                            }, 2000);
                            
                            this.showNotification('Подсказка: поменяйте эти фишки! 💡', 'info', 2000);
                            return;
                        }
                    }
                }
            }
        }
        
        this.showNotification('Возможных ходов не найдено. Попробуйте перемешать.', 'warning', 2000);
    }
    
    // Перемешать поле
    shuffleBoard() {
        if (confirm('Перемешать поле? Это отнимет 100 очков.')) {
            this.score = Math.max(0, this.score - 100);
            this.createBoard();
            this.renderBoard();
            this.updateStats();
            this.checkLevelUp();
            
            if (this.settings.autoSave) {
                setTimeout(() => this.saveGame(), 100);
            }
            
            this.showNotification('Поле перемешано! -100 очков', 'info', 2000);
        }
    }
    
    // Отменить ход
    undoMove() {
        if (this.moveHistory.length === 0) {
            this.showNotification('Нечего отменять', 'warning', 2000);
            return;
        }
        
        const lastState = this.moveHistory.pop();
        this.board = lastState.board;
        this.selectedTile = lastState.selectedTile;
        
        this.renderBoard();
        
        if (this.selectedTile) {
            this.highlightTile(this.selectedTile.row, this.selectedTile.col, true);
        }
        
        this.updateStats();
        this.showNotification('Ход отменен', 'info', 2000);
    }
    
    // Пауза/продолжение
    togglePause() {
        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            this.showModal('pause');
            if (this.timerToggle) {
                this.timerToggle.innerHTML = '<i class="fas fa-play"></i>';
            }
            this.showNotification('Игра на паузе ⏸️', 'info', 2000);
        } else {
            this.hideAllModals();
            if (this.timerToggle) {
                this.timerToggle.innerHTML = '<i class="fas fa-pause"></i>';
            }
            this.showNotification('Игра продолжается ▶️', 'success', 2000);
        }
    }
    
    // Выход в меню
    exitToMenu() {
        if (confirm('Выйти в главное меню? Прогресс будет сохранен.')) {
            if (this.settings.autoSave) {
                this.saveGame();
            }
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 500);
        }
    }
    
    // Завершение игры
    gameOver() {
        this.isPlaying = false;
        clearInterval(this.timerInterval);
        
        this.showNotification(`Игра завершена! Ваш счёт: ${this.score}`, 'success', 3000);
        
        this.saveGame();
        
        setTimeout(() => {
            if (confirm(`Игра завершена! Ваш счёт: ${this.score}\n\nНачать заново?`)) {
                window.location.href = 'game.html?mode=new';
            }
        }, 2000);
    }
    
    // Тестовая функция для отладки
    debugInfo() {
        console.log('=== ДЕБАГ ИНФОРМАЦИЯ ===');
        console.log('Счет:', this.score);
        console.log('Уровень:', this.level);
        console.log('Ходы:', this.moves);
        console.log('Время:', this.time);
        console.log('Собрано фишек:', this.matchedCount);
        console.log('Комбо:', this.combo);
        console.log('Макс. комбо:', this.maxCombo);
        console.log('Спец. фишки:', this.specialTiles);
        console.log('Подсказок осталось:', this.hintsCount);
        console.log('Статистика цветов:', this.colorStats);
        console.log('Настройки:', this.settings);
        console.log('Игра активна:', this.isPlaying);
        console.log('Игра на паузе:', this.isPaused);
        console.log('========================');
    }
}

// Запуск игры при загрузке страницы
let gameInstance = null;

document.addEventListener('DOMContentLoaded', () => {
    console.log('🎮 Запуск игры...');
    
    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
            }, 500);
        }
    }, 1500);
    
    if (typeof GameStorage === 'undefined') {
        console.error('❌ GameStorage не найден! Игра не может быть запущена.');
        alert('Ошибка: система сохранения не загружена. Пожалуйста, перезагрузите страницу.');
        return;
    }
    
    gameInstance = new Match3Game();
    window.game = gameInstance;
    
    console.log('✅ Игра запущена!');
    
    window.debugGame = () => gameInstance.debugInfo();
    window.showHint = () => gameInstance.showHint();
    window.shuffleBoard = () => gameInstance.shuffleBoard();
    window.togglePause = () => gameInstance.togglePause();
    
    console.log('💡 Команды для отладки:');
    console.log('  debugGame() - показать информацию об игре');
    console.log('  showHint() - показать подсказку');
    console.log('  shuffleBoard() - перемешать поле');
    console.log('  togglePause() - пауза/продолжение');
});

// Обработчик ошибок
window.addEventListener('error', function(e) {
    console.error('❌ Глобальная ошибка:', e.message);
    console.error('Файл:', e.filename);
    console.error('Строка:', e.lineno);
    console.error('Колонка:', e.colno);
    console.error('Ошибка:', e.error);
});