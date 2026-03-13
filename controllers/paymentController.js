const db = require('../config/db');

// Create order (mock payment)
exports.createOrder = async (req, res) => {
    try {
        const { batch_id } = req.body;
        const student_id = req.user.id;

        // Get batch and course details
        const [batches] = await db.query(`
      SELECT b.*, c.price, c.title
      FROM batches b
      JOIN courses c ON b.course_id = c.id
      WHERE b.id = ?
    `, [batch_id]);

        if (batches.length === 0) {
            return res.status(404).json({ error: 'Batch not found' });
        }

        const batch = batches[0];

        // Generate mock order ID
        const order_id = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();

        // Create order with pending status
        await db.query(
            'INSERT INTO orders (student_id, batch_id, amount, order_id, payment_status) VALUES (?, ?, ?, ?, ?)',
            [student_id, batch_id, batch.price, order_id, 'pending']
        );

        res.status(201).json({
            message: 'Order created successfully',
            order: {
                order_id,
                batch_id,
                batch_name: batch.batch_name,
                course_title: batch.title,
                amount: batch.price
            }
        });

    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ error: 'Failed to create order' });
    }
};

// Verify payment (mock)
exports.verifyPayment = async (req, res) => {
    try {
        const { order_id, payment_success } = req.body;
        const student_id = req.user.id;

        // Get order details
        const [orders] = await db.query(
            'SELECT * FROM orders WHERE order_id = ? AND student_id = ?',
            [order_id, student_id]
        );

        if (orders.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const order = orders[0];

        // Update order status
        const newStatus = payment_success ? 'completed' : 'failed';
        await db.query(
            'UPDATE orders SET payment_status = ? WHERE order_id = ?',
            [newStatus, order_id]
        );

        // If payment successful, create enrollment
        if (payment_success) {
            // Check if already enrolled
            const [existing] = await db.query(
                'SELECT id FROM enrollments WHERE student_id = ? AND batch_id = ?',
                [student_id, order.batch_id]
            );

            if (existing.length === 0) {
                await db.query(
                    'INSERT INTO enrollments (student_id, batch_id) VALUES (?, ?)',
                    [student_id, order.batch_id]
                );
            }

            res.json({
                message: 'Payment successful! You are now enrolled.',
                order_id,
                batch_id: order.batch_id
            });
        } else {
            res.json({
                message: 'Payment failed. Please try again.',
                order_id
            });
        }

    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({ error: 'Payment verification failed' });
    }
};

// Get student's order history
exports.getOrderHistory = async (req, res) => {
    try {
        const student_id = req.user.id;

        const [orders] = await db.query(`
      SELECT 
        o.*,
        b.batch_name,
        c.title as course_title
      FROM orders o
      JOIN batches b ON o.batch_id = b.id
      JOIN courses c ON b.course_id = c.id
      WHERE o.student_id = ?
      ORDER BY o.created_at DESC
    `, [student_id]);

        res.json({ orders });

    } catch (error) {
        console.error('Get order history error:', error);
        res.status(500).json({ error: 'Failed to fetch order history' });
    }
};

