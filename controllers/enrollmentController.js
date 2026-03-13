const db = require('../config/db');

// Enroll student in a batch
exports.enrollStudent = async (req, res) => {
    try {
        const { batch_id } = req.body;
        const student_id = req.user.id;

        // Check if batch exists
        const [batches] = await db.query(
            'SELECT * FROM batches WHERE id = ?',
            [batch_id]
        );

        if (batches.length === 0) {
            return res.status(404).json({ error: 'Batch not found' });
        }

        // Check if already enrolled
        const [existing] = await db.query(
            'SELECT id FROM enrollments WHERE student_id = ? AND batch_id = ?',
            [student_id, batch_id]
        );

        if (existing.length > 0) {
            return res.status(400).json({ error: 'Already enrolled in this batch' });
        }

        // Create enrollment
        await db.query(
            'INSERT INTO enrollments (student_id, batch_id) VALUES (?, ?)',
            [student_id, batch_id]
        );

        res.status(201).json({
            message: 'Enrollment successful',
            batch_id
        });

    } catch (error) {
        console.error('Enroll error:', error);
        res.status(500).json({ error: 'Enrollment failed' });
    }
};

// Get student's enrolled batches
exports.getMyBatches = async (req, res) => {
    try {
        const student_id = req.user.id;

        const [batches] = await db.query(`
      SELECT 
        b.*,
        c.title as course_title,
        c.description as course_description,
        c.thumbnail_url,
        e.enrolled_at,
        (SELECT COUNT(*) FROM coursemodules cm WHERE cm.course_id = b.course_id) as total_modules,
        (SELECT COUNT(*) FROM studentprogress sp JOIN coursemodules cm ON sp.module_id = cm.id WHERE cm.course_id = b.course_id AND sp.student_id = ?) as completed_modules
      FROM enrollments e
      JOIN batches b ON e.batch_id = b.id
      JOIN courses c ON b.course_id = c.id
      WHERE e.student_id = ?
      ORDER BY e.enrolled_at DESC
    `, [student_id, student_id]);

        res.json({ batches });

    } catch (error) {
        console.error('Get my batches error:', error);
        res.status(500).json({ error: 'Failed to fetch enrollments' });
    }
};

// Check if student is enrolled in a course
exports.checkEnrollment = async (req, res) => {
    try {
        const { course_id } = req.params;
        const student_id = req.user.id;

        const [enrollments] = await db.query(`
      SELECT e.id, e.batch_id
      FROM enrollments e
      JOIN batches b ON e.batch_id = b.id
      WHERE e.student_id = ? AND b.course_id = ?
    `, [student_id, course_id]);

        res.json({
            isEnrolled: enrollments.length > 0,
            enrollment: enrollments[0] || null
        });

    } catch (error) {
        console.error('Check enrollment error:', error);
        res.status(500).json({ error: 'Failed to check enrollment' });
    }
};

// Get modules and student progress for a specific course
exports.getCourseModules = async (req, res) => {
    try {
        const { course_id } = req.params;
        const student_id = req.user.id;

        // Verify the student is enrolled in this course first
        const [enrollments] = await db.query(`
            SELECT e.id
            FROM enrollments e
            JOIN batches b ON e.batch_id = b.id
            WHERE e.student_id = ? AND b.course_id = ?
        `, [student_id, course_id]);

        if (enrollments.length === 0) {
            return res.status(403).json({ error: 'Not enrolled in this course' });
        }

        // Fetch modules mapped with the student's progress
        const [modules] = await db.query(`
            SELECT 
                cm.id as module_id, 
                cm.title, 
                cm.order_index,
                IF(sp.id IS NOT NULL, true, false) as is_completed
            FROM coursemodules cm
            LEFT JOIN studentprogress sp ON cm.id = sp.module_id AND sp.student_id = ?
            WHERE cm.course_id = ?
            ORDER BY cm.order_index ASC
        `, [student_id, course_id]);

        res.json({ modules });

    } catch (error) {
        console.error('Get modules error:', error);
        res.status(500).json({ error: 'Failed to fetch course modules' });
    }
};

// Toggle a module's completed status
exports.toggleModuleProgress = async (req, res) => {
    try {
        const { course_id, module_id } = req.params;
        const student_id = req.user.id;
        const { completed } = req.body; // boolean

        // Verify enrollment
        const [enrollments] = await db.query(`
            SELECT e.id
            FROM enrollments e
            JOIN batches b ON e.batch_id = b.id
            WHERE e.student_id = ? AND b.course_id = ?
        `, [student_id, course_id]);

        if (enrollments.length === 0) {
            return res.status(403).json({ error: 'Not enrolled in this course' });
        }

        if (completed) {
            // Insert progress (using INSERT IGNORE to prevent duplicate errors)
            await db.query(
                'INSERT IGNORE INTO studentprogress (student_id, module_id) VALUES (?, ?)',
                [student_id, module_id]
            );
        } else {
            // Delete progress
            await db.query(
                'DELETE FROM studentprogress WHERE student_id = ? AND module_id = ?',
                [student_id, module_id]
            );
        }

        res.json({ success: true, completed });

    } catch (error) {
        console.error('Toggle module error:', error);
        res.status(500).json({ error: 'Failed to update progress' });
    }
};
