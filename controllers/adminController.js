const db = require('../config/db');
const path = require('path');

// ==================== COURSE MANAGEMENT ====================

// Add new course
exports.addCourse = async (req, res) => {
    try {
        const { title, description, category, price, is_free } = req.body;

        // Get thumbnail URL if uploaded
        const thumbnail_url = req.file
            ? `/uploads/thumbnails/${req.file.filename}`
            : null;

        const isFreeBool = is_free === 'true' || is_free === true;

        const [result] = await db.query(
            'INSERT INTO courses (title, description, category, price, is_free, thumbnail_url) VALUES (?, ?, ?, ?, ?, ?)',
            [title, description, category, price || 0, isFreeBool, thumbnail_url]
        );

        res.status(201).json({
            message: 'Course created successfully',
            course_id: result.insertId
        });

    } catch (error) {
        console.error('Add course error:', error);
        res.status(500).json({ error: 'Failed to add course: ' + error.message });
    }
};

// Update course
exports.updateCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, category, price, is_free } = req.body;

        // Build update query dynamically
        let query = 'UPDATE courses SET ';
        const params = [];
        const updates = [];

        if (title) {
            updates.push('title = ?');
            params.push(title);
        }
        if (description !== undefined) {
            updates.push('description = ?');
            params.push(description);
        }
        if (category) {
            updates.push('category = ?');
            params.push(category);
        }
        if (price !== undefined) {
            updates.push('price = ?');
            params.push(price);
        }
        if (is_free !== undefined) {
            updates.push('is_free = ?');
            params.push(is_free === 'true' || is_free === true);
        }
        if (req.file) {
            updates.push('thumbnail_url = ?');
            params.push(`/uploads/thumbnails/${req.file.filename}`);
        }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        query += updates.join(', ') + ' WHERE id = ?';
        params.push(id);

        const [result] = await db.query(query, params);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }

        res.json({ message: 'Course updated successfully' });

    } catch (error) {
        console.error('Update course error:', error);
        res.status(500).json({ error: 'Failed to update course: ' + error.message });
    }
};

// Delete course
exports.deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query('DELETE FROM courses WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Course not found' });
        }

        res.json({ message: 'Course deleted successfully' });

    } catch (error) {
        console.error('Delete course error:', error);
        res.status(500).json({ error: 'Failed to delete course' });
    }
};

// Get all courses (admin view with stats)
exports.getAllCoursesAdmin = async (req, res) => {
    try {
        const [courses] = await db.query(`
      SELECT 
        c.*,
        COUNT(DISTINCT b.id) as batch_count,
        COUNT(DISTINCT e.id) as enrollment_count
      FROM courses c
      LEFT JOIN batches b ON c.id = b.course_id
      LEFT JOIN enrollments e ON b.id = e.batch_id
      GROUP BY c.id
      ORDER BY c.created_at DESC
    `);

        res.json({ courses });

    } catch (error) {
        console.error('Get courses admin error:', error);
        res.status(500).json({ error: 'Failed to fetch courses' });
    }
};

// Course Modules Management
exports.getCourseModulesAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const [modules] = await db.query(
            'SELECT * FROM coursemodules WHERE course_id = ? ORDER BY order_index ASC',
            [id]
        );
        res.json({ modules });
    } catch (error) {
        console.error('Get course modules error:', error);
        res.status(500).json({ error: 'Failed to fetch modules' });
    }
};

exports.addCourseModule = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, order_index } = req.body;

        const [result] = await db.query(
            'INSERT INTO coursemodules (course_id, title, order_index) VALUES (?, ?, ?)',
            [id, title, order_index || 0]
        );

        res.status(201).json({
            message: 'Module added successfully',
            module_id: result.insertId
        });
    } catch (error) {
        console.error('Add course module error:', error);
        res.status(500).json({ error: 'Failed to add module' });
    }
};

exports.updateCourseModule = async (req, res) => {
    try {
        const { moduleId } = req.params;
        const { title, order_index } = req.body;

        const [result] = await db.query(
            'UPDATE coursemodules SET title = ?, order_index = ? WHERE id = ?',
            [title, order_index, moduleId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Module not found' });
        }

        res.json({ message: 'Module updated successfully' });
    } catch (error) {
        console.error('Update course module error:', error);
        res.status(500).json({ error: 'Failed to update module' });
    }
};

exports.deleteCourseModule = async (req, res) => {
    try {
        const { moduleId } = req.params;

        // Delete dependencies first (student progress)
        await db.query('DELETE FROM studentprogress WHERE module_id = ?', [moduleId]);

        const [result] = await db.query('DELETE FROM coursemodules WHERE id = ?', [moduleId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Module not found' });
        }

        res.json({ message: 'Module deleted successfully' });
    } catch (error) {
        console.error('Delete course module error:', error);
        res.status(500).json({ error: 'Failed to delete module' });
    }
};

// ==================== BATCH MANAGEMENT ====================

// Add new batch
exports.addBatch = async (req, res) => {
    try {
        const { course_id, batch_name, year, teacher, language, video_url } = req.body;

        // Get PDF URL if uploaded
        const pdf_url = req.file
            ? `/uploads/pdfs/${req.file.filename}`
            : null;

        const [result] = await db.query(
            'INSERT INTO batches (course_id, batch_name, year, teacher, language, pdf_url, video_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [course_id, batch_name, year, teacher, language, pdf_url, video_url]
        );

        res.status(201).json({
            message: 'Batch created successfully',
            batch_id: result.insertId
        });

    } catch (error) {
        console.error('Add batch error:', error);
        res.status(500).json({ error: 'Failed to add batch' });
    }
};

// Update batch
exports.updateBatch = async (req, res) => {
    try {
        const { id } = req.params;
        const { course_id, batch_name, year, teacher, language, video_url } = req.body;

        let query = 'UPDATE batches SET ';
        const params = [];
        const updates = [];

        if (course_id) { updates.push('course_id = ?'); params.push(course_id); }
        if (batch_name) { updates.push('batch_name = ?'); params.push(batch_name); }
        if (year) { updates.push('year = ?'); params.push(year); }
        if (teacher !== undefined) { updates.push('teacher = ?'); params.push(teacher); }
        if (language) { updates.push('language = ?'); params.push(language); }
        if (video_url !== undefined) { updates.push('video_url = ?'); params.push(video_url); }

        if (req.file) {
            updates.push('pdf_url = ?');
            params.push(`/uploads/pdfs/${req.file.filename}`);
        }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        query += updates.join(', ') + ' WHERE id = ?';
        params.push(id);

        const [result] = await db.query(query, params);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Batch not found' });
        }

        res.json({ message: 'Batch updated successfully' });

    } catch (error) {
        console.error('Update batch error:', error);
        res.status(500).json({ error: 'Failed to update batch' });
    }
};

// Delete batch
exports.deleteBatch = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query('DELETE FROM batches WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Batch not found' });
        }

        res.json({ message: 'Batch deleted successfully' });

    } catch (error) {
        console.error('Delete batch error:', error);
        res.status(500).json({ error: 'Failed to delete batch' });
    }
};

// Get all batches for admin
exports.getAllBatches = async (req, res) => {
    try {
        const [batches] = await db.query(`
      SELECT 
        b.*,
        c.title as course_title,
        COUNT(e.id) as enrollment_count
      FROM batches b
      JOIN courses c ON b.course_id = c.id
      LEFT JOIN enrollments e ON b.id = e.batch_id
      GROUP BY b.id
      ORDER BY b.created_at DESC
    `);

        res.json({ batches });

    } catch (error) {
        console.error('Get batches error:', error);
        res.status(500).json({ error: 'Failed to fetch batches' });
    }
};

// ==================== REVIEW MODERATION ====================

// Get pending reviews
exports.getPendingReviews = async (req, res) => {
    try {
        const [reviews] = await db.query(`
      SELECT 
        r.*,
        s.name as student_name,
        s.email as student_email,
        c.title as course_title
      FROM reviews r
      JOIN students s ON r.student_id = s.id
      JOIN courses c ON r.course_id = c.id
      WHERE r.status = 'pending'
      ORDER BY r.created_at DESC
    `);

        res.json({ reviews });

    } catch (error) {
        console.error('Get pending reviews error:', error);
        res.status(500).json({ error: 'Failed to fetch pending reviews' });
    }
};

// Get all reviews (any status)
exports.getAllReviews = async (req, res) => {
    try {
        const [reviews] = await db.query(`
      SELECT 
        r.*,
        s.name as student_name,
        s.email as student_email,
        c.title as course_title
      FROM reviews r
      JOIN students s ON r.student_id = s.id
      JOIN courses c ON r.course_id = c.id
      ORDER BY r.created_at DESC
    `);

        res.json({ reviews });

    } catch (error) {
        console.error('Get all reviews error:', error);
        res.status(500).json({ error: 'Failed to fetch reviews' });
    }
};

// Approve review
exports.approveReview = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'UPDATE reviews SET status = ? WHERE id = ?',
            ['approved', id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Review not found' });
        }

        res.json({ message: 'Review approved successfully' });

    } catch (error) {
        console.error('Approve review error:', error);
        res.status(500).json({ error: 'Failed to approve review' });
    }
};

// Reject review
exports.rejectReview = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'UPDATE reviews SET status = ? WHERE id = ?',
            ['rejected', id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Review not found' });
        }

        res.json({ message: 'Review rejected' });

    } catch (error) {
        console.error('Reject review error:', error);
        res.status(500).json({ error: 'Failed to reject review' });
    }
};

// Reply to review
exports.replyToReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { admin_reply } = req.body;

        const [result] = await db.query(
            'UPDATE reviews SET admin_reply = ? WHERE id = ?',
            [admin_reply, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Review not found' });
        }

        res.json({ message: 'Reply added successfully' });

    } catch (error) {
        console.error('Reply to review error:', error);
        res.status(500).json({ error: 'Failed to add reply' });
    }
};

// ==================== SALES & ANALYTICS ====================

// Get sales statistics
exports.getSalesStats = async (req, res) => {
    try {
        // Total revenue
        const [revenueResult] = await db.query(
            "SELECT SUM(amount) as total_revenue FROM orders WHERE payment_status = 'completed'"
        );

        // Total orders
        const [ordersResult] = await db.query(
            "SELECT COUNT(*) as total_orders FROM orders WHERE payment_status = 'completed'"
        );

        // Total enrollments
        const [enrollmentsResult] = await db.query(
            'SELECT COUNT(*) as total_enrollments FROM enrollments'
        );

        // Total students
        const [studentsResult] = await db.query(
            'SELECT COUNT(*) as total_students FROM students WHERE is_admin = FALSE'
        );

        // Recent orders
        const [recentOrders] = await db.query(`
      SELECT 
        o.*,
        s.name as student_name,
        s.email as student_email,
        b.batch_name,
        c.title as course_title
      FROM orders o
      JOIN students s ON o.student_id = s.id
      JOIN batches b ON o.batch_id = b.id
      JOIN courses c ON b.course_id = c.id
      ORDER BY o.created_at DESC
      LIMIT 20
    `);

        // Revenue by month (last 6 months)
        const [monthlyRevenue] = await db.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        SUM(amount) as revenue,
        COUNT(*) as order_count
      FROM orders
      WHERE payment_status = 'completed'
        AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month DESC
    `);

        res.json({
            stats: {
                total_revenue: revenueResult[0].total_revenue || 0,
                total_orders: ordersResult[0].total_orders || 0,
                total_enrollments: enrollmentsResult[0].total_enrollments || 0,
                total_students: studentsResult[0].total_students || 0
            },
            recent_orders: recentOrders,
            monthly_revenue: monthlyRevenue
        });

    } catch (error) {
        console.error('Get sales stats error:', error);
        res.status(500).json({ error: 'Failed to fetch sales statistics' });
    }
};

// Dashboard overview
exports.getDashboardOverview = async (req, res) => {
    try {
        const [courseCount] = await db.query('SELECT COUNT(*) as count FROM courses');
        const [batchCount] = await db.query('SELECT COUNT(*) as count FROM batches');
        const [studentCount] = await db.query('SELECT COUNT(*) as count FROM students WHERE is_admin = FALSE');
        const [enrollmentCount] = await db.query('SELECT COUNT(*) as count FROM enrollments');
        const [pendingReviewCount] = await db.query("SELECT COUNT(*) as count FROM reviews WHERE status = 'pending'");
        const [totalRevenue] = await db.query("SELECT SUM(amount) as total FROM orders WHERE payment_status = 'completed'");

        res.json({
            overview: {
                total_courses: courseCount[0].count,
                total_batches: batchCount[0].count,
                total_students: studentCount[0].count,
                total_enrollments: enrollmentCount[0].count,
                pending_reviews: pendingReviewCount[0].count,
                total_revenue: totalRevenue[0].total || 0
            }
        });

    } catch (error) {
        console.error('Get dashboard overview error:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard overview' });
    }
};

// ==================== DASHBOARD DETAILED VIEWS ====================

// Get all non-admin students
exports.getAllStudents = async (req, res) => {
    try {
        const [students] = await db.query(
            'SELECT id, name, email, phone, created_at FROM students WHERE is_admin = FALSE ORDER BY created_at DESC'
        );
        res.json({ students });
    } catch (error) {
        console.error('Get all students error:', error);
        res.status(500).json({ error: 'Failed to fetch students' });
    }
};

// Delete student
exports.deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.query('DELETE FROM students WHERE id = ? AND is_admin = FALSE', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }

        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        console.error('Delete student error:', error);
        res.status(500).json({ error: 'Failed to delete student' });
    }
};

// Delete enrollment
exports.deleteEnrollment = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.query('DELETE FROM enrollments WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Enrollment not found' });
        }

        res.json({ message: 'Enrollment deleted successfully' });
    } catch (error) {
        console.error('Delete enrollment error:', error);
        res.status(500).json({ error: 'Failed to delete enrollment' });
    }
};

// Get all enrollments
exports.getAllEnrollments = async (req, res) => {
    try {
        const [enrollments] = await db.query(`
            SELECT 
                e.id, 
                e.enrolled_at,
                s.name as student_name,
                s.email as student_email,
                b.batch_name,
                c.title as course_title
            FROM enrollments e
            JOIN students s ON e.student_id = s.id
            JOIN batches b ON e.batch_id = b.id
            JOIN courses c ON b.course_id = c.id
            ORDER BY e.enrolled_at DESC
        `);
        res.json({ enrollments });
    } catch (error) {
        console.error('Get all enrollments error:', error);
        res.status(500).json({ error: 'Failed to fetch enrollments' });
    }
};

// Get all orders
exports.getAllOrders = async (req, res) => {
    try {
        const [orders] = await db.query(`
            SELECT 
                o.*,
                s.name as student_name,
                s.email as student_email,
                b.batch_name,
                c.title as course_title
            FROM orders o
            JOIN students s ON o.student_id = s.id
            JOIN batches b ON o.batch_id = b.id
            JOIN courses c ON b.course_id = c.id
            ORDER BY o.created_at DESC
        `);
        res.json({ orders });
    } catch (error) {
        console.error('Get all orders error:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
};

// Get detailed revenue by course
exports.getRevenueDetails = async (req, res) => {
    try {
        const [revenueDetails] = await db.query(`
            SELECT 
                c.title as course_title,
                COUNT(o.id) as total_sold,
                SUM(o.amount) as total_revenue
            FROM orders o
            JOIN batches b ON o.batch_id = b.id
            JOIN courses c ON b.course_id = c.id
            WHERE o.payment_status = 'completed'
            GROUP BY c.id, c.title
            ORDER BY total_revenue DESC
        `);
        res.json({ revenueDetails });
    } catch (error) {
        console.error('Get revenue details error:', error);
        res.status(500).json({ error: 'Failed to fetch revenue details' });
    }
};
