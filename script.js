// 番茄时钟应用
class PomodoroTimer {
    constructor() {
        // 计时器设置
        this.workTime = 25 * 60; // 25分钟（秒）
        this.breakTime = 5 * 60; // 5分钟（秒）

        // 当前状态
        this.currentMode = 'work'; // 'work' 或 'break'
        this.timeLeft = this.workTime;
        this.isRunning = false;
        this.timerId = null;
        this.completedPomodoros = 0;

        // DOM 元素
        this.timerDisplay = document.getElementById('timer');
        this.modeLabel = document.getElementById('mode-label');
        this.startBtn = document.getElementById('start-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.counterDisplay = document.getElementById('counter');
        this.tomatoGrid = document.getElementById('tomato-grid');
        this.modeBtns = document.querySelectorAll('.mode-btn');

        // 初始化
        this.init();
    }

    init() {
        // 绑定事件监听器
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());

        this.modeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.getAttribute('data-mode');
                this.switchMode(mode);
            });
        });

        // 初始化番茄网格（最多显示10个）
        this.initTomatoGrid();

        // 更新显示
        this.updateDisplay();
    }

    initTomatoGrid() {
        this.tomatoGrid.innerHTML = '';
        for (let i = 0; i < 10; i++) {
            const tomato = document.createElement('div');
            tomato.className = 'tomato';
            tomato.textContent = '🍅';
            tomato.setAttribute('data-index', i);
            this.tomatoGrid.appendChild(tomato);
        }
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    updateDisplay() {
        this.timerDisplay.textContent = this.formatTime(this.timeLeft);

        // 更新模式标签
        if (this.currentMode === 'work') {
            this.modeLabel.textContent = '工作时间';
            this.timerDisplay.classList.remove('break-mode');
        } else {
            this.modeLabel.textContent = '休息时间';
            this.timerDisplay.classList.add('break-mode');
        }

        // 更新按钮状态
        if (this.isRunning) {
            this.startBtn.disabled = true;
            this.startBtn.style.opacity = '0.5';
            this.pauseBtn.disabled = false;
            this.pauseBtn.style.opacity = '1';
        } else {
            this.startBtn.disabled = false;
            this.startBtn.style.opacity = '1';
            this.pauseBtn.disabled = true;
            this.pauseBtn.style.opacity = '0.5';
        }

        // 更新计数器显示
        this.counterDisplay.textContent = this.completedPomodoros;

        // 更新番茄网格
        this.updateTomatoGrid();
    }

    updateTomatoGrid() {
        const tomatoes = this.tomatoGrid.querySelectorAll('.tomato');
        tomatoes.forEach((tomato, index) => {
            if (index < this.completedPomodoros) {
                tomato.classList.add('completed');
            } else {
                tomato.classList.remove('completed');
            }
        });
    }

    start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.updateDisplay();

        this.timerId = setInterval(() => {
            this.timeLeft--;

            if (this.timeLeft <= 0) {
                this.timerComplete();
            } else {
                this.updateDisplay();
            }
        }, 1000);
    }

    pause() {
        if (!this.isRunning) return;

        this.isRunning = false;
        clearInterval(this.timerId);
        this.updateDisplay();
    }

    reset() {
        this.pause();

        if (this.currentMode === 'work') {
            this.timeLeft = this.workTime;
        } else {
            this.timeLeft = this.breakTime;
        }

        this.updateDisplay();
    }

    switchMode(mode) {
        // 如果计时器正在运行，先暂停
        this.pause();

        // 切换模式
        this.currentMode = mode;

        // 更新模式按钮状态
        this.modeBtns.forEach(btn => {
            if (btn.getAttribute('data-mode') === mode) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // 重置时间
        if (mode === 'work') {
            this.timeLeft = this.workTime;
        } else {
            this.timeLeft = this.breakTime;
        }

        this.updateDisplay();
    }

    timerComplete() {
        // 停止计时器
        this.pause();

        // 播放提示音（使用 Web Audio API）
        this.playNotificationSound();

        // 根据模式处理完成
        if (this.currentMode === 'work') {
            // 工作完成，增加番茄钟计数
            this.completedPomodoros++;

            // 显示完成消息
            this.showNotification('🎉 工作完成！休息一下吧！');

            // 自动切换到休息模式
            setTimeout(() => {
                this.switchMode('break');
            }, 2000);
        } else {
            // 休息完成
            this.showNotification('☕ 休息结束！开始工作吧！');

            // 自动切换到工作模式
            setTimeout(() => {
                this.switchMode('work');
            }, 2000);
        }

        this.updateDisplay();
    }

    playNotificationSound() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            const audioContext = new AudioContext();

            // 创建振荡器
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            // 设置频率和音量
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            gainNode.gain.value = 0.3;

            // 播放声音
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.3);

            // 播放第二个音
            setTimeout(() => {
                const osc2 = audioContext.createOscillator();
                const gain2 = audioContext.createGain();
                osc2.connect(gain2);
                gain2.connect(audioContext.destination);
                osc2.frequency.value = 1000;
                osc2.type = 'sine';
                gain2.gain.value = 0.3;
                osc2.start();
                osc2.stop(audioContext.currentTime + 0.3);
            }, 350);
        } catch (e) {
            console.log('无法播放提示音', e);
        }
    }

    showNotification(message) {
        // 使用浏览器通知 API（如果支持）
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('番茄时钟', {
                body: message,
                icon: '🍅'
            });
        }

        // 在页面标题中显示
        const originalTitle = document.title;
        document.title = message;

        // 5秒后恢复标题
        setTimeout(() => {
            document.title = originalTitle;
        }, 5000);

        // 显示简单的 Toast 消息
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px 30px;
            border-radius: 10px;
            font-weight: 600;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            z-index: 1000;
            animation: slideDown 0.3s ease;
        `;
        toast.textContent = message;
        document.body.appendChild(toast);

        // 3秒后移除
        setTimeout(() => {
            toast.style.animation = 'slideUp 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }
}

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateX(-50%) translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
    }

    @keyframes slideUp {
        from {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
        to {
            opacity: 0;
            transform: translateX(-50%) translateY(-20px);
        }
    }
`;
document.head.appendChild(style);

// 请求通知权限
if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new PomodoroTimer();
});
