const db = require('../config/db');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

// Map of course title keywords to modules
const moduleTemplates = {
    'tally': [
        'Introduction to Tally Prime', 'Company Creation & Configuration', 'Ledger & Group Management',
        'Voucher Entry & Transactions', 'GST Configuration & Returns', 'Bank Reconciliation',
        'Inventory Management', 'Payroll Management', 'MIS Reports & Analysis', 'Final Assessment'
    ],
    'python': [
        'Introduction to Python', 'Variables & Data Types', 'Control Flow & Loops',
        'Functions & Modules', 'Lists, Tuples & Dictionaries', 'File Handling',
        'Object Oriented Programming', 'Error Handling & Exceptions', 'Libraries (NumPy, Pandas)', 'Final Project'
    ],
    'web design': [
        'Introduction to Web Design', 'HTML5 Fundamentals', 'CSS3 Styling & Layouts',
        'Flexbox & CSS Grid', 'Responsive Design', 'CSS Animations & Transitions',
        'Forms & Validation', 'Bootstrap Framework', 'Portfolio Project', 'Final Assessment'
    ],
    'full stack': [
        'HTML, CSS & JavaScript Basics', 'Advanced JavaScript & ES6+', 'React.js Fundamentals',
        'Node.js & Express.js', 'REST API Development', 'Database with MongoDB/MySQL',
        'Authentication & JWT', 'Deployment & DevOps Basics', 'Capstone Project', 'Final Assessment'
    ],
    'digital marketing': [
        'Introduction to Digital Marketing', 'Search Engine Optimization (SEO)', 'Google Ads & PPC',
        'Social Media Marketing', 'Content Marketing Strategy', 'Email Marketing',
        'Analytics & Google Analytics', 'Affiliate Marketing', 'E-Commerce Marketing', 'Final Project'
    ],
    'data science': [
        'Introduction to Data Science', 'Python for Data Analysis', 'Statistics & Probability',
        'Data Visualization (Matplotlib & Seaborn)', 'Machine Learning Basics', 'Supervised Learning',
        'Unsupervised Learning', 'Model Evaluation & Tuning', 'Deep Learning Introduction', 'Capstone Project'
    ],
    'artificial intelligence': [
        'Introduction to AI & ML', 'Python Essentials for AI', 'Linear & Logistic Regression',
        'Decision Trees & Random Forests', 'Neural Networks', 'Natural Language Processing',
        'Computer Vision Basics', 'Model Deployment', 'AI Ethics & Future', 'Final Project'
    ],
    'ms office': [
        'MS Word Essentials', 'Advanced Word Features', 'MS Excel Basics',
        'Excel Formulas & Functions', 'Excel Charts & PivotTables', 'MS PowerPoint Design',
        'Advanced PowerPoint Animations', 'MS Outlook & Teams', 'MS Access Basics', 'Final Assessment'
    ],
    'excel': [
        'Excel Interface & Navigation', 'Formulas & Functions', 'VLOOKUP & Advanced Lookups',
        'Pivot Tables & Pivot Charts', 'Power Query & Data Import', 'Macros & VBA Introduction',
        'Dashboard Design', 'MIS Reporting', 'Data Validation & Protection', 'Final Project'
    ],
    'sql': [
        'Introduction to Databases', 'SQL Basics & SELECT Queries', 'Filtering & Sorting Data',
        'Joins & Relationships', 'Aggregate Functions & GROUP BY', 'Subqueries & CTEs',
        'Stored Procedures & Functions', 'Indexes & Query Optimization', 'Database Design & ERD', 'Final Assessment'
    ],
    'aws': [
        'Cloud Computing Fundamentals', 'AWS Core Services (EC2, S3)', 'IAM & Security',
        'VPC & Networking', 'RDS & Database Services', 'Lambda & Serverless',
        'CloudFormation & Infrastructure', 'Monitoring with CloudWatch', 'AWS Cost Management', 'Certification Prep'
    ],
    'cybersecurity': [
        'Introduction to Cybersecurity', 'Networking Fundamentals', 'Threats & Attack Types',
        'Ethical Hacking Basics', 'Cryptography & Encryption', 'Web Application Security',
        'Network Security & Firewalls', 'Incident Response', 'Compliance & Governance', 'Final Assessment'
    ],
    'mobile app': [
        'Introduction to Flutter & Dart', 'Dart Language Fundamentals', 'Flutter Widgets & UI',
        'State Management', 'Navigation & Routing', 'Working with APIs',
        'Local Storage & SQLite', 'Firebase Integration', 'Publishing to Play Store', 'Final Project'
    ],
    'ui ux': [
        'Introduction to UI/UX Design', 'Design Thinking Process', 'User Research & Personas',
        'Wireframing & Prototyping', 'Figma Fundamentals', 'Color Theory & Typography',
        'Interaction Design', 'Usability Testing', 'Portfolio Building', 'Final Project'
    ],
    'english': [
        'Basics of English Grammar', 'Vocabulary Building', 'Reading & Comprehension',
        'Spoken English & Pronunciation', 'Business Communication', 'Email & Letter Writing',
        'Group Discussion & Debates', 'Interview Skills', 'Presentation Skills', 'Final Assessment'
    ],
    'financial': [
        'Introduction to Finance', 'Financial Statements Analysis', 'Investment Basics & Markets',
        'Equity & Debt Analysis', 'Mutual Funds & ETFs', 'Portfolio Management',
        'Risk Management', 'Banking & Investment Banking', 'Valuation Methods', 'Final Assessment'
    ],
    'c++': [
        'Introduction to Programming', 'C Language Basics', 'Control Flow & Loops',
        'Functions & Arrays', 'Pointers & Memory Management', 'Introduction to C++',
        'Object Oriented Programming', 'STL (Standard Template Library)', 'File Handling', 'Final Project'
    ]
};

function getModules(title) {
    const lower = title.toLowerCase();
    for (const [key, modules] of Object.entries(moduleTemplates)) {
        if (lower.includes(key)) return modules;
    }
    // Default generic modules
    return [
        'Course Introduction & Overview', 'Module 1: Core Concepts', 'Module 2: Fundamentals',
        'Module 3: Practical Application', 'Module 4: Intermediate Topics', 'Module 5: Advanced Concepts',
        'Module 6: Tools & Techniques', 'Module 7: Real-world Projects', 'Revision & Q&A', 'Final Assessment'
    ];
}

async function seedModules() {
    try {
        console.log('🚀 Starting module seeding...\n');

        // Clear existing modules
        await db.query('DELETE FROM coursemodules');
        console.log('🗑️  Cleared existing modules\n');

        const [courses] = await db.query('SELECT id, title FROM courses ORDER BY id');
        console.log(`📚 Found ${courses.length} courses\n`);

        for (const course of courses) {
            const modules = getModules(course.title);
            for (let i = 0; i < modules.length; i++) {
                await db.query(
                    'INSERT INTO coursemodules (course_id, title, order_index) VALUES (?, ?, ?)',
                    [course.id, modules[i], i + 1]
                );
            }
            console.log(`  ✅ ${course.title} → ${modules.length} modules`);
        }

        const [{ count }] = (await db.query('SELECT COUNT(*) as count FROM coursemodules'))[0];
        console.log(`\n🎉 Done! Total modules seeded: ${count}`);
        process.exit(0);
    } catch (e) {
        console.error('❌ Error:', e.message);
        process.exit(1);
    }
}

seedModules();
