// Contact routes
const express = require('express');
const router = express.Router();

// Get contact page
router.get('/', (req, res) => {
    res.json({ message: 'Contact page' });
});

// Submit contact form
router.post('/submit', (req, res) => {
    // Contact form submission logic here
    res.json({ message: 'Contact form submitted' });
});

module.exports = router;
