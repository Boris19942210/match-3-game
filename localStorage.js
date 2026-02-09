// localStorage.js - исправленная система сохранения

const GameStorage = {
    // Ключи для localStorage
    KEYS: {
        GAME_STATE: 'match3_game_state',
        PLAYER_STATS: 'match3_player_stats',
        LAST_GAME: 'match3_last_game',
        SETTINGS: 'match3_settings',
        ACHIEVEMENTS: 'match3_achievements'
    },

    // Настройки по умолчанию
    DEFAULT_SETTINGS: {
        sound: true,
        music: true,
        vibrations: true,
        animations: true,
        theme: 'light'
    },

    // Ачивки
    ACHIEVEMENTS: {
        FIRST_GAME: { id: 'first_game', name: 'Первая игра', description: 'Сыграйте первую игру' },
        SCORE_1000: { id: 'score_1000', name: 'Новичок', description: 'Наберите 1000 очков' },
        SCORE_5000: { id: 'score_5000', name: 'Профи', description: 'Наберите 5000 очков' },
        COMBO_5: { id: 'combo_5', name: 'Комбинатор', description: 'Сделайте комбо x5' },
        TIME_1H: { id: 'time_1h', name: 'Ветеран', description: 'Играйте более 1 часа' }
    },

    // Инициализация
    init() {
        console.log('🎮 Инициализация системы сохранения...');
        
        if (!this.isSupported()) {
            console.error('❌ localStorage не поддерживается браузером');
            return false;
        }

        if (!this.loadSettings()) {
            this.saveSettings(this.DEFAULT_SETTINGS);
        }

        if (!this.loadAchievements()) {
            this.saveAchievements([]);
        }

        console.log('✅ Система сохранения инициализирована');
        return true;
    },

    // Сохранить состояние игры
    saveGameState(gameState) {
        try {
            const data = {
                ...gameState,
                timestamp: Date.now(),
                version: '2.0'
            };
            
            localStorage.setItem(this.KEYS.GAME_STATE, JSON.stringify(data));
            
            this.checkAchievements(gameState);
            
            console.log('💾 Игра сохранена');
            
            setTimeout(() => {
                try {
                    this.showNotification('Игра сохранена! 💾', 'success', 2000);
                } catch (error) {
                    console.log('Не удалось показать уведомление о сохранении');
                }
            }, 100);
            
            return true;
        } catch (error) {
            console.error('❌ Ошибка сохранения игры:', error);
            return false;
        }
    },

    // Загрузить состояние игры
    loadGameState() {
        try {
            const data = localStorage.getItem(this.KEYS.GAME_STATE);
            if (!data) {
                console.log('📭 Сохранение игры не найдено');
                return null;
            }
            
            const savedState = JSON.parse(data);
            
            if (savedState.version !== '2.0') {
                console.warn('⚠️ Версия сохранения отличается');
                return this.migrateSave(savedState);
            }
            
            const monthAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
            if (savedState.timestamp < monthAgo) {
                console.log('📅 Сохранение устарело (больше 30 дней)');
                return null;
            }
            
            console.log('💾 Игра загружена из сохранения');
            return savedState;
        } catch (error) {
            console.error('❌ Ошибка загрузки игры:', error);
            return null;
        }
    },

    // Миграция старых сохранений
    migrateSave(oldSave) {
        console.log('🔄 Миграция старого сохранения...');
        
        try {
            let migrated = { ...oldSave };
            
            if (!migrated.version || migrated.version === '1.0') {
                migrated.version = '2.0';
                migrated.timestamp = migrated.timestamp || Date.now();
                
                if (!migrated.matchedCount) migrated.matchedCount = 0;
                if (!migrated.combo) migrated.combo = 0;
                
                console.log('✅ Сохранение мигрировано на версию 2.0');
                this.saveGameState(migrated);
            }
            
            return migrated;
        } catch (error) {
            console.error('❌ Ошибка миграции:', error);
            return null;
        }
    },

    // Сохранить статистику игрока
    savePlayerStats(stats) {
        try {
            const currentStats = this.loadPlayerStats() || {
                bestScore: 0,
                gamesPlayed: 0,
                totalTime: 0,
                lastPlayed: null,
                achievements: [],
                totalMatches: 0,
                maxCombo: 0
            };

            currentStats.bestScore = Math.max(currentStats.bestScore, stats.score || 0);
            currentStats.gamesPlayed += 1;
            currentStats.totalTime += stats.gameTime || 0;
            currentStats.lastPlayed = Date.now();
            currentStats.totalMatches += stats.matchedCount || 0;
            currentStats.maxCombo = Math.max(currentStats.maxCombo, stats.combo || 0);

            if (stats.score && stats.score > currentStats.bestScore) {
                console.log('🎉 Новый рекорд:', stats.score);
            }

            localStorage.setItem(this.KEYS.PLAYER_STATS, JSON.stringify(currentStats));
            
            console.log('📊 Статистика обновлена');
            return currentStats;
        } catch (error) {
            console.error('❌ Ошибка сохранения статистики:', error);
            return null;
        }
    },

    // Загрузить статистику игрока
    loadPlayerStats() {
        try {
            const data = localStorage.getItem(this.KEYS.PLAYER_STATS);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('❌ Ошибка загрузки статистики:', error);
            return null;
        }
    },

    // Сохранить информацию о последней игре
    saveLastGameInfo(gameInfo) {
        try {
            const info = {
                score: gameInfo.score || 0,
                level: gameInfo.level || 1,
                gameTime: gameInfo.gameTime || 0,
                date: Date.now(),
                matchedCount: gameInfo.matchedCount || 0,
                maxCombo: gameInfo.combo || 0
            };
            
            localStorage.setItem(this.KEYS.LAST_GAME, JSON.stringify(info));
            
            console.log('📝 Информация о последней игре сохранена');
            return info;
        } catch (error) {
            console.error('❌ Ошибка сохранения последней игры:', error);
            return null;
        }
    },

    // Загрузить информацию о последней игре
    loadLastGameInfo() {
        try {
            const data = localStorage.getItem(this.KEYS.LAST_GAME);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('❌ Ошибка загрузки последней игры:', error);
            return null;
        }
    },

    // Сохранить настройки
    saveSettings(settings) {
        try {
            localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings));
            console.log('⚙️ Настройки сохранены');
            return settings;
        } catch (error) {
            console.error('❌ Ошибка сохранения настроек:', error);
            return null;
        }
    },

    // Загрузить настройки
    loadSettings() {
        try {
            const data = localStorage.getItem(this.KEYS.SETTINGS);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('❌ Ошибка загрузки настроек:', error);
            return null;
        }
    },

    // Сохранить ачивки
    saveAchievements(achievements) {
        try {
            localStorage.setItem(this.KEYS.ACHIEVEMENTS, JSON.stringify(achievements));
            return achievements;
        } catch (error) {
            console.error('❌ Ошибка сохранения ачивок:', error);
            return null;
        }
    },

    // Загрузить ачивки
    loadAchievements() {
        try {
            const data = localStorage.getItem(this.KEYS.ACHIEVEMENTS);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('❌ Ошибка загрузки ачивок:', error);
            return [];
        }
    },

    // Проверить ачивки
    checkAchievements(gameState) {
        try {
            const achievements = this.loadAchievements();
            const playerStats = this.loadPlayerStats() || {};
            const newAchievements = [];

            Object.values(this.ACHIEVEMENTS).forEach(achievement => {
                if (achievements.includes(achievement.id)) return;

                let earned = false;

                switch (achievement.id) {
                    case 'first_game':
                        earned = (playerStats.gamesPlayed || 0) >= 1;
                        break;
                    case 'score_1000':
                        earned = (gameState.score || 0) >= 1000;
                        break;
                    case 'score_5000':
                        earned = (gameState.score || 0) >= 5000;
                        break;
                    case 'combo_5':
                        earned = (gameState.combo || 0) >= 5;
                        break;
                    case 'time_1h':
                        earned = (playerStats.totalTime || 0) >= 3600;
                        break;
                }

                if (earned) {
                    achievements.push(achievement.id);
                    newAchievements.push(achievement);
                    console.log(`🏆 Получена ачивка: ${achievement.name}`);
                }
            });

            if (newAchievements.length > 0) {
                this.saveAchievements(achievements);
                this.showAchievementNotification(newAchievements);
            }
        } catch (error) {
            console.error('Ошибка проверки ачивок:', error);
        }
    },

    // Очистить сохранение (новая игра)
    clearGameState() {
        try {
            localStorage.removeItem(this.KEYS.GAME_STATE);
            console.log('🗑️ Сохранение игры очищено');
            return true;
        } catch (error) {
            console.error('❌ Ошибка очистки сохранения:', error);
            return false;
        }
    },

    // Полная очистка всех данных
    clearAllData() {
        try {
            for (let key in this.KEYS) {
                localStorage.removeItem(this.KEYS[key]);
            }
            console.log('🔥 Все данные очищены');
            return true;
        } catch (error) {
            console.error('❌ Ошибка очистки данных:', error);
            return false;
        }
    },

    // Получить все сохранения
    getAllSaves() {
        try {
            const saves = {};
            for (let key in this.KEYS) {
                const value = localStorage.getItem(this.KEYS[key]);
                if (value) {
                    saves[key] = JSON.parse(value);
                }
            }
            return saves;
        } catch (error) {
            console.error('❌ Ошибка получения сохранений:', error);
            return {};
        }
    },

    // Проверить, поддерживает ли браузер localStorage
    isSupported() {
        try {
            const testKey = '__storage_test__';
            localStorage.setItem(testKey, testKey);
            localStorage.removeItem(testKey);
            return true;
        } catch (error) {
            return false;
        }
    },

    // Показать уведомление (ИСПРАВЛЕННАЯ)
    showNotification(message, type = 'success', duration = 3000) {
        const settings = this.loadSettings() || this.DEFAULT_SETTINGS;
        if (!settings.animations) return;

        try {
            // Создаем элемент уведомления
            const notification = document.createElement('div');
            notification.className = `storage-notification ${type}`;
            
            const icons = {
                success: 'fa-check-circle',
                error: 'fa-exclamation-circle',
                info: 'fa-info-circle',
                warning: 'fa-exclamation-triangle'
            };

            notification.innerHTML = `
                <div class="notification-icon">
                    <i class="fas ${icons[type] || icons.info}"></i>
                </div>
                <div class="notification-content">
                    <div class="notification-title">${type === 'success' ? 'Успешно!' : 
                                                      type === 'error' ? 'Ошибка!' : 
                                                      type === 'warning' ? 'Внимание!' : 'Информация'}</div>
                    <div class="notification-message">${message}</div>
                </div>
                <button class="notification-close">&times;</button>
                <div class="notification-progress"></div>
            `;

            // Добавляем стили если их еще нет
            if (!document.querySelector('#storage-notification-styles')) {
                const style = document.createElement('style');
                style.id = 'storage-notification-styles';
                style.textContent = this.getNotificationStyles();
                document.head.appendChild(style);
            }

            document.body.appendChild(notification);

            // Устанавливаем анимацию инлайн
            const progressElement = notification.querySelector('.notification-progress');
            if (progressElement) {
                progressElement.style.animation = `progress ${duration}ms linear forwards`;
            }

            setTimeout(() => {
                notification.classList.add('show');
            }, 10);

            notification.querySelector('.notification-close').addEventListener('click', () => {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            });

            if (duration > 0) {
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.classList.remove('show');
                        setTimeout(() => notification.remove(), 300);
                    }
                }, duration);
            }

            return notification;
        } catch (error) {
            console.log('Не удалось показать уведомление:', error);
            return null;
        }
    },

    // Стили для уведомлений (ИСПРАВЛЕННЫЕ - без переменной duration)
    getNotificationStyles() {
        return `
            .storage-notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                padding: 15px;
                border-radius: 10px;
                box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
                display: flex;
                align-items: center;
                gap: 12px;
                min-width: 300px;
                max-width: 400px;
                transform: translateX(150%);
                transition: transform 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
                z-index: 9999;
                overflow: hidden;
            }
            
            .storage-notification.show {
                transform: translateX(0);
            }
            
            .notification-icon {
                font-size: 24px;
                width: 40px;
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                flex-shrink: 0;
            }
            
            .storage-notification.success .notification-icon {
                background: rgba(46, 213, 115, 0.2);
                color: #2ed573;
            }
            
            .storage-notification.error .notification-icon {
                background: rgba(255, 71, 87, 0.2);
                color: #ff4757;
            }
            
            .storage-notification.info .notification-icon {
                background: rgba(9, 132, 227, 0.2);
                color: #0984e3;
            }
            
            .storage-notification.warning .notification-icon {
                background: rgba(253, 203, 110, 0.2);
                color: #fdcb6e;
            }
            
            .notification-content {
                flex: 1;
            }
            
            .notification-title {
                font-weight: bold;
                margin-bottom: 4px;
                font-size: 14px;
            }
            
            .notification-message {
                font-size: 13px;
                color: #666;
                line-height: 1.4;
            }
            
            .notification-close {
                background: none;
                border: none;
                font-size: 20px;
                cursor: pointer;
                color: #999;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: all 0.2s;
            }
            
            .notification-close:hover {
                background: #f1f2f6;
                color: #333;
            }
            
            .notification-progress {
                position: absolute;
                bottom: 0;
                left: 0;
                height: 3px;
                background: currentColor;
                opacity: 0.3;
            }
            
            @keyframes progress {
                from { width: 100%; }
                to { width: 0%; }
            }
        `;
    },

    // Показать уведомление об ачивке
    showAchievementNotification(achievements) {
        if (!achievements || achievements.length === 0) return;

        try {
            const achievement = achievements[0];
            const settings = this.loadSettings() || this.DEFAULT_SETTINGS;
            if (!settings.animations) return;

            const notification = document.createElement('div');
            notification.className = 'achievement-notification';
            
            notification.innerHTML = `
                <div class="achievement-icon">
                    <i class="fas fa-trophy"></i>
                </div>
                <div class="achievement-content">
                    <div class="achievement-title">🏆 НОВАЯ АЧИВКА!</div>
                    <div class="achievement-name">${achievement.name}</div>
                    <div class="achievement-description">${achievement.description}</div>
                </div>
                <div class="achievement-progress"></div>
            `;

            if (!document.querySelector('#achievement-notification-styles')) {
                const style = document.createElement('style');
                style.id = 'achievement-notification-styles';
                style.textContent = `
                    .achievement-notification {
                        position: fixed;
                        top: 20px;
                        left: 50%;
                        transform: translateX(-50%) translateY(-100px);
                        background: linear-gradient(135deg, #FFD700, #FFA500);
                        color: white;
                        padding: 15px 25px;
                        border-radius: 10px;
                        box-shadow: 0 10px 30px rgba(255, 215, 0, 0.3);
                        display: flex;
                        align-items: center;
                        gap: 15px;
                        min-width: 350px;
                        max-width: 500px;
                        z-index: 10000;
                        animation: slideDown 0.5s ease forwards, pulse 2s infinite 0.5s;
                    }
                    
                    @keyframes slideDown {
                        to { transform: translateX(-50%) translateY(0); }
                    }
                    
                    @keyframes pulse {
                        0%, 100% { box-shadow: 0 10px 30px rgba(255, 215, 0, 0.3); }
                        50% { box-shadow: 0 10px 40px rgba(255, 215, 0, 0.5); }
                    }
                    
                    .achievement-icon {
                        font-size: 32px;
                        animation: bounce 2s infinite;
                    }
                    
                    @keyframes bounce {
                        0%, 100% { transform: translateY(0); }
                        50% { transform: translateY(-5px); }
                    }
                    
                    .achievement-content {
                        flex: 1;
                    }
                    
                    .achievement-title {
                        font-weight: bold;
                        font-size: 12px;
                        opacity: 0.9;
                        margin-bottom: 2px;
                    }
                    
                    .achievement-name {
                        font-weight: bold;
                        font-size: 16px;
                        margin-bottom: 2px;
                    }
                    
                    .achievement-description {
                        font-size: 12px;
                        opacity: 0.8;
                    }
                    
                    .achievement-progress {
                        position: absolute;
                        bottom: 0;
                        left: 0;
                        height: 3px;
                        background: white;
                        opacity: 0.5;
                        animation: progress 3s linear forwards;
                    }
                    
                    @keyframes progress {
                        from { width: 100%; }
                        to { width: 0%; }
                    }
                `;
                document.head.appendChild(style);
            }

            document.body.appendChild(notification);

            setTimeout(() => {
                notification.style.animation = 'slideDown 0.5s ease reverse forwards';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.remove();
                    }
                }, 500);
            }, 5000);
        } catch (error) {
            console.log('Не удалось показать уведомление об ачивке:', error);
        }
    },

    // Экспорт данных
    exportData() {
        try {
            const data = this.getAllSaves();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `match3_backup_${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            console.log('📥 Данные экспортированы');
            return true;
        } catch (error) {
            console.error('❌ Ошибка экспорта данных:', error);
            return false;
        }
    },

    // Импорт данных
    importData(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            for (let key in data) {
                if (this.KEYS[key]) {
                    localStorage.setItem(this.KEYS[key], JSON.stringify(data[key]));
                }
            }
            
            console.log('📤 Данные импортированы');
            return true;
        } catch (error) {
            console.error('❌ Ошибка импорта данных:', error);
            return false;
        }
    }
};

// Инициализируем при загрузке
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => GameStorage.init());
} else {
    setTimeout(() => GameStorage.init(), 100);
}

// Экспортируем для использования в других файлах
if (typeof window !== 'undefined') {
    window.GameStorage = GameStorage;
}

console.log('📦 localStorage.js загружен и готов к работе');