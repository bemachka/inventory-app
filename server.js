const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'inventory.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Read database file
const readData = () => {
    try {
        const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(jsonData);
    } catch (error) {
        return [];
    }
};

// Write data back to database file
const writeData = (data) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
};

// VALIDATION
const validateProduct = (product) => {
    const { name, sku, price, quantity } = product;
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
        return 'Product name must be at least 2 characters long.';
    }
    if (!sku || typeof sku !== 'string' || sku.trim().length < 3) {
        return 'SKU must be at least 3 characters long.';
    }
    if (price === undefined || isNaN(price) || Number(price) <= 0) {
        return 'Price must be a number greater than 0.';
    }
    if (quantity === undefined || isNaN(quantity) || !Number.isInteger(Number(quantity)) || Number(quantity) < 0) {
        return 'Quantity must be a non-negative whole number.';
    }
    return null; // Data is valid
};


// Fetch all products
app.get('/api/products', (req, res) => {
    res.json(readData());
});

// Fetch a single product by ID
app.get('/api/products/:id', (req, res) => {
    const product = readData().find(p => p.id === req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json(product);
});

// Create a new product (with validation)
app.post('/api/products', (req, res) => {
    const products = readData();
    const { name, sku, price, quantity, description } = req.body;
    const newProduct = { id: uuidv4(), name, sku, price: parseFloat(price), quantity: parseInt(quantity), description: description || '' };

    const error = validateProduct(newProduct);
    if (error) return res.status(400).json({ message: error });

    products.push(newProduct);
    writeData(products);
    res.status(201).json(newProduct);
});

// Update an existing product by ID
app.put('/api/products/:id', (req, res) => {
    const products = readData();
    const index = products.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Product not found.' });

    const { name, sku, price, quantity, description } = req.body;
    const updatedProduct = { id: req.params.id, name, sku, price: parseFloat(price), quantity: parseInt(quantity), description: description || '' };

    const error = validateProduct(updatedProduct);
    if (error) return res.status(400).json({ message: error });

    products[index] = updatedProduct;
    writeData(products);
    res.json(updatedProduct);
});

// Remove a product from inventory
app.delete('/api/products/:id', (req, res) => {
    let products = readData();
    if (!products.some(p => p.id === req.params.id)) return res.status(404).json({ message: 'Product not found.' });
    products = products.filter(p => p.id !== req.params.id);
    writeData(products);
    res.json({ message: 'Product successfully deleted.' });
});

// Start application
app.listen(PORT, () => console.log(`Server is running at http://localhost:${PORT}`));