const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 3000;

// Middleware
app.use(cors()); // Allow frontend to communicate with backend
app.use(bodyParser.json()); // Parse JSON bodies

// Database Connection Configuration
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',      // Replace with your MySQL username
    password: '',      // Replace with your MySQL password
    database: 'Kigali_innovation_DB'
});

// Connect to Database
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err.stack);
        return;
    }
    console.log('Connected to Kigali_innovation_DB database.');
});

// --- API ROUTES ---

// 1. SELECT: Get all clients
app.get('/api/clients', (req, res) => {
    const sql = 'SELECT * FROM clients';
    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Error retrieving clients', error: err });
        }
        res.status(200).json(results);
    });
});

// 2. INSERT: Add a new client
app.post('/api/clients', (req, res) => {
    const { Names, Sex, Address, Phone, Email } = req.body;
    
    if (!Names || !Sex || !Email) {
        return res.status(400).json({ message: 'Please provide Names, Sex, and Email' });
    }

    const sql = 'INSERT INTO clients (Names, Sex, Address, Phone, Email) VALUES (?, ?, ?, ?, ?)';
    db.query(sql, [Names, Sex, Address, Phone, Email], (err, result) => {
        if (err) {
            return res.status(500).json({ message: 'Error creating client', error: err });
        }
        res.status(201).json({ message: 'Client created successfully', id: result.insertId });
    });
});

// 3. UPDATE: Update an existing client
app.put('/api/clients/:id', (req, res) => {
    const { Names, Sex, Address, Phone, Email } = req.body;
    const id = req.params.id;

    const sql = 'UPDATE clients SET Names = ?, Sex = ?, Address = ?, Phone = ?, Email = ? WHERE ID = ?';
    db.query(sql, [Names, Sex, Address, Phone, Email, id], (err, result) => {
        if (err) {
            return res.status(500).json({ message: 'Error updating client', error: err });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Client not found' });
        }
        res.status(200).json({ message: 'Client updated successfully' });
    });
});

// 4. DELETE: Remove a client
app.delete('/api/clients/:id', (req, res) => {
    const id = req.params.id;
    const sql = 'DELETE FROM clients WHERE ID = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({ message: 'Error deleting client', error: err });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Client not found' });
        }
        res.status(200).json({ message: 'Client deleted successfully' });
    });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});