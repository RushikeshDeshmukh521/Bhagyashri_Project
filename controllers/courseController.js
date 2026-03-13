const db = require('../config/db');

// Get all courses with optional filters
exports.getAllCourses = async (req, res) => {
    try {
        const { category, is_free } = req.query;

        let query = 'SELECT * FROM courses WHERE 1=1';
        const params = [];

        if (category) {
            query += ' AND category = ?';
            params.push(category);
        }

        if (is_free !== undefined) {
            query += ' AND is_free = ?';
            params.push(is_free === 'true' ? 1 : 0);
        }

        query += ' ORDER BY created_at DESC';

        const [courses] = await db.query(query, params);
        res.json({ courses });

    } catch (error) {
        console.error('Get courses error:', error);
        res.status(500).json({ error: 'Failed to fetch courses' });
    }
};

// Get single course by ID with batches
exports.getCourseById = async (req, res) => {
    try {
        const { id } = req.params;

        // Get course details
        const [courses] = await db.query(
            'SELECT * FROM courses WHERE id = ?',
            [id]
        );

        if (courses.length === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }

        // Get batches for this course
        const [batches] = await db.query(
            'SELECT * FROM batches WHERE course_id = ?',
            [id]
        );

        // Get approved reviews with student names
        const [reviews] = await db.query(`
      SELECT r.*, s.name as student_name 
      FROM reviews r
      JOIN students s ON r.student_id = s.id
      WHERE r.course_id = ? AND r.status = 'approved'
      ORDER BY r.created_at DESC
    `, [id]);

        // Calculate average rating
        const avgRating = reviews.length > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : 0;

        res.json({
            course: courses[0],
            batches,
            reviews,
            avgRating: avgRating.toFixed(1),
            totalReviews: reviews.length
        });

    } catch (error) {
        console.error('Get course error:', error);
        res.status(500).json({ error: 'Failed to fetch course details' });
    }
};

// Search courses
exports.searchCourses = async (req, res) => {
    try {
        const { q } = req.query;

        if (!q) {
            return res.status(400).json({ error: 'Search query is required' });
        }

        const searchTerm = `%${q}%`;
        const [courses] = await db.query(
            'SELECT * FROM courses WHERE title LIKE ? OR description LIKE ? OR category LIKE ?',
            [searchTerm, searchTerm, searchTerm]
        );

        res.json({ courses });

    } catch (error) {
        console.error('Search courses error:', error);
        res.status(500).json({ error: 'Search failed' });
    }
};

// Get course categories
exports.getCategories = async (req, res) => {
    try {
        const [categories] = await db.query(
            'SELECT DISTINCT category FROM courses ORDER BY category'
        );

        res.json({ categories: categories.map(c => c.category) });

    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
};

