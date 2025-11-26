const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Caminho do arquivo JSON (banco de dados)
const dbPath = path.join(__dirname, 'db.json');

// Função para ler o banco de dados
function readDatabase() {
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // Se o arquivo não existir, cria um padrão
    const defaultData = {
      users: [],
      products: [],
      posts: []
    };
    writeDatabase(defaultData);
    return defaultData;
  }
}

// Função para escrever no banco de dados
function writeDatabase(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// Rotas para Users
app.get('/api/users', (req, res) => {
  const db = readDatabase();
  res.json(db.users);
});

app.get('/api/users/:id', (req, res) => {
  const db = readDatabase();
  const user = db.users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

app.post('/api/users', (req, res) => {
  const db = readDatabase();
  const newUser = {
    id: uuidv4(),
    ...req.body,
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  writeDatabase(db);
  res.status(201).json(newUser);
});

app.put('/api/users/:id', (req, res) => {
  const db = readDatabase();
  const index = db.users.findIndex(u => u.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'User not found' });
  
  db.users[index] = { ...db.users[index], ...req.body, updatedAt: new Date().toISOString() };
  writeDatabase(db);
  res.json(db.users[index]);
});

app.delete('/api/users/:id', (req, res) => {
  const db = readDatabase();
  const index = db.users.findIndex(u => u.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'User not found' });
  
  db.users.splice(index, 1);
  writeDatabase(db);
  res.json({ message: 'User deleted successfully' });
});

// Rotas para Products
app.get('/api/products', (req, res) => {
  const db = readDatabase();
  res.json(db.products);
});

app.post('/api/products', (req, res) => {
  const db = readDatabase();
  const newProduct = {
    id: uuidv4(),
    ...req.body,
    createdAt: new Date().toISOString()
  };
  db.products.push(newProduct);
  writeDatabase(db);
  res.status(201).json(newProduct);
});

// Rota para Posts
app.get('/api/posts', (req, res) => {
  const db = readDatabase();
  res.json(db.posts);
});

app.post('/api/posts', (req, res) => {
  const db = readDatabase();
  const newPost = {
    id: uuidv4(),
    ...req.body,
    createdAt: new Date().toISOString()
  };
  db.posts.push(newPost);
  writeDatabase(db);
  res.status(201).json(newPost);
});

// Rota inicial
app.get('/', (req, res) => {
  res.json({ 
    message: 'Backend JSON funcionando!',
    endpoints: {
      users: '/api/users',
      products: '/api/products',
      posts: '/api/posts'
    }
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📊 Banco de dados: ${dbPath}`);
});