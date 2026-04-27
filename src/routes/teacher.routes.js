const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacher.controller');
const reviewController = require('../controllers/review.controller');

router.get('/', teacherController.getTeachers);
router.get('/:id', teacherController.getTeacherById);
router.get('/:teacherId/reviews', reviewController.getTeacherReviews);

module.exports = router;
