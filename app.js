// 数据存储管理
class DataStore {
    constructor() {
        this.data = this.load();
    }

    load() {
        const stored = localStorage.getItem('optionLabData');
        if (stored) {
            return JSON.parse(stored);
        }
        return {
            currentDay: 1,
            checkIns: [],
            dailyNotes: {},
            trades: [],
            quizzes: [],
            accountBalance: 100000,
            startDate: new Date().toISOString().split('T')[0]
        };
    }

    save() {
        localStorage.setItem('optionLabData', JSON.stringify(this.data));
    }

    checkIn(note) {
        const today = new Date().toISOString().split('T')[0];
        if (!this.data.checkIns.includes(today)) {
            this.data.checkIns.push(today);
            this.data.dailyNotes[today] = note;
            this.data.currentDay = Math.min(this.data.currentDay + 1, 7);
            this.save();
            return true;
        }
        return false;
    }

    addTrade(trade) {
        trade.id = Date.now();
        trade.date = new Date().toISOString().split('T')[0];
        trade.status = 'open';
        this.data.trades.push(trade);
        this.save();
    }

    closeTrade(id, exitPrice, pnl) {
        const trade = this.data.trades.find(t => t.id === id);
        if (trade) {
            trade.status = 'closed';
            trade.exitPrice = exitPrice;
            trade.pnl = pnl;
            trade.closeDate = new Date().toISOString().split('T')[0];
            this.data.accountBalance += pnl;
            this.save();
        }
    }

    addQuizResult(question, userAnswer, correct, explanation) {
        this.data.quizzes.push({
            date: new Date().toISOString().split('T')[0],
            question,
            userAnswer,
            correct,
            explanation
        });
        this.save();
    }

    getStreak() {
        if (this.data.checkIns.length === 0) return 0;

        const sortedDates = this.data.checkIns.sort().reverse();
        let streak = 0;
        let currentDate = new Date();

        for (let dateStr of sortedDates) {
            const checkDate = new Date(dateStr);
            const diffDays = Math.floor((currentDate - checkDate) / (1000 * 60 * 60 * 24));

            if (diffDays === streak) {
                streak++;
            } else {
                break;
            }
        }

        return streak;
    }

    getTotalPnL() {
        return this.data.trades
            .filter(t => t.status === 'closed')
            .reduce((sum, t) => sum + (t.pnl || 0), 0);
    }

    getQuizAccuracy() {
        if (this.data.quizzes.length === 0) return 0;
        const correct = this.data.quizzes.filter(q => q.correct).length;
        return Math.round((correct / this.data.quizzes.length) * 100);
    }
}

// 课程内容
const curriculum = [
    {
        day: 1,
        title: '彻底搞懂 Delta',
        theory: [
            'Call Delta ∈ [0, 1]，Put Delta ∈ [-1, 0]',
            'ATM（平值）≈ ±0.5；深度实值 ≈ ±1；深度虚值 ≈ ±0',
            'Delta 也是粗略的到期概率'
        ],
        practice: [
            '打开行情软件，选择50ETF或铁矿石期权',
            '找到当前月合约，记录ATM Call和OTM Call的Delta值',
            '验算：买10张Delta=0.5的Call，等价于持有多少手标的？'
        ]
    },
    {
        day: 2,
        title: '理解 Gamma——最被低估的希腊字母',
        theory: [
            'Gamma 决定你的头寸是否"越跌越亏"还是"越跌越少亏"',
            '买期权 = Long Gamma = 有正凸性（好事）',
            'ATM 期权 Gamma 最大，临近到期 Gamma 急剧放大'
        ],
        practice: [
            '打开期权链，比较同一到期日 ATM、虚值1档、虚值3档的Gamma值',
            '记录并直觉化这个差异',
            '计算：假设Call Delta=0.5，Gamma=0.05，标的涨1元期权涨多少？'
        ]
    },
    {
        day: 3,
        title: 'Theta（时间衰减）+ Vega（波动率敏感度）',
        theory: [
            'Theta 在临近到期时加速（最后两周衰减最快）',
            '买期权 = Long Vega = 希望波动率上升',
            '警惕 Vol Crush：重大事件后波动率暴跌'
        ],
        practice: [
            '查看近期有重大事件前后的隐含波动率变化',
            '记录一个合约的 Theta 值，计算持有一周的时间损耗',
            '理解：买方在事件前要付出高 Vega 成本'
        ]
    },
    {
        day: 4,
        title: '四种基本策略 + 盈亏图解读',
        theory: [
            '买Call：看涨 + 有限亏损 + 无限盈利',
            '卖Call：看跌/中性 + 有限盈利 + 无限亏损',
            '买Put：看跌 + 有限亏损 + 大盈利',
            '卖Put：看涨/中性 + 有限盈利 + 大亏损'
        ],
        practice: [
            '找一个当前合约，假设买入平值Call',
            '计算牛市价差（买ATM Call + 卖OTM Call）的盈亏',
            '手动画出这两个策略的盈亏图'
        ]
    },
    {
        day: 5,
        title: '组合策略：Straddle / Strangle / Collar',
        theory: [
            'Straddle = 买Call + 买Put（相同行权价）',
            'Strangle = 买OTM Call + 买OTM Put（不同行权价）',
            'Covered Call = 持有标的 + 卖出Call'
        ],
        practice: [
            '计算一个Straddle的盈亏平衡点',
            '比较Straddle和Strangle的成本差异',
            '模拟：如果持有100股标的，卖出1张Call能收多少权利金？'
        ]
    },
    {
        day: 6,
        title: '实战风险管理',
        theory: [
            '永远不卖无限风险的裸露头寸',
            '开仓前必须计算最坏情形的损失',
            '临近到期的深度虚值期权是"买彩票"，不是策略'
        ],
        practice: [
            '为你的一个模拟交易设置止损条件',
            '计算：如果卖出1张Put，最大亏损是多少？',
            '回顾你的交易记录，哪些决策是基于希腊字母的？'
        ]
    },
    {
        day: 7,
        title: '综合复盘与实战演练',
        theory: [
            '回答五个问题：Delta暴露、Theta损耗、Vega暴露、最坏情形、止损条件',
            '理解做市商如何保持Delta中性',
            '认识到期权定价的本质：概率 × 时间 × 波动率'
        ],
        practice: [
            '完整复盘本周所有模拟交易',
            '选择一个真实的市场机会，写出完整的交易计划',
            '用希腊字母分析这个计划的风险暴露'
        ]
    }
];

// 题库
const quizBank = [
    {
        question: '假设你买入一个Delta=0.6的Call期权，标的价格上涨2元，期权价格大约会上涨多少？',
        options: ['0.6元', '1.2元', '2元', '3元'],
        correct: 1,
        explanation: 'Delta=0.6表示标的每涨1元，期权约涨0.6元。标的涨2元，期权约涨0.6×2=1.2元（忽略Gamma效应）。'
    },
    {
        question: '以下哪种情况下，期权的Gamma值最大？',
        options: ['深度实值期权', '深度虚值期权', '平值期权', '所有期权Gamma相同'],
        correct: 2,
        explanation: 'ATM（平值）期权的Gamma最大，因为此时Delta对标的价格变化最敏感。'
    },
    {
        question: '买入期权的投资者，Theta对其的影响是？',
        options: ['每天赚取时间价值', '每天损失时间价值', '不受Theta影响', '取决于标的走势'],
        correct: 1,
        explanation: '买入期权是Long Theta为负，意味着每天都在损失时间价值。这是买方的主要成本之一。'
    },
    {
        question: '某重大事件公布前，你买入了Call期权。事件后标的如预期上涨，但期权却亏钱了。最可能的原因是？',
        options: ['Delta计算错误', 'Vol Crush（波动率暴跌）', 'Gamma为负', 'Theta太小'],
        correct: 1,
        explanation: '这是典型的Vol Crush现象。事件前隐含波动率高企，事件后波动率回落，Vega损失抵消了Delta收益。'
    },
    {
        question: '以下哪个策略的最大亏损是有限的？',
        options: ['卖出裸Call', '卖出裸Put', '买入Call', '卖出Straddle'],
        correct: 2,
        explanation: '买入期权（Call或Put）的最大亏损仅限于支付的权利金，而卖出期权的亏损可能非常大。'
    },
    {
        question: 'Straddle策略适合什么市场预期？',
        options: ['强烈看涨', '强烈看跌', '预期大幅波动但方向不确定', '预期横盘整理'],
        correct: 2,
        explanation: 'Straddle（跨式）= 买Call + 买Put，适合预期大行情但不确定方向的情况，如重大事件前夕。'
    },
    {
        question: '备兑开仓（Covered Call）策略的主要目的是？',
        options: ['对冲下跌风险', '增加持仓收益', '放大杠杆', '降低持仓成本'],
        correct: 1,
        explanation: 'Covered Call = 持有标的 + 卖出Call，主要目的是通过收取权利金增加持仓收益，适合中性偏多的市场。'
    }
];

// 应用主类
class OptionLab {
    constructor() {
        this.store = new DataStore();
        this.currentQuiz = null;
        this.selectedAnswer = null;
        this.init();
    }

    init() {
        this.setupTabs();
        this.setupDailyTask();
        this.setupTradeJournal();
        this.setupProgress();
        this.setupQuiz();
        this.updateUI();
    }

    setupTabs() {
        const tabs = document.querySelectorAll('.tab');
        const contents = document.querySelectorAll('.tab-content');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const targetTab = tab.dataset.tab;

                tabs.forEach(t => t.classList.remove('active'));
                contents.forEach(c => c.classList.remove('active'));

                tab.classList.add('active');
                document.getElementById(`${targetTab}-tab`).classList.add('active');

                if (targetTab === 'progress') {
                    this.renderProgress();
                } else if (targetTab === 'quiz') {
                    this.loadQuiz();
                }
            });
        });
    }

    setupDailyTask() {
        const checkInBtn = document.getElementById('check-in-btn');
        const saveNoteBtn = document.getElementById('save-note-btn');
        const dailyNote = document.getElementById('daily-note');

        // 加载今日任务
        this.loadDailyTask();

        // 检查今天是否已打卡
        const today = new Date().toISOString().split('T')[0];
        if (this.store.data.checkIns.includes(today)) {
            checkInBtn.textContent = '✓ 今日已打卡';
            checkInBtn.disabled = true;
            checkInBtn.style.opacity = '0.6';
        }

        // 加载今日笔记
        if (this.store.data.dailyNotes[today]) {
            dailyNote.value = this.store.data.dailyNotes[today];
        }

        checkInBtn.addEventListener('click', () => {
            const note = dailyNote.value.trim();
            if (!note) {
                alert('请先记录今日的学习内容！');
                return;
            }

            if (this.store.checkIn(note)) {
                alert('🎉 打卡成功！继续保持！');
                checkInBtn.textContent = '✓ 今日已打卡';
                checkInBtn.disabled = true;
                checkInBtn.style.opacity = '0.6';
                this.updateUI();

                // 如果未完成7天，加载下一天任务
                if (this.store.data.currentDay <= 7) {
                    setTimeout(() => {
                        this.loadDailyTask();
                    }, 1000);
                }
            }
        });

        saveNoteBtn.addEventListener('click', () => {
            const note = dailyNote.value.trim();
            if (note) {
                this.store.data.dailyNotes[today] = note;
                this.store.save();
                alert('✓ 笔记已保存');
            }
        });
    }

    loadDailyTask() {
        const currentDay = this.store.data.currentDay;
        if (currentDay > 7) {
            document.getElementById('current-day').textContent = '已完成';
            document.getElementById('task-title').textContent = '🎉 恭喜完成7天学习计划！';
            document.getElementById('theory-points').innerHTML = '<li>你已经掌握了期权交易的基础知识</li><li>继续在交易日志中实践吧！</li>';
            document.getElementById('practice-steps').innerHTML = '';
            return;
        }

        const task = curriculum[currentDay - 1];
        document.getElementById('current-day').textContent = currentDay;
        document.getElementById('task-title').textContent = task.title;

        const theoryList = document.getElementById('theory-points');
        theoryList.innerHTML = task.theory.map(t => `<li>${t}</li>`).join('');

        const practiceList = document.getElementById('practice-steps');
        practiceList.innerHTML = task.practice.map(p => `<li>${p}</li>`).join('');
    }

    setupTradeJournal() {
        const newTradeBtn = document.getElementById('new-trade-btn');
        const tradeForm = document.getElementById('trade-form');
        const cancelBtn = document.getElementById('cancel-trade-btn');
        const form = document.getElementById('new-trade-form');

        newTradeBtn.addEventListener('click', () => {
            tradeForm.classList.remove('hidden');
            form.reset();
        });

        cancelBtn.addEventListener('click', () => {
            tradeForm.classList.add('hidden');
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const trade = {
                contractName: document.getElementById('contract-name').value,
                type: document.getElementById('trade-type').value,
                quantity: parseInt(document.getElementById('quantity').value),
                premium: parseFloat(document.getElementById('premium').value),
                strikePrice: parseFloat(document.getElementById('strike-price').value),
                expiryDate: document.getElementById('expiry-date').value,
                delta: parseFloat(document.getElementById('delta').value) || 0,
                gamma: parseFloat(document.getElementById('gamma').value) || 0,
                theta: parseFloat(document.getElementById('theta').value) || 0,
                vega: parseFloat(document.getElementById('vega').value) || 0,
                reason: document.getElementById('trade-reason').value
            };

            this.store.addTrade(trade);
            this.renderTrades();
            tradeForm.classList.add('hidden');
            alert('✓ 交易记录已保存');
        });

        this.renderTrades();
    }

    renderTrades() {
        const tradeList = document.getElementById('trade-list');
        const trades = this.store.data.trades.slice().reverse();

        if (trades.length === 0) {
            tradeList.innerHTML = '<p style="text-align: center; color: var(--text-light); padding: 40px;">还没有交易记录，点击"新建交易"开始记录吧！</p>';
            return;
        }

        tradeList.innerHTML = trades.map(trade => `
            <div class="trade-item ${trade.status}">
                <div class="trade-header">
                    <span class="trade-title">${trade.contractName}</span>
                    <span class="trade-type ${trade.type.includes('buy') ? 'buy' : 'sell'}">
                        ${this.getTradeTypeText(trade.type)}
                    </span>
                </div>
                <div class="trade-details">
                    <div>数量: ${trade.quantity}</div>
                    <div>权利金: ¥${trade.premium}</div>
                    <div>行权价: ¥${trade.strikePrice}</div>
                    <div>到期: ${trade.expiryDate}</div>
                    ${trade.status === 'closed' ? `<div>盈亏: <strong style="color: ${trade.pnl >= 0 ? 'var(--success)' : 'var(--danger)'}">¥${trade.pnl.toFixed(2)}</strong></div>` : ''}
                </div>
                <div class="trade-greeks">
                    <span>Δ: ${trade.delta}</span>
                    <span>Γ: ${trade.gamma}</span>
                    <span>Θ: ${trade.theta}</span>
                    <span>V: ${trade.vega}</span>
                </div>
                <div class="trade-reason">
                    开仓理由: ${trade.reason}
                </div>
            </div>
        `).join('');

        // 更新账户摘要
        document.getElementById('account-balance').textContent = `¥${this.store.data.accountBalance.toLocaleString()}`;
        document.getElementById('total-pnl').textContent = `¥${this.store.getTotalPnL().toFixed(2)}`;
        document.getElementById('trade-count').textContent = this.store.data.trades.length;
    }

    getTradeTypeText(type) {
        const map = {
            'buy-call': '买入Call',
            'sell-call': '卖出Call',
            'buy-put': '买入Put',
            'sell-put': '卖出Put'
        };
        return map[type] || type;
    }

    setupProgress() {
        // 初始化时渲染一次
        this.renderProgress();
    }

    renderProgress() {
        const completedDays = this.store.data.checkIns.length;
        document.getElementById('completed-days').textContent = completedDays;
        document.getElementById('days-progress').style.width = `${(completedDays / 7) * 100}%`;
        document.querySelector('.progress-label').textContent = `${completedDays} / 7 天`;

        // 渲染日历
        this.renderCalendar();

        // 渲染图表
        this.renderCharts();
    }

    renderCalendar() {
        const calendarGrid = document.getElementById('calendar-grid');
        const today = new Date();
        const startDate = new Date(this.store.data.startDate);

        // 生成30天的日历
        let html = '';
        for (let i = 0; i < 30; i++) {
            const date = new Date(startDate);
            date.setDate(date.getDate() + i);
            const dateStr = date.toISOString().split('T')[0];
            const isChecked = this.store.data.checkIns.includes(dateStr);
            const isToday = dateStr === today.toISOString().split('T')[0];

            html += `<div class="calendar-day ${isChecked ? 'checked' : ''} ${isToday ? 'today' : ''}">
                ${date.getDate()}
            </div>`;
        }

        calendarGrid.innerHTML = html;
    }

    renderCharts() {
        // 学习时长统计（模拟数据：每次打卡20分钟）
        const timeCtx = document.getElementById('time-chart');
        if (timeCtx && !timeCtx.chart) {
            const days = this.store.data.checkIns.map(d => d.substring(5));
            const times = this.store.data.checkIns.map(() => 20);

            timeCtx.chart = new Chart(timeCtx, {
                type: 'bar',
                data: {
                    labels: days,
                    datasets: [{
                        label: '学习时长（分钟）',
                        data: times,
                        backgroundColor: 'rgba(37, 99, 235, 0.5)',
                        borderColor: 'rgba(37, 99, 235, 1)',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }

        // 模拟盈亏曲线
        const pnlCtx = document.getElementById('pnl-chart');
        if (pnlCtx && !pnlCtx.chart) {
            const closedTrades = this.store.data.trades.filter(t => t.status === 'closed');
            let cumPnL = 0;
            const pnlData = closedTrades.map(t => {
                cumPnL += t.pnl || 0;
                return cumPnL;
            });

            pnlCtx.chart = new Chart(pnlCtx, {
                type: 'line',
                data: {
                    labels: closedTrades.map((t, i) => `交易${i + 1}`),
                    datasets: [{
                        label: '累计盈亏（¥）',
                        data: pnlData,
                        borderColor: 'rgba(16, 185, 129, 1)',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }
    }

    setupQuiz() {
        const submitBtn = document.getElementById('submit-answer-btn');
        const nextBtn = document.getElementById('next-quiz-btn');

        submitBtn.addEventListener('click', () => {
            if (this.selectedAnswer === null) {
                alert('请先选择一个答案！');
                return;
            }

            this.checkAnswer();
        });

        nextBtn.addEventListener('click', () => {
            this.loadQuiz();
        });

        this.loadQuiz();
    }

    loadQuiz() {
        // 随机选择一道题
        this.currentQuiz = quizBank[Math.floor(Math.random() * quizBank.length)];
        this.selectedAnswer = null;

        document.getElementById('quiz-question-text').textContent = this.currentQuiz.question;
        document.getElementById('quiz-date').textContent = new Date().toLocaleDateString('zh-CN');

        const optionsContainer = document.getElementById('quiz-options');
        optionsContainer.innerHTML = this.currentQuiz.options.map((option, index) => `
            <div class="quiz-option" data-index="${index}">
                ${String.fromCharCode(65 + index)}. ${option}
            </div>
        `).join('');

        // 添加选项点击事件
        document.querySelectorAll('.quiz-option').forEach(option => {
            option.addEventListener('click', () => {
                document.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
                option.classList.add('selected');
                this.selectedAnswer = parseInt(option.dataset.index);
            });
        });

        document.getElementById('quiz-answer').classList.add('hidden');
        document.getElementById('submit-answer-btn').classList.remove('hidden');
        document.getElementById('next-quiz-btn').classList.add('hidden');

        this.updateQuizStats();
    }

    checkAnswer() {
        const correct = this.selectedAnswer === this.currentQuiz.correct;

        this.store.addQuizResult(
            this.currentQuiz.question,
            this.selectedAnswer,
            correct,
            this.currentQuiz.explanation
        );

        // 显示答案
        const options = document.querySelectorAll('.quiz-option');
        options.forEach((option, index) => {
            if (index === this.currentQuiz.correct) {
                option.classList.add('correct');
            } else if (index === this.selectedAnswer) {
                option.classList.add('wrong');
            }
            option.style.pointerEvents = 'none';
        });

        document.getElementById('quiz-explanation').textContent = this.currentQuiz.explanation;
        document.getElementById('quiz-answer').classList.remove('hidden');
        document.getElementById('submit-answer-btn').classList.add('hidden');
        document.getElementById('next-quiz-btn').classList.remove('hidden');

        this.updateQuizStats();

        if (correct) {
            alert('✓ 回答正确！');
        } else {
            alert('✗ 回答错误，查看解析吧');
        }
    }

    updateQuizStats() {
        document.getElementById('total-quizzes').textContent = this.store.data.quizzes.length;
        document.getElementById('quiz-accuracy').textContent = `${this.store.getQuizAccuracy()}%`;
    }

    updateUI() {
        document.getElementById('streak-count').textContent = this.store.getStreak();
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new OptionLab();
});