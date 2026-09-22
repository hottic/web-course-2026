let tasks = [];
let currentFilter = 'all';

const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const counter = document.getElementById('counter');
const filterButtons = document.querySelectorAll('.filter-btn');

function render() {
    const filteredTasks = tasks.filter((task) => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<li class="empty-message">Задач нет</li>';
    } else {
        taskList.innerHTML = filteredTasks
            .map(
                (task) => `
        <li class="task-item" data-id="${task.id}">
          <label class="task-item-content">
            <input type="checkbox" class="toggle-checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text ${task.completed ? 'completed' : ''}">${task.text}</span>
          </label>
          <button type="button" class="delete-btn">Удалить</button>
        </li>
      `
            )
            .join('');
    }

    const remainingCount = tasks.filter((task) => !task.completed).length;
    const completedCount = tasks.filter((task) => task.completed).length;
    counter.textContent = `Осталось: ${remainingCount}, Выполнено: ${completedCount}`;
}

function addTask() {
    const text = taskInput.value.trim();

    if (text === '') {
        alert('Пожалуйста, введите текст задачи!');
        taskInput.focus();
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false
    };

    tasks.push(newTask);
    taskInput.value = '';
    taskInput.focus();
    render();
}

function handleListClick(event) {
    const taskItem = event.target.closest('.task-item');
    if (!taskItem) return;

    const taskId = Number(taskItem.dataset.id);

    if (event.target.classList.contains('delete-btn')) {
        tasks = tasks.filter((task) => task.id !== taskId);
        render();
    } else if (event.target.classList.contains('toggle-checkbox')) {
        tasks = tasks.map((task) => {
            if (task.id === taskId) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        render();
    }
}

function handleFilterClick(event) {
    const selectedFilter = event.target.dataset.filter;
    if (!selectedFilter) return;

    currentFilter = selectedFilter;

    filterButtons.forEach((button) => {
        if (button.dataset.filter === currentFilter) {
            button.classList.add('active');
        } else {
            button.classList.remove('active');
        }
    });

    render();
}

addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        addTask();
    }
});

taskList.addEventListener('click', handleListClick);

filterButtons.forEach((button) => {
    button.addEventListener('click', handleFilterClick);
});

render();