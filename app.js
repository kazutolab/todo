(() => {
  const STORAGE_KEY = "todo-app-items";

  let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  let currentFilter = "all";

  const form = document.getElementById("todoForm");
  const input = document.getElementById("todoInput");
  const list = document.getElementById("todoList");
  const footer = document.getElementById("footer");
  const itemCount = document.getElementById("itemCount");
  const clearCompletedBtn = document.getElementById("clearCompleted");
  const filterBtns = document.querySelectorAll(".filter-btn");

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function getFiltered() {
    if (currentFilter === "active") return todos.filter((t) => !t.done);
    if (currentFilter === "completed") return todos.filter((t) => t.done);
    return todos;
  }

  function render() {
    const filtered = getFiltered();
    list.innerHTML = "";

    if (todos.length === 0) {
      footer.classList.add("hidden");
      list.innerHTML = '<li class="empty-message">タスクがありません</li>';
      return;
    }

    footer.classList.remove("hidden");

    if (filtered.length === 0) {
      const msg =
        currentFilter === "active"
          ? "未完了のタスクはありません"
          : "完了済みのタスクはありません";
      list.innerHTML = `<li class="empty-message">${msg}</li>`;
    } else {
      filtered.forEach((todo) => {
        list.appendChild(createTodoElement(todo));
      });
    }

    const activeCount = todos.filter((t) => !t.done).length;
    itemCount.textContent = `残り ${activeCount} 件`;

    const hasCompleted = todos.some((t) => t.done);
    clearCompletedBtn.style.display = hasCompleted ? "" : "none";
  }

  function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.done ? " completed" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = todo.done;
    checkbox.addEventListener("change", () => {
      todo.done = checkbox.checked;
      save();
      render();
    });

    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;
    text.addEventListener("dblclick", () => startEdit(li, todo));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "todo-delete";
    deleteBtn.textContent = "\u00d7";
    deleteBtn.title = "削除";
    deleteBtn.addEventListener("click", () => {
      todos = todos.filter((t) => t.id !== todo.id);
      save();
      render();
    });

    li.appendChild(checkbox);
    li.appendChild(text);
    li.appendChild(deleteBtn);
    return li;
  }

  function startEdit(li, todo) {
    const existingInput = li.querySelector(".todo-edit-input");
    if (existingInput) return;

    const textSpan = li.querySelector(".todo-text");
    textSpan.style.display = "none";

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "todo-edit-input";
    editInput.value = todo.text;

    function finishEdit() {
      const newText = editInput.value.trim();
      if (newText) {
        todo.text = newText;
        save();
      }
      render();
    }

    editInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") finishEdit();
      if (e.key === "Escape") render();
    });
    editInput.addEventListener("blur", finishEdit);

    li.insertBefore(editInput, li.querySelector(".todo-delete"));
    editInput.focus();
  }

  // Add todo
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    todos.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      text,
      done: false,
    });
    save();
    render();
    input.value = "";
    input.focus();
  });

  // Filters
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  // Clear completed
  clearCompletedBtn.addEventListener("click", () => {
    todos = todos.filter((t) => !t.done);
    save();
    render();
  });

  render();
})();
