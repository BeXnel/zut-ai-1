class TaskManager {
    STORAGE_KEY = "tasks";
    MIN_TEXT_LENGTH = 3;
    MAX_TEXT_LENGTH = 255;
    MIN_QUERY_LENGTH = 2;

    constructor() {
        const storedTasks = localStorage.getItem(this.STORAGE_KEY);
        this.tasks = storedTasks ? JSON.parse(storedTasks) : [];
    }

    draw() {
        const taskList = document.getElementById("task-list");
        taskList.innerHTML = "";
        this.tasks.forEach(task => this.drawSingleTask(task));
    }

    drawSingleTask(task, isSearched = false) {
        const taskList = document.getElementById("task-list");
        const li = document.createElement("li");

        const text = isSearched
            ? this.#markSearchedText(task.text)
            : task.text;

        li.innerHTML = `
            <div class="task" id="${task.id}">
                <span class="task-text">${text}</span>
                <span class="task-date">${task.date}</span>
                <button class="delete-button">🗑️</button>
            </div>
        `;
        taskList.appendChild(li);
    }

    #markSearchedText(text) {
        const query = document.getElementById("search-bar").value
        const regex = new RegExp(`(${query})`, 'gi');

        return text.replace(regex, '<mark>$1</mark>');
    }

    add(text, date) {
        if (!this.#validate({ text, date })) return;

        const uuid = self.crypto.randomUUID();
        const newTask = { id: uuid, text, date };
        this.tasks.push(newTask);
        this.saveTasks();
        this.drawSingleTask(newTask);
        this.clearNewTaskInput();
    }

    #validate(task) {
        return this.#validateText(task.text) && this.#validateDate(task.date);
    }

    #validateText(text) {
        const isValid = text && text.trim().length >= this.MIN_TEXT_LENGTH && text.trim().length <= this.MAX_TEXT_LENGTH;

        if (!isValid) {
            alert(`Task text must be between ${this.MIN_TEXT_LENGTH} and ${this.MAX_TEXT_LENGTH} characters.`);
        }

        return isValid;
    }

    #validateDate(date) {
        if (!date) return true;

        const now = new Date();
        const isValid = date && !isNaN(new Date(date).getTime()) && new Date(date) >= now;

        if (!isValid) {
            alert("Invalid date. Please enter a valid future date.");
        }

        return isValid;
    }

    saveTasks() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.tasks));
    }

    clearNewTaskInput() {
        document.getElementById("new-task-input").value = "";
        document.getElementById("new-task-date").value = "";
    }

    delete(uuid) {
        const taskId = this.#getTaskIndex(uuid);

        if (taskId === -1) {
            alert("Task not found.");
            return;
        }

        this.tasks.splice(taskId, 1);
        this.saveTasks();
        this.draw();
    }

    editText(uuid, newText) {
        const taskId = this.#getTaskIndex(uuid);
        if (taskId === -1) {
            alert("Task not found.");
            return;
        }

        if (!this.#validateText(newText)) return;

        this.tasks[taskId].text = newText;
        this.saveTasks();
        this.draw();
    }

    editDate(uuid, newDate) {
        const taskId = this.#getTaskIndex(uuid);
        if (taskId === -1) {
            alert("Task not found.");
            return;
        }

        if (!this.#validateDate(newDate)) return;

        this.tasks[taskId].date = newDate;
        this.saveTasks();
        this.draw();
    }

    #getTaskIndex(uuid) {
        return this.tasks.findIndex(task => task.id === uuid);
    }

    handleEditTask(taskElement) {
        this.#makeTaskElementEditable(taskElement);
    }

    #makeTaskElementEditable(taskElement) {
        const textElement = taskElement.querySelector(".task-text");
        const dateElement = taskElement.querySelector(".task-date");

        const textValue = textElement.textContent;
        const dateValue = dateElement.textContent;

        // textElement.remove();
        // dateElement.remove();

        const textInput = document.createElement('input');
        textInput.type = 'text';
        textInput.className = 'edit-task-text';
        textInput.value = textValue;

        const dateInput = document.createElement('input');
        dateInput.type = 'date';
        dateInput.className = 'edit-task-date';
        dateInput.value = dateValue;

        textElement.replaceWith(textInput);
        dateElement.replaceWith(dateInput);

        taskElement.classList.add('editable');

        textInput.focus();
        textInput.select();

        // todo... uładnić to
        taskElement.addEventListener('focusout', (event)=> {
            const newText = taskElement.querySelector('.edit-task-text').value;
            const newDate = taskElement.querySelector('.edit-task-date').value;
            taskManager.editText(taskElement.id, newText);
            taskManager.editDate(taskElement.id, newDate);
        });
    }

    search(query) {
        const taskList = document.getElementById("task-list");
        taskList.innerHTML = "";

        const filteredTasks = this.tasks.filter(task => task.text.includes(query));
        filteredTasks.forEach(task => {
            this.drawSingleTask(task, true);
        });
    }

    addEventListeners() {
        this.#addNewTaskListener();
        this.#addDeleteTaskListener();
        this.#addEditTaskListener();
        this.#addSearchListener();
    }

    #addNewTaskListener() {
        document.getElementById("create-task-button").addEventListener("click", () => {
            const text = document.getElementById("new-task-input").value;
            const date = document.getElementById("new-task-date").value;
            taskManager.add(text, date);
        });
    }

    #addDeleteTaskListener() {
        document.getElementById("task-list").addEventListener("click", (event) => {
            if (event.target.classList.contains("delete-button")) {
                const taskId = event.target.closest(".task").id;
                taskManager.delete(taskId);
            }
        });
    }

    #addEditTaskListener() {
        document.getElementById("task-list").addEventListener("click", (event) => {
            if (event.target.classList.contains("task-text") || event.target.classList.contains("task-date")) {
                const taskElement = event.target.closest(".task");
                this.handleEditTask(taskElement);
            }
        });
    }

    #addSearchListener() {
        document.getElementById("search-bar").addEventListener("input", (event) => {
            const query = event.target.value;

            if (query.length >= this.MIN_QUERY_LENGTH) {
                this.search(query);
            } else {
                this.draw();
            }
        });
    }
}

const taskManager = new TaskManager();

document.addEventListener("DOMContentLoaded", () => {
    taskManager.draw();
    taskManager.addEventListeners();
});
