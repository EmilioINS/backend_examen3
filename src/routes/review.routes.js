const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { authenticateToken, authorizeRole } = require('../middlewares/auth.middleware');

// POST /api/v1/reviews -> Crear reseña (requiere autenticación)
router.post('/', authenticateToken, reviewController.createReview);

// PUT /api/v1/reviews/:id/status -> Actualizar estado (solo admins)
router.put('/:id/status', authenticateToken, authorizeRole(['admin']), reviewController.updateReviewStatus);

module.exports = router;
