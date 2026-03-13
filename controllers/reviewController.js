const db = require('../config/db');

// Submit a review
exports.submitReview = async (req, res) => {
    try {
        const { course_id, rating, review_text } = req.body;
        const student_id = req.user.id;

        // Validate rating
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating must be between 1 and 5' });
        }

        // Check if course exists
        const [courses] = await db.query(
            'SELECT id FROM courses WHERE id = ?',
            [course_id]
        );

        if (courses.length === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }

        // Check if student already reviewed this course
        const [existing] = await db.query(
            'SELECT id FROM reviews WHERE student_id = ? AND course_id = ?',
            [student_id, course_id]
        );

        if (existing.length > 0) {
            return res.status(400).json({ error: 'You have already reviewed this course' });
        }

        // Insert review (status: pending by default)
        await db.query(
            'INSERT INTO reviews (student_id, course_id, rating, review_text) VALUES (?, ?, ?, ?)',
            [student_id, course_id, rating, review_text]
        );

        res.status(201).json({
            message: 'Review submitted successfully. It will be visible after admin approval.'
        });

    } catch (error) {
        console.error('Submit review error:', error);
        res.status(500).json({ error: 'Failed to submit review' });
    }
};

// Get approved reviews for a course
exports.getApprovedReviews = async (req, res) => {
    try {
        const { course_id } = req.params;

        const [reviews] = await db.query(`
      SELECT 
        r.*,
        s.name as student_name
      FROM reviews r
      JOIN students s ON r.student_id = s.id
      WHERE r.course_id = ? AND r.status = 'approved'
      ORDER BY r.created_at DESC
    `, [course_id]);

        res.json({ reviews });

    } catch (error) {
        console.error('Get reviews error:', error);
        res.status(500).json({ error: 'Failed to fetch reviews' });
    }
};

