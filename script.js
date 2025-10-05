// Variables globales
        let tasks = [];
        let taskIdCounter = 0;
        let currentFilter = 'all';
        let currentPriority = 'low';

        // Éléments DOM
        const taskInput = document.getElementById('taskInput');
        const addBtn = document.getElementById('addBtn');
        const taskList = document.getElementById('taskList');
        const taskCount = document.getElementById('taskCount');
        const completedCount = document.getElementById('completedCount');
        const activeCount = document.getElementById('activeCount');
        const filterBtns = document.querySelectorAll('.filter-btn');
        const priorityBtns = document.querySelectorAll('.priority-btn');
        const clearCompleted = document.getElementById('clearCompleted');
        const clearAll = document.getElementById('clearAll');

        // Charger les données depuis localStorage
        function loadFromLocalStorage() {
            const savedTasks = localStorage.getItem('tasks');
            const savedCounter = localStorage.getItem('taskIdCounter');
            
            if (savedTasks) {
                tasks = JSON.parse(savedTasks);
            }
            if (savedCounter) {
                taskIdCounter = parseInt(savedCounter);
            }
        }

        // Sauvegarder dans localStorage
        function saveToLocalStorage() {
            localStorage.setItem('tasks', JSON.stringify(tasks));
            localStorage.setItem('taskIdCounter', taskIdCounter.toString());
        }

        // Afficher une notification
        function showNotification(message) {
            const notification = document.createElement('div');
            notification.className = 'notification';
            notification.textContent = message;
            document.body.appendChild(notification);

            setTimeout(() => {
                notification.remove();
            }, 2000);
        }

        // Ajouter une tâche
        function addTask() {
            const taskText = taskInput.value.trim();
            
            if (taskText === '') {
                alert('Veuillez entrer une tâche !');
                return;
            }

            const task = {
                id: taskIdCounter++,
                text: taskText,
                completed: false,
                priority: currentPriority,
                createdAt: new Date().toLocaleString('fr-FR')
            };

            tasks.push(task);
            taskInput.value = '';
            saveToLocalStorage();
            renderTasks();
            showNotification('✅ Tâche ajoutée !');
        }

        // Supprimer une tâche
        function deleteTask(id) {
            const taskElement = document.querySelector(`[data-id="${id}"]`);
            taskElement.classList.add('fade-out');
            
            setTimeout(() => {
                tasks = tasks.filter(task => task.id !== id);
                saveToLocalStorage();
                renderTasks();
                showNotification('🗑️ Tâche supprimée');
            }, 300);
        }

        // Marquer une tâche comme terminée
        function toggleTask(id) {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.completed = !task.completed;
                saveToLocalStorage();
                renderTasks();
            }
        }

        // Filtrer les tâches
        function filterTasks() {
            if (currentFilter === 'all') return tasks;
            if (currentFilter === 'active') return tasks.filter(t => !t.completed);
            if (currentFilter === 'completed') return tasks.filter(t => t.completed);
        }

        // Afficher les tâches
        function renderTasks() {
            taskList.innerHTML = '';
            const filteredTasks = filterTasks();

            if (filteredTasks.length === 0) {
                taskList.innerHTML = '<div class="empty-state">Aucune tâche dans cette catégorie 🎉</div>';
            } else {
                filteredTasks.forEach(task => {
                    const li = document.createElement('li');
                    li.className = `task-item priority-${task.priority} ${task.completed ? 'completed' : ''}`;
                    li.dataset.id = task.id;
                    
                    li.innerHTML = `
                        <input 
                            type="checkbox" 
                            class="checkbox" 
                            ${task.completed ? 'checked' : ''}
                            onchange="toggleTask(${task.id})"
                        >
                        <div class="task-content">
                            <div class="task-text">${task.text}</div>
                            <div class="task-date">${task.createdAt}</div>
                        </div>
                        <button class="delete-btn" onclick="deleteTask(${task.id})">Supprimer</button>
                    `;
                    
                    taskList.appendChild(li);
                });
            }

            updateStats();
        }

        // Mettre à jour les statistiques
        function updateStats() {
            const total = tasks.length;
            const completed = tasks.filter(t => t.completed).length;
            const active = total - completed;
            
            taskCount.textContent = `${total} tâche(s)`;
            completedCount.textContent = `${completed} terminée(s)`;
            activeCount.textContent = `${active} active(s)`;
        }

        // Effacer les tâches terminées
        function clearCompletedTasks() {
            if (tasks.filter(t => t.completed).length === 0) {
                alert('Aucune tâche terminée à effacer !');
                return;
            }
            
            if (confirm('Voulez-vous vraiment supprimer toutes les tâches terminées ?')) {
                tasks = tasks.filter(t => !t.completed);
                saveToLocalStorage();
                renderTasks();
                showNotification('🗑️ Tâches terminées supprimées');
            }
        }

        // Effacer toutes les tâches
        function clearAllTasks() {
            if (tasks.length === 0) {
                alert('Aucune tâche à effacer !');
                return;
            }
            
            if (confirm('Voulez-vous vraiment supprimer TOUTES les tâches ?')) {
                tasks = [];
                saveToLocalStorage();
                renderTasks();
                showNotification('❌ Toutes les tâches supprimées');
            }
        }

        // Événements - Filtres
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                renderTasks();
            });
        });

        // Événements - Priorités
        priorityBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                priorityBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                currentPriority = btn.dataset.priority;
            });
        });

        // Événements - Boutons d'action
        addBtn.addEventListener('click', addTask);
        clearCompleted.addEventListener('click', clearCompletedTasks);
        clearAll.addEventListener('click', clearAllTasks);

        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addTask();
            }
        });

        // Initialisation
        loadFromLocalStorage();
        renderTasks();