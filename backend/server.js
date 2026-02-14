const express = require('express');

const app = express();
const PORT = 5000;

// Health check
app.get('/health', (req, res) => {
    res.status(200).send('OK');
});

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});