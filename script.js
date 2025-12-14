// --- CONFIGURAÇÃO DA NUVEM (Google Apps Script) ---
// ** VOCÊ DEVE SUBSTITUIR ESTA URL PELA SUA URL DE IMPLANTAÇÃO REAL **
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyPS9iajbTIUs-FN5MYOP5Up7dPpoiCa-QatAOn8cK8QHv1amSfbr6cefCfPW-XHWRyZA/exec'; 
// ----------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    // Referências aos elementos...
    // ...document.addEventListener('DOMContentLoaded', () => {
    // Referências aos elementos
    const goalsListContainer = document.getElementById('goals-list-container');
    const addGoalBtn = document.getElementById('add-goal-btn');
    const foodNotesTextarea = document.getElementById('daily-food-notes');
    const workoutButtonsContainer = document.getElementById('workout-buttons-container'); 
    const dailyWorkoutTypeInput = document.getElementById('daily-workout-type'); 
    const checkboxes = document.querySelectorAll('.daily-checklist input[type="checkbox"]'); 
    const rewardCounterSpan = document.getElementById('reward-counter'); 
    const totalRewardCounterSpan = document.getElementById('total-reward-counter'); 
    const confettiContainer = document.getElementById('confetti-container');
    const trackingTableBody = document.querySelector('#habit-tracking-table tbody');
    const trackingSummaryDiv = document.getElementById('habit-tracking-summary');
    const tasksListContainer = document.getElementById('tasks-list-container'); 
    const addTaskBtn = document.getElementById('add-task-btn'); 
    // Elementos de Produtividade/Humor
    const productivitySlider = document.getElementById('productivity-slider');
    const currentProductivityText = document.getElementById('current-productivity-text');
    const productivitySummaryContainer = document.getElementById('productivity-summary-container');
    const moodOptionsContainer = document.getElementById('mood-options-container');
    const dailyMoodNotesTextarea = document.getElementById('daily-mood-notes'); 
    // Botões OK
    const saveFoodNotesBtn = document.getElementById('save-food-notes-btn'); 
    const saveMoodNotesBtn = document.getElementById('save-mood-notes-btn'); 
    // Elementos do Calendário
    const calendarGrid = document.getElementById('calendar-grid');
    const currentMonthYearHeader = document.getElementById('current-month-year');
    const prevMonthBtn = document.getElementById('prev-month-btn');
    const nextMonthBtn = document.getElementById('next-month-btn');
    const calendarEventNotesContainer = document.getElementById('calendar-event-notes-container');
    const selectedCalendarDateSpan = document.getElementById('selected-calendar-date');
    const calendarEventNotesTextarea = document.getElementById('calendar-event-notes-textarea');
    const saveCalendarEventBtn = document.getElementById('save-calendar-event-btn');
    const calendarEventsListUL = document.getElementById('calendar-events-list');
    const habitCountListUL = document.getElementById('habit-count-list'); 
    // Botão de Debug
    const debugStorageBtn = document.getElementById('debug-storage-btn'); 

    const totalHabits = checkboxes.length;

    // Constantes
    const MAX_GOALS = 5;
    const MAX_TASKS = 5; 
    const todayKey = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    
    // Configuração de Humor
    const MOODS = [
        { key: 'happy', emoji: '😊', label: 'Feliz' },
        { key: 'neutral', emoji: '😐', label: 'Neutro' },
        { key: 'tired', emoji: '😩', label: 'Cansado' },
        { key: 'angry', emoji: '😡', label: 'Com Raiva' },
        { key: 'sad', emoji: '😔', label: 'Triste' },
        { key: 'motivated', emoji: '🚀', label: 'Motivado' },
        { key: 'stressed', emoji: '😥', label: 'Estressado' },
        { key: 'confused', emoji: '🤔', label: 'Dúvida/Outro' }, 
    ];
    
    // Configuração de Treino
    const WORKOUTS = [
        { key: 'pole_aula', icon: '👠', label: 'Pole Dance (Aula)' },
        { key: 'pole_casa', icon: '🏠', label: 'Pole Dance (Casa)' },
        { key: 'musculacao', icon: '🏋️', label: 'Musculação' },
        { key: 'cardio', icon: '🏃‍♀️', label: 'Cardio' },
        { key: 'alongamento', icon: '🧘‍♀️', label: 'Alongamento' },
    ];
    
    // Estado Global
    let rewardCount = 0; 
    let totalRewardCount = 0; 
    let habitHistory = {};
    let dailyNotesHistory = {}; 
    let productivityHistory = {}; 
    let moodHistory = {}; 
    let moodNotesHistory = {}; 
    let currentGoals = [];
    let currentTasks = []; 
    let calendarEvents = {}; 
    let selectedCalendarDay = null; 
    
    // Variáveis de Controle do Calendário
    let currentDate = new Date();
    let currentYear = currentDate.getFullYear() < 2026 ? 2026 : currentDate.getFullYear(); 
    let currentMonth = currentDate.getFullYear() < 2026 ? 0 : currentDate.getMonth(); 

    // --- UTILS: Carregar/Salvar Estado ---

    const loadState = () => {
        // Carregar Histórico
        const storedHabitHistory = localStorage.getItem('habitHistory');
        if (storedHabitHistory) habitHistory = JSON.parse(storedHabitHistory);
        
        const storedDailyNotesHistory = localStorage.getItem('dailyNotesHistory');
        if (storedDailyNotesHistory) dailyNotesHistory = JSON.parse(storedDailyNotesHistory);
        
        const storedProductivityHistory = localStorage.getItem('productivityHistory');
        if (storedProductivityHistory) productivityHistory = JSON.parse(storedProductivityHistory);

        const storedMoodHistory = localStorage.getItem('moodHistory');
        if (storedMoodHistory) moodHistory = JSON.parse(storedMoodHistory);

        const storedMoodNotesHistory = localStorage.getItem('moodNotesHistory');
        if (storedMoodNotesHistory) moodNotesHistory = JSON.parse(storedMoodNotesHistory);
        
        const storedGoals = localStorage.getItem('currentGoals');
        if (storedGoals) currentGoals = JSON.parse(storedGoals);
        
        const storedTasks = localStorage.getItem('currentTasks');
        if (storedTasks) currentTasks = JSON.parse(storedTasks);
        
        const storedTotalReward = localStorage.getItem('totalRewardCount');
        if (storedTotalReward) totalRewardCount = parseInt(storedTotalReward, 10);
        
        const storedCalendarEvents = localStorage.getItem('calendarEvents');
        if (storedCalendarEvents) calendarEvents = JSON.parse(storedCalendarEvents);

        totalRewardCounterSpan.textContent = totalRewardCount;
        
        // Carregar estado de hoje (Recompensa, Hábitos, Notas)
        const todayData = habitHistory[todayKey] || {};
        rewardCount = todayData.reward || 0;
        rewardCounterSpan.textContent = rewardCount;
        
        // Hábitos Diários
        checkboxes.forEach(checkbox => {
            const habitKey = checkbox.dataset.habit;
            checkbox.checked = todayData[habitKey] || false;
        });

        // Carregar Notas de Alimentação e Treino
        if (dailyNotesHistory[todayKey]) {
            foodNotesTextarea.value = dailyNotesHistory[todayKey].food || ''; 
            const todayWorkout = dailyNotesHistory[todayKey].workoutType || '';
            dailyWorkoutTypeInput.value = todayWorkout;
        } else {
            foodNotesTextarea.value = ''; 
            dailyWorkoutTypeInput.value = '';
        }

        // Carregar Produtividade
        productivitySlider.value = productivityHistory[todayKey] || 3;
        updateProductivityText(productivitySlider.value);
        
        // Carregar Humor
        const todayMood = moodHistory[todayKey];
        if (todayMood) {
            selectMoodOption(todayMood);
        }
        
        // Carregar Anotação de Humor
        // Garantimos que dailyMoodNotesTextarea receba o valor salvo (ou string vazia)
        dailyMoodNotesTextarea.value = moodNotesHistory[todayKey] || '';
    };

    const saveState = () => {
        // Salva notas do dia (Alimentação e Treino)
        const selectedWorkout = dailyWorkoutTypeInput.value;
        dailyNotesHistory[todayKey] = {
            // Salva a nota de alimentação
            food: foodNotesTextarea.value, 
            workoutType: selectedWorkout
        };
        
        // Salva produtividade
        productivityHistory[todayKey] = parseInt(productivitySlider.value, 10);
        
        // Salva Humor
        const selectedMood = moodOptionsContainer.querySelector('.mood-option.selected');
        const moodKey = selectedMood ? selectedMood.dataset.mood : null;
        moodHistory[todayKey] = moodKey;
        
        // CORREÇÃO: Salva Anotação de Humor como a string exata no campo, garantindo persistência.
        moodNotesHistory[todayKey] = dailyMoodNotesTextarea.value; 

        // Salva todos os estados no Local Storage
        localStorage.setItem('habitHistory', JSON.stringify(habitHistory));
        localStorage.setItem('dailyNotesHistory', JSON.stringify(dailyNotesHistory));
        localStorage.setItem('productivityHistory', JSON.stringify(productivityHistory));
        localStorage.setItem('moodHistory', JSON.stringify(moodHistory));
        localStorage.setItem('moodNotesHistory', JSON.stringify(moodNotesHistory)); 
        localStorage.setItem('currentGoals', JSON.stringify(currentGoals));
        localStorage.setItem('currentTasks', JSON.stringify(currentTasks));
        localStorage.setItem('totalRewardCount', totalRewardCount);
        localStorage.setItem('calendarEvents', JSON.stringify(calendarEvents));
    };

    // Função de Debug para Local Storage
    const debugLocalStorage = () => {
        console.log("--- DADOS DO LOCAL STORAGE ---");
        
        const dailyNotes = localStorage.getItem('dailyNotesHistory');
        try {
            const parsedDailyNotes = JSON.parse(dailyNotes);
            console.log("dailyNotesHistory (Notas de Alimentação/Treino):", parsedDailyNotes);
            if (parsedDailyNotes && parsedDailyNotes[todayKey]) {
                console.log(`Nota de Alimentação de HOJE (${todayKey}):`, parsedDailyNotes[todayKey].food);
            }
        } catch (e) {
            console.error("Erro ao analisar dailyNotesHistory:", e);
        }
        
        const moodNotes = localStorage.getItem('moodNotesHistory');
        try {
            const parsedMoodNotes = JSON.parse(moodNotes);
            console.log("moodNotesHistory (Notas de Humor):", parsedMoodNotes);
            if (parsedMoodNotes && parsedMoodNotes[todayKey]) {
                // A chave pode ser o próprio texto.
                console.log(`Nota de Humor de HOJE (${todayKey}):`, parsedMoodNotes[todayKey]);
            }
        } catch (e) {
            console.error("Erro ao analisar moodNotesHistory:", e);
        }
        
        console.log("------------------------------");
    };

    if (debugStorageBtn) {
        debugStorageBtn.addEventListener('click', debugLocalStorage);
    }

    // --- UTILS: Gerenciamento de Limites e Animações ---

    const updateGoalLimit = () => {
        addGoalBtn.disabled = currentGoals.length >= MAX_GOALS;
    };
    
    const updateTaskLimit = () => { 
        addTaskBtn.disabled = currentTasks.length >= MAX_TASKS;
    };
    
    const createRewardStarAnimation = (element) => {
        const star = document.createElement('span');
        star.classList.add('reward-star');
        star.textContent = '🌟';
        const rect = element.getBoundingClientRect();
        star.style.left = `${rect.left + rect.width / 2}px`;
        star.style.top = `${rect.top + rect.height / 2}px`;
        document.body.appendChild(star);
        setTimeout(() => star.remove(), 1000); 
    };

    const createHeartAnimation = (element) => {
        const heart = document.createElement('span');
        heart.classList.add('heart-animation');
        heart.textContent = '❤️';
        const rect = element.getBoundingClientRect();
        heart.style.left = `${rect.left + rect.width / 2}px`;
        heart.style.top = `${rect.top + rect.height / 2}px`;
        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), 1200); 
    };
    
    const createFireworkAnimation = (element) => {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const color = '#ffc94b'; 
        
        for (let i = 0; i < 30; i++) {
            const spark = document.createElement('div');
            spark.classList.add('firework-spark');
            spark.style.backgroundColor = color;
            spark.style.left = `${centerX}px`;
            spark.style.top = `${centerY}px`;

            const angle = Math.random() * 2 * Math.PI;
            const distance = Math.random() * 50 + 20; 
            const xEnd = centerX + distance * Math.cos(angle);
            const yEnd = centerY + distance * Math.sin(angle);
            
            spark.style.setProperty('--x-end', `${xEnd}px`);
            spark.style.setProperty('--y-end', `${yEnd}px`);
            spark.style.animationDelay = `${Math.random() * 0.2}s`;
            
            document.body.appendChild(spark);
            setTimeout(() => spark.remove(), 1500);
        }
    };
    
    const createConfetti = () => {
        const colors = [
            'var(--primary-color)', 'var(--secondary-color)', 
            'var(--accent-color)', 'var(--highlight-color)'
        ];
        const pieces = 50; 
        
        for (let i = 0; i < pieces; i++) {
            const piece = document.createElement('div');
            piece.classList.add('confetti-piece');
            piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            
            piece.style.left = `${Math.random() * 100}vw`;
            piece.style.top = `${-Math.random() * 20}px`;
            
            const size = Math.random() * 10 + 5; 
            piece.style.width = `${size}px`;
            piece.style.height = `${size}px`;
            piece.style.transform = `rotate(${Math.random() * 360}deg)`;
            
            confettiContainer.appendChild(piece);
            setTimeout(() => piece.remove(), 5000); 
        }
    };


    // --- MÓDULO 1: Metas e Tarefas (Mantido) ---

    const autoResizeTextarea = (textarea) => {
        textarea.style.height = 'auto'; 
        textarea.style.height = textarea.scrollHeight + 'px'; 
    };

    const renderGoals = () => {
        goalsListContainer.innerHTML = '';
        currentGoals.forEach((goal, index) => {
            const goalItem = document.createElement('div');
            goalItem.classList.add('goal-item');
            if (goal.completed) goalItem.classList.add('completed');
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.classList.add('complete-goal-checkbox');
            checkbox.checked = goal.completed;
            checkbox.addEventListener('change', (e) => toggleGoalCompletion(index, e.target.closest('.goal-item')));
            
            const textarea = document.createElement('textarea');
            textarea.value = goal.text;
            textarea.rows = 1; 
            textarea.placeholder = 'Digite sua meta aqui...';
            textarea.addEventListener('input', (e) => updateGoalText(index, e.target.value, e.target));
            textarea.addEventListener('focus', () => autoResizeTextarea(textarea));
            textarea.addEventListener('blur', () => autoResizeTextarea(textarea));

            const removeBtn = document.createElement('button');
            removeBtn.classList.add('remove-btn', 'remove-goal-btn');
            removeBtn.innerHTML = '×';
            removeBtn.addEventListener('click', () => removeGoal(index));
            
            goalItem.appendChild(checkbox);
            goalItem.appendChild(textarea);
            goalItem.appendChild(removeBtn);
            goalsListContainer.appendChild(goalItem);
            
            autoResizeTextarea(textarea);
        });
        updateGoalLimit();
        saveState();
    };

    const addGoal = () => {
        if (currentGoals.length >= MAX_GOALS) return;
        currentGoals.push({ text: 'Nova Meta', completed: false });
        renderGoals();
    };

    const updateGoalText = (index, newText, textarea) => {
        currentGoals[index].text = newText;
        autoResizeTextarea(textarea);
        saveState();
    };
    
    const toggleGoalCompletion = (index, element) => {
        currentGoals[index].completed = !currentGoals[index].completed;
        if (currentGoals[index].completed) {
            createFireworkAnimation(element); 
        }
        renderGoals();
    };
    
    const removeGoal = (index) => {
        currentGoals.splice(index, 1);
        renderGoals();
    };

    addGoalBtn.addEventListener('click', addGoal);

    // Tarefas
    const renderTasks = () => {
        tasksListContainer.innerHTML = '';
        currentTasks.forEach((task, index) => {
            const taskItem = document.createElement('div');
            taskItem.classList.add('task-item');
            if (task.completed) taskItem.classList.add('completed');
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.classList.add('complete-task-checkbox');
            checkbox.checked = task.completed;
            checkbox.addEventListener('change', (e) => toggleTaskCompletion(index, e.target.closest('.task-item')));
            
            const textarea = document.createElement('textarea');
            textarea.value = task.text;
            textarea.rows = 1; 
            textarea.placeholder = 'Digite sua tarefa aqui...';
            textarea.addEventListener('input', (e) => updateTaskText(index, e.target.value, e.target));
            textarea.addEventListener('focus', () => autoResizeTextarea(textarea));
            textarea.addEventListener('blur', () => autoResizeTextarea(textarea));

            const removeBtn = document.createElement('button');
            removeBtn.classList.add('remove-btn', 'remove-task-btn');
            removeBtn.innerHTML = '×';
            removeBtn.addEventListener('click', () => removeTask(index));
            
            taskItem.appendChild(checkbox);
            taskItem.appendChild(textarea);
            taskItem.appendChild(removeBtn);
            tasksListContainer.appendChild(taskItem);

            autoResizeTextarea(textarea); 
        });
        updateTaskLimit();
        saveState();
    };

    const addTask = () => {
        if (currentTasks.length >= MAX_TASKS) return;
        currentTasks.push({ text: 'Nova Tarefa', completed: false });
        renderTasks();
    };
    
    const updateTaskText = (index, newText, textarea) => {
        currentTasks[index].text = newText;
        autoResizeTextarea(textarea);
        saveState();
    };
    
    // PONTUAÇÃO DE RECOMPENSA
    const toggleTaskCompletion = (index, element) => {
        const wasCompleted = currentTasks[index].completed;
        currentTasks[index].completed = !wasCompleted; 

        if (currentTasks[index].completed) {
            createHeartAnimation(element);
            
            if (!wasCompleted) {
                rewardCount += 1;
                totalRewardCount += 1;
                rewardCounterSpan.textContent = rewardCount;
                totalRewardCounterSpan.textContent = totalRewardCount;
                createRewardStarAnimation(element); 
            }

        } else {
            if (wasCompleted) {
                rewardCount -= 1;
                totalRewardCount -= 1;
                rewardCounterSpan.textContent = rewardCount;
                totalRewardCounterSpan.textContent = totalRewardCount;
            }
        }
        
        renderTasks();
    };

    const removeTask = (index) => {
        currentTasks.splice(index, 1);
        renderTasks();
    };

    addTaskBtn.addEventListener('click', addTask);
    
    // --- MÓDULO 2: Hábitos e Recompensas ---
    
    const updateHabitTracking = (e) => {
        let completedToday = 0;
        const todayHabits = {};
        checkboxes.forEach(checkbox => {
            const habitKey = checkbox.dataset.habit;
            todayHabits[habitKey] = checkbox.checked;
            if (checkbox.checked) completedToday++;
        });

        const oldHabitData = habitHistory[todayKey] || {};
        const oldCompletion = Object.values(oldHabitData).filter(v => v === true).length;
        let rewardChange = 0;
        if (completedToday > oldCompletion) {
            rewardChange = completedToday - oldCompletion;
            rewardCount += rewardChange;
            totalRewardCount += rewardChange;
            createRewardStarAnimation(e.target.closest('.habit-item'));
        } else if (completedToday < oldCompletion) {
            rewardChange = completedToday - oldCompletion;
            rewardCount += rewardChange;
            totalRewardCount += rewardChange;
        }
        rewardCounterSpan.textContent = rewardCount;
        totalRewardCounterSpan.textContent = totalRewardCount;
        
        if (completedToday === totalHabits && totalHabits > 0) {
            createConfetti();
        }

        habitHistory[todayKey] = { ...todayHabits, reward: rewardCount };
        saveState();
        renderWeeklyTracking();
        renderHabitCountSummary(); 
    };

    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', updateHabitTracking);
    });

    // --- MÓDULO 3: Acompanhamento Semanal e Resumo ---

    const getDayName = (date) => {
        return date.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3);
    };

    const renderWeeklyTracking = () => {
        trackingTableBody.innerHTML = '';
        const today = new Date();
        const daysOfWeek = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            daysOfWeek.push(date);
        }
        
        let completionSummaryHtml = '';
        let totalCompletedAllDays = 0;
        let totalPossible = 0;

        daysOfWeek.forEach(date => {
            const dateKey = date.toISOString().slice(0, 10);
            const data = habitHistory[dateKey] || {};
            const completedCount = Object.values(data).filter(v => v === true).length;
            const percentage = totalHabits > 0 ? Math.round((completedCount / totalHabits) * 100) : 0;
            
            totalCompletedAllDays += completedCount;
            totalPossible += totalHabits;
            
            const tr = document.createElement('tr');
            if (dateKey === todayKey) {
                tr.classList.add('today');
            }
            
            tr.innerHTML = `
                <td>${getDayName(date)}</td>
                <td class="${data.medicamentos ? 'completed' : ''}">${data.medicamentos ? '✓' : ''}</td>
                <td class="${data.agua ? 'completed' : ''}">${data.agua ? '✓' : ''}</td>
                <td class="${data.skincare ? 'completed' : ''}">${data.skincare ? '✓' : ''}</td>
                <td class="${data.atividade ? 'completed' : ''}">${data.atividade ? '✓' : ''}</td>
                <td class="${data.estudo ? 'completed' : ''}">${data.estudo ? '✓' : ''}</td>
                <td>${percentage}%</td>
            `;
            trackingTableBody.appendChild(tr);
        });

        const totalOverallPercentage = totalPossible > 0 ? Math.round((totalCompletedAllDays / totalPossible) * 100) : 0;
        
        completionSummaryHtml = `
            <p><strong>Total de Hábitos Concluídos (7 dias):</strong> ${totalCompletedAllDays} de ${totalPossible}</p>
            <p><strong>Média de Conclusão Semanal:</strong> ${totalOverallPercentage}%</p>
        `;
        trackingSummaryDiv.innerHTML = completionSummaryHtml;
    };

    // Cálculo de contagem total
    const renderHabitCountSummary = () => {
        habitCountListUL.innerHTML = '';
        const habitCounts = { medicamentos: 0, agua: 0, skincare: 0, atividade: 0, estudo: 0 };
        const habitLabels = { medicamentos: '💊 Tomar medicamentos', agua: '💧 Beber 2L de água', skincare: '🧖‍♀️ Skin Care/Rotina Matinal', atividade: '💪 Atividade física', estudo: '📚 Estudar/Ler' };
        
        Object.keys(habitHistory).forEach(dateKey => {
            const data = habitHistory[dateKey] || {};
            Object.keys(habitCounts).forEach(habit => {
                if (data[habit]) {
                    habitCounts[habit]++;
                }
            });
        });

        const sectionTitle = document.querySelector('#habit-count-summary h3');
        if(sectionTitle) {
             sectionTitle.textContent = 'Contagem TOTAL de Conclusões de Hábitos:';
        }
        
        Object.keys(habitCounts).forEach(habit => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${habitLabels[habit]}:</span> <strong>${habitCounts[habit]} vezes</strong>`;
            habitCountListUL.appendChild(li);
        });
    };

    // --- MÓDULO 4: Produtividade e Humor ---

    const updateProductivityText = (value) => {
        let label = '';
        switch (parseInt(value, 10)) {
            case 1: label = 'Muito Ruim'; break;
            case 2: label = 'Ruim'; break;
            case 3: label = 'Neutro'; break;
            case 4: label = 'Bom'; break;
            case 5: label = 'Ótimo'; break;
            default: label = 'Neutro'; break;
        }
        currentProductivityText.textContent = `${label} (${value})`;
        saveState();
        renderSummary(); 
    };
    
    productivitySlider.addEventListener('input', (e) => updateProductivityText(e.target.value));

    const renderMoodOptions = () => {
        moodOptionsContainer.innerHTML = '';
        MOODS.forEach(mood => {
            const option = document.createElement('div');
            option.classList.add('mood-option');
            option.dataset.mood = mood.key;
            option.innerHTML = `
                <span class="emoji">${mood.emoji}</span>
                <span class="label">${mood.label}</span>
            `;
            option.addEventListener('click', () => selectMoodOption(mood.key));
            moodOptionsContainer.appendChild(option);
        });
        
        selectMoodOption(moodHistory[todayKey]); 
    };

    const selectMoodOption = (key) => {
        moodOptionsContainer.querySelectorAll('.mood-option').forEach(option => {
            option.classList.remove('selected');
        });

        if (key) {
            const selectedOption = moodOptionsContainer.querySelector(`[data-mood="${key}"]`);
            if (selectedOption) {
                selectedOption.classList.add('selected');
            }
        }
        
        moodHistory[todayKey] = key;
        saveState();
        renderSummary(); 
    };
    
    // Funções para Treino 
    const selectWorkoutOption = (key) => {
        if (!workoutButtonsContainer) return;
        workoutButtonsContainer.querySelectorAll('.workout-option').forEach(option => {
            option.classList.remove('selected');
        });

        if (key) {
            const selectedOption = workoutButtonsContainer.querySelector(`[data-workout-key="${key}"]`);
            if (selectedOption) {
                selectedOption.classList.add('selected');
            }
        }
        dailyWorkoutTypeInput.value = key;
        saveState();
        renderSummary(); 
    };

    const renderWorkoutButtons = () => {
        if (!workoutButtonsContainer) return;
        workoutButtonsContainer.innerHTML = '';

        WORKOUTS.forEach(workout => {
            const button = document.createElement('div');
            button.classList.add('workout-option');
            button.dataset.workoutKey = workout.key;
            button.innerHTML = `
                <span class="icon">${workout.icon}</span>
                <span class="label">${workout.label}</span>
            `;
            button.addEventListener('click', () => {
                const isSelected = button.classList.contains('selected');
                selectWorkoutOption(isSelected ? '' : workout.key); // Alterna seleção
            });
            workoutButtonsContainer.appendChild(button);
        });
        
        selectWorkoutOption(dailyWorkoutTypeInput.value);
    };

    // Lógica para os botões OK (Salvar)
    if (saveFoodNotesBtn) {
        saveFoodNotesBtn.addEventListener('click', () => {
            saveState(); // Salva as notas de alimentação
            renderSummary(); // Atualiza o resumo
            // Feedback visual: Mudar o texto para SALVO! e retornar a OK
            saveFoodNotesBtn.textContent = 'Salvo!';
            setTimeout(() => { saveFoodNotesBtn.textContent = 'OK'; }, 1000);
        });
    }

    if (saveMoodNotesBtn) {
        saveMoodNotesBtn.addEventListener('click', () => {
            saveState(); // Salva as notas de humor
            renderSummary(); // Atualiza o resumo
            // Feedback visual: Mudar o texto para SALVO! e retornar a OK
            saveMoodNotesBtn.textContent = 'Salvo!';
            setTimeout(() => { saveMoodNotesBtn.textContent = 'OK'; }, 1000);
        });
    }

    // Função para Resumo (Sem limite de 5 notas)
    const renderSummary = () => {
        const summaryContainer = document.getElementById('productivity-summary-container');
        summaryContainer.innerHTML = '<h3>Análise Histórica de Acompanhamento</h3>';

        const summaryData = {
            productivity: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
            moods: {},
            workouts: {},
            foodNotes: [],
            moodNotes: [] 
        };

        const sortedKeys = Object.keys(productivityHistory).sort().reverse();
        
        // 1. Analisar Produtividade, Humor e Treino/Alimentação
        sortedKeys.forEach(dateKey => {
            const prodValue = productivityHistory[dateKey];
            const moodKey = moodHistory[dateKey];
            const notes = dailyNotesHistory[dateKey] || {}; 
            const moodNote = moodNotesHistory[dateKey];

            // Produtividade
            if (prodValue) {
                summaryData.productivity[prodValue.toString()]++;
            }

            // Humor
            if (moodKey) {
                summaryData.moods[moodKey] = (summaryData.moods[moodKey] || 0) + 1;
            }
            
            // Treino
            const workoutKey = notes.workoutType;
            if (workoutKey) {
                summaryData.workouts[workoutKey] = (summaryData.workouts[workoutKey] || 0) + 1;
            }
            
            // Alimentação (todas as notas)
            if (notes.food && notes.food.trim()) {
                 const date = new Date(dateKey + 'T12:00:00');
                 const dateString = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
                 summaryData.foodNotes.push(`**${dateString}:** ${notes.food.trim()}`);
            }
            
            // Anotações de Humor (todas as notas)
            if (moodNote && moodNote.trim()) {
                 const date = new Date(dateKey + 'T12:00:00');
                 const dateString = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
                 summaryData.moodNotes.push(`**${dateString}:** ${moodNote.trim()}`);
            }
        });

        // Funções auxiliares para encontrar o mais frequente
        const findMostFrequent = (data, map) => {
            let maxCount = 0;
            let mostFrequent = { label: 'N/A', icon: '' };
            Object.keys(data).forEach(key => {
                if (data[key] > maxCount) {
                    maxCount = data[key];
                    const item = map.find(item => item.key === key);
                    mostFrequent = { 
                        label: item?.label || key, 
                        icon: item?.icon || item?.emoji || '', 
                        count: maxCount 
                    };
                }
            });
            return mostFrequent;
        };
        
        const getProdLabel = (value) => {
            switch (parseInt(value, 10)) {
                case 1: return 'Muito Ruim';
                case 2: return 'Ruim';
                case 3: return 'Neutro';
                case 4: return 'Bom';
                case 5: return 'Ótimo';
                default: return 'Neutro';
            }
        };
        
        const totalDays = sortedKeys.length;
        
        // 2. HTML de Produtividade (Gráficos Placeholder)
        let prodHtml = '<h4>Gráfico de Produtividade (Frequência)</h4><ul class="summary-list">';
        Object.keys(summaryData.productivity).sort().forEach(key => {
            const count = summaryData.productivity[key];
            const percent = totalDays > 0 ? (count / totalDays * 100) : 0;
            const label = getProdLabel(key);
            prodHtml += `<li>${label} (${key}): ${count} vezes (${percent.toFixed(1)}%) <div class="bar-placeholder" style="width: ${percent}%;"></div></li>`;
        });
        prodHtml += '</ul>';
        
        // 3. HTML de Humor
        const mostFrequentMood = findMostFrequent(summaryData.moods, MOODS);
        let moodHtml = `<h4>Humor Mais Frequente</h4><p class="most-frequent-item">${mostFrequentMood.icon} ${mostFrequentMood.label} (${mostFrequentMood.count} vezes)</p>`;
        
        // 4. HTML de Treino
        const mostFrequentWorkout = findMostFrequent(summaryData.workouts, WORKOUTS);
        let workoutHtml = `<h4>Treino Mais Feito</h4><p class="most-frequent-item">${mostFrequentWorkout.icon} ${mostFrequentWorkout.label} (${mostFrequentWorkout.count} vezes)</p>`;
        
        // 5. HTML de Alimentação (A lista é revertida para que o mais recente apareça no topo)
        let foodHtml = '<h4>Todas as Anotações de Alimentação:</h4><ul class="food-notes-list">';
        if (summaryData.foodNotes.length > 0) {
             // Reverte a lista de itens mapeados para que o mais recente (que está no final) apareça primeiro
             foodHtml += summaryData.foodNotes.map(note => `<li>${note}</li>`).reverse().join(''); 
        } else {
             foodHtml += '<li>Nenhuma anotação de alimentação salva.</li>';
        }
        foodHtml += '</ul>';
        
        // 6. Anotações de Humor (A lista é revertida para que o mais recente apareça no topo)
        let moodNotesHtml = '<h4>Todas as Anotações de Humor:</h4><ul class="food-notes-list">';
        if (summaryData.moodNotes.length > 0) {
             moodNotesHtml += summaryData.moodNotes.map(note => `<li>${note}</li>`).reverse().join(''); 
        } else {
             moodNotesHtml += '<li>Nenhuma anotação de humor salva.</li>';
        }
        moodNotesHtml += '</ul>';
        

        // Conteúdo final do resumo
        summaryContainer.innerHTML = `
            ${prodHtml}
            <hr>
            ${moodHtml}
            <hr>
            ${moodNotesHtml}
            <hr>
            ${workoutHtml}
            <hr>
            ${foodHtml}
            <button id="debug-storage-btn" class="action-btn" style="margin-top: 10px;">
                Mostrar Dados Salvos (Console)
            </button>
        `;
        
        // Reatribuir o listener de debug (pois o container foi sobrescrito)
        const newDebugBtn = document.getElementById('debug-storage-btn');
        if (newDebugBtn) {
            newDebugBtn.addEventListener('click', debugLocalStorage);
        }

        // Adicionar estilo inline para o placeholder da barra
        if (!document.getElementById('summary-styles')) {
            const style = document.createElement('style');
            style.id = 'summary-styles';
            style.innerHTML = `
                .summary-list { list-style: none; padding-left: 0; }
                .summary-list li { margin: 8px 0; display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 0.9em; }
                .summary-list li .bar-placeholder { height: 10px; background-color: var(--accent-color); border-radius: 5px; flex-grow: 1; max-width: 40%; transition: width 0.5s; opacity: 0.8; }
                .most-frequent-item { font-size: 1.2em; font-weight: 700; color: var(--primary-color); margin-top: 5px; }
                .food-notes-list { list-style-type: none; padding-left: 0; }
                .food-notes-list li { margin-bottom: 5px; border-left: 3px solid var(--secondary-color); padding-left: 10px; font-size: 0.9em; }
            `;
            document.head.appendChild(style);
        }
    };
    
    // --- MÓDULO 5: Calendário (Mantido) ---

    const getMonthName = (monthIndex) => {
        return new Date(currentYear, currentMonth, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    };

    const renderCalendar = () => {
        currentMonthYearHeader.textContent = getMonthName(currentMonth);
        calendarGrid.innerHTML = '';
        calendarEventNotesContainer.style.display = 'none';

        const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
        const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
        const daysInMonth = lastDayOfMonth.getDate();
        
        const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
        dayNames.forEach(name => {
            const dayNameCell = document.createElement('div');
            dayNameCell.classList.add('day-name');
            dayNameCell.textContent = name;
            calendarGrid.appendChild(dayNameCell);
        });

        let startDay = firstDayOfMonth.getDay(); 
        for (let i = 0; i < startDay; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.classList.add('day-cell', 'empty-cell');
            calendarGrid.appendChild(emptyCell);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayCell = document.createElement('div');
            dayCell.classList.add('day-cell');
            dayCell.textContent = day;
            dayCell.dataset.dateKey = dateKey;

            if (calendarEvents[dateKey]) {
                dayCell.classList.add('event-marker');
            }
            
            if (dateKey === todayKey && selectedCalendarDay === null) {
                // Seleciona o dia de hoje por padrão ao carregar
                // Removido, pois selectedCalendarDay não deve ser alterado aqui.
            }
            
            if (dateKey === selectedCalendarDay) {
                dayCell.classList.add('selected-day');
            }

            dayCell.addEventListener('click', () => selectCalendarDay(dateKey));
            calendarGrid.appendChild(dayCell);
        }
        renderSavedEvents();
    };

    const selectCalendarDay = (dateKey) => {
        selectedCalendarDay = dateKey;
        calendarGrid.querySelectorAll('.day-cell').forEach(cell => cell.classList.remove('selected-day'));
        const selectedCell = calendarGrid.querySelector(`.day-cell[data-date-key="${dateKey}"]`);
        if (selectedCell) {
            selectedCell.classList.add('selected-day');
        }

        calendarEventNotesContainer.style.display = 'block';

        const date = new Date(dateKey + 'T12:00:00');
        selectedCalendarDateSpan.textContent = date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

        calendarEventNotesTextarea.value = calendarEvents[dateKey] || '';
        calendarEventNotesTextarea.focus();
    };

    const saveCalendarEvent = () => {
        if (!selectedCalendarDay) return;
        const eventText = calendarEventNotesTextarea.value.trim();

        if (eventText) {
            calendarEvents[selectedCalendarDay] = eventText;
        } else {
            delete calendarEvents[selectedCalendarDay];
        }

        saveState();
        renderCalendar(); 
    };
    
    saveCalendarEventBtn.addEventListener('click', saveCalendarEvent);

    const renderSavedEvents = () => {
        calendarEventsListUL.innerHTML = '';
        const eventKeys = Object.keys(calendarEvents).sort();

        if (eventKeys.length === 0) {
            calendarEventsListUL.innerHTML = '<li>Nenhum evento marcado.</li>';
            return;
        }

        eventKeys.forEach(dateKey => {
            const date = new Date(dateKey + 'T12:00:00');
            const dateString = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
            const eventText = calendarEvents[dateKey];

            const li = document.createElement('li');
            li.innerHTML = `
                <span style="font-weight: 700; color: var(--primary-color);">[${dateString}]</span> ${eventText}
                <button class="remove-event-btn" data-date-key="${dateKey}">×</button>
            `;
            calendarEventsListUL.appendChild(li);
        });
        
        calendarEventsListUL.querySelectorAll('.remove-event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => removeCalendarEvent(e.target.dataset.dateKey));
        });
    };

    const removeCalendarEvent = (dateKey) => {
        delete calendarEvents[dateKey];
        saveState();
        renderCalendar();
        renderSavedEvents();
    };

    prevMonthBtn.addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar();
    });

    nextMonthBtn.addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar();
    });

    // --- Inicialização ---

    const initialize = () => {
        loadState();
        renderGoals();
        renderTasks();
        renderMoodOptions(); 
        renderWorkoutButtons(); 
        renderWeeklyTracking();
        renderHabitCountSummary(); 
        renderSummary(); 
        renderCalendar(); 
        renderSavedEvents(); 
        
        productivitySlider.addEventListener('change', saveState);
    };

    initialize();
});