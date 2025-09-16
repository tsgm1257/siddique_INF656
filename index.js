const fs = require("fs");
const path = require("path");

const readline = require("readline");

const taskFile = path.join(__dirname, "tasks.json");

// Get all tasks Function
function getAllTasks(callback) {
  fs.readFile(taskFile, "utf8", (err, data) => {
    if (err) {
      console.error("Error reading tasks file:", err.message);
      return callback([]);
    }
    try {
      const tasks = JSON.parse(data);
      callback(tasks);
    } catch (parseErr) {
      console.error("Error parsing JSON:", parseErr.message);
      callback([]);
    }
  });
}

// List Tasks Function
function listTasks() {
  getAllTasks((tasks) => {
    if (tasks.length === 0) {
      console.log("No tasks found.");
    } else {
      tasks.forEach((task, index) => {
        const status = task.completed ? "Completed" : "Not Completed";
        console.log(`${index + 1}. ${task.title} — ${status}`);
        console.log(`   Description: ${task.description}`);
      });

      console.log(""); // blank line at the end
    }
  });
}

// Add Task Function
function addTask(title, description) {
  getAllTasks((tasks) => {
    const newTask = {
      title: title,
      description: description,
      completed: false,
    };

    tasks.push(newTask);

    fs.writeFile(taskFile, JSON.stringify(tasks, null, 2), "utf-8", (err) => {
      if (err) {
        console.error("Error saving task:", err.message);
      } else {
        console.log(`Task "${title}" added successfully!\n`);
      }
    });
  });
}

// Mark Task as Completed Function
function completeTask(title) {
  if (!title || title.trim().length === 0) {
    console.log("Please provide a task title to complete.");
    return;
  }

  getAllTasks((tasks) => {
    const search = title.trim().toLowerCase();

    // find by title (case-insensitive)
    const index = tasks.findIndex(
      (t) => typeof t.title === "string" && t.title.trim().toLowerCase() === search
    );

    if (index === -1) {
      console.log(`Task titled "${title}" not found.`);
      return;
    }

    // mark as completed
    tasks[index].completed = true;

    fs.writeFile(taskFile, JSON.stringify(tasks, null, 2), "utf-8", (err) => {
      if (err) {
        console.error("Error saving changes:", err.message);
        return;
      }
      console.log(`Task "${tasks[index].title}" marked as completed!\n`);
    });
  });
}

// Menu
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function showMenu() {
  console.log("==== TASK MANAGER ====");
  console.log("1) List all tasks");
  console.log("2) Add a new task");
  console.log("3) Mark a task as completed");
  console.log("4) Exit");
  rl.question("Choose an option (1-4): ", handleMenuChoice);
}

function handleMenuChoice(choice) {
  const trimmed = (choice || "").trim();
  if (trimmed === "1") {
    listTasks();
    // A tiny delay so output prints cleanly before showing menu again
    return setTimeout(showMenu, 100);
  }
  if (trimmed === "2") {
    return askAddTask();
  }
  if (trimmed === "3") {
    return askCompleteTask();
  }
  if (trimmed === "4") {
    console.log("Goodbye!");
    rl.close();
    return;
  }
  console.log("Please enter 1, 2, 3, or 4.\n");
  showMenu();
}

function askAddTask() {
  rl.question("Enter task title: ", (title) => {
    rl.question("Enter task description (optional): ", (description) => {
      addTask(title, description);
      setTimeout(showMenu, 100);
    });
  });
}

function askCompleteTask() {
  rl.question("Enter the title of the task to complete: ", (title) => {
    completeTask(title);
    setTimeout(showMenu, 100);
  });
}

// Start the app by showing the menu
showMenu();