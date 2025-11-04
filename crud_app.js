import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import { ageChecker } from './middlewares/ageChecker.js';
import { validator } from './middlewares/validator.js';

dotenv.config();

const PORT = process.env.PORT || 3000;
const DATA_FILE = './data/products.json';

const app = express();
app.use(express.json());


app.get('/', (req, res) => {
  res.send('This is a basic CRUD application using Express.js, use /products endpoint to see the products.');
});

app.get('/products', (req, res) => {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    const items = JSON.parse(data);
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Data read error' });
  }
});


app.post('/products', ageChecker, validator, (req, res) => {
  try {
    const { name } = req.body;
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    const items = JSON.parse(data);

    const newItem = { id: Date.now(), name };
    items.push(newItem);

    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
    res.json(newItem);
  } catch (error) {
    res.status(500).json({ message: 'Data save errror' });
  }
});


app.put('/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const data = fs.readFileSync(DATA_FILE, 'utf8');
    let items = JSON.parse(data);

    const index = items.findIndex(i => i.id == id);
    if (index === -1) {
      return res.status(404).json({ message: 'Item not found' });
    }

    items[index].name = name || items[index].name;

    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
    res.json(items[index]);
  } catch (error) {
    res.status(500).json({ message: 'Data update error' });
  }
});


app.delete('/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    let items = JSON.parse(data);

    items = items.filter(i => i.id != id);
    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));

    res.json({ message: 'Item deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting item' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
