document.addEventListener('DOMContentLoaded', () => {
    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // DOM Elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const taskStats = document.getElementById('task-stats');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');

    // Init
    renderTodos();
    updateStats();

    // Event Listeners
    todoForm.addEventListener('submit', addTodo);
    todoList.addEventListener('click', handleTodoClick);
    clearCompletedBtn.addEventListener('click', clearCompleted);
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active class
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Apply filter
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Functions
    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
        updateStats();
    }

    function addTodo(e) {
        e.preventDefault();
        const text = todoInput.value.trim();
        
        if (text) {
            const newTodo = {
                id: Date.now().toString(),
                text: text,
                completed: false
            };
            
            todos.push(newTodo);
            saveTodos();
            
            todoInput.value = '';
            
            // If currently filtering by 'completed', switch to 'all' or 'active' to show the new task
            if (currentFilter === 'completed') {
                filterBtns[0].click(); // Click 'All'
            } else {
                renderTodos();
            }
        }
    }

    function handleTodoClick(e) {
        const item = e.target.closest('.todo-item');
        if (!item) return;

        const id = item.dataset.id;
        
        // Handle Delete
        if (e.target.closest('.delete-btn')) {
            item.classList.add('removing');
            setTimeout(() => {
                todos = todos.filter(t => t.id !== id);
                saveTodos();
                renderTodos();
            }, 300); // Wait for exit animation
            return;
        }

        // Handle Toggle
        if (e.target.closest('.todo-content')) {
            const todo = todos.find(t => t.id === id);
            todo.completed = !todo.completed;
            saveTodos();
            
            // If in active or completed filter, we might need to remove it from view
            if (currentFilter !== 'all') {
                item.classList.add('removing');
                setTimeout(() => {
                    renderTodos();
                }, 300);
            } else {
                renderTodos();
            }
        }
    }

    function clearCompleted() {
        const completedCount = todos.filter(t => t.completed).length;
        if (completedCount === 0) return;

        // Add removing class to all completed items in DOM
        document.querySelectorAll('.todo-item.completed').forEach(item => {
            item.classList.add('removing');
        });

        setTimeout(() => {
            todos = todos.filter(t => !t.completed);
            saveTodos();
            renderTodos();
        }, 300);
    }

    function renderTodos() {
        todoList.innerHTML = '';

        const filteredTodos = todos.filter(todo => {
            if (currentFilter === 'active') return !todo.completed;
            if (currentFilter === 'completed') return todo.completed;
            return true;
        });

        if (todos.length === 0) {
            todoList.innerHTML = `<li class="empty-state">No tasks pending. Time to chill! ✨</li>`;
            return;
        }

        if (filteredTodos.length === 0) {
            todoList.innerHTML = `<li class="empty-state">No ${currentFilter} tasks.</li>`;
            return;
        }

        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;
            
            li.innerHTML = `
                <div class="todo-content">
                    <div class="checkbox">
                        <i class="fas fa-check"></i>
                    </div>
                    <span class="todo-text">${escapeHTML(todo.text)}</span>
                </div>
                <button class="delete-btn" aria-label="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            
            todoList.appendChild(li);
        });
    }

    function updateStats() {
        const activeCount = todos.filter(t => !t.completed).length;
        taskStats.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} remaining`;
        
        const hasCompleted = todos.some(t => t.completed);
        clearCompletedBtn.style.opacity = hasCompleted ? '1' : '0.5';
        clearCompletedBtn.style.pointerEvents = hasCompleted ? 'auto' : 'none';
        
        // Hide filters and clear btn if no tasks
        const isListEmpty = todos.length === 0;
        document.querySelector('.filters').style.display = isListEmpty ? 'none' : 'flex';
        document.querySelector('.actions-footer').style.display = isListEmpty ? 'none' : 'flex';
    }

    // Basic HTML escaping to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
