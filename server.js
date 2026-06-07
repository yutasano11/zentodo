const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'todos.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function loadData() {
  if (fs.existsSync(DATA_FILE)) {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  }
  return { todos: [], nextId: 1 };
}

function saveData() {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ todos, nextId }, null, 2));
}

let { todos, nextId } = loadData();

app.get('/api/todos', (req, res) => {
  res.json(todos);
});

app.get('/api/tomorrow-todos', (req, res) => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  const targets = todos.filter(t => !t.done && t.dueDate === tomorrowStr);
  res.json(targets);
});

app.post('/api/todos', (req, res) => {
  const { text, dueDate } = req.body;
  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'テキストが必要です' });
  }
  const todo = { id: nextId++, text: text.trim(), done: false, dueDate: dueDate || null };
  todos.push(todo);
  saveData();
  res.status(201).json(todo);
});

app.put('/api/todos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const todo = todos.find(t => t.id === id);
  if (!todo) return res.status(404).json({ error: '見つかりません' });
  todo.done = !todo.done;
  saveData();
  res.json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = todos.findIndex(t => t.id === id);
  if (index === -1) return res.status(404).json({ error: '見つかりません' });
  todos.splice(index, 1);
  saveData();
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`サーバー起動中: http://localhost:${PORT}`);
});
