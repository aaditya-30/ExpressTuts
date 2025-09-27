const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Built-in middleware for parsing JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Custom middleware - Logger
const logger = (req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
};

// Custom middleware - Authentication simulator
const authenticateUser = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) {
        return res.status(401).json({ error: 'No authorization token provided' });
    }
    // Simulate token validation
    if (token === 'Bearer valid-token') {
        req.user = { id: 1, name: 'John Doe', role: 'admin' };
        next();
    } else {
        res.status(403).json({ error: 'Invalid token' });
    }
};

// Apply logger middleware globally
app.use(logger);

// Sample data store (in production, use a database)
let users = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'admin' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'user' },
    { id: 3, name: 'Mike Johnson', email: 'mike@example.com', role: 'user' }
];

let posts = [
    { id: 1, title: 'First Post', content: 'This is the first post', authorId: 1 },
    { id: 2, title: 'Second Post', content: 'This is the second post', authorId: 2 }
];

// BASIC ROUTING EXAMPLES

// Basic route - Root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Route with parameter
app.get('/hello/:name', (req, res) => {
    const { name } = req.params;
    res.json({ message: `Hello, ${name}!`, timestamp: new Date().toISOString() });
});

// Route with query parameters
app.get('/search', (req, res) => {
    const { q, limit = 10, page = 1 } = req.query;
    res.json({
        query: q,
        limit: parseInt(limit),
        page: parseInt(page),
        message: 'Search functionality would be implemented here'
    });
});

// Route with multiple parameters
app.get('/users/:userId/posts/:postId', (req, res) => {
    const { userId, postId } = req.params;
    const user = users.find(u => u.id === parseInt(userId));
    const post = posts.find(p => p.id === parseInt(postId));

    if (!user || !post) {
        return res.status(404).json({ error: 'User or post not found' });
    }

    res.json({ user, post });
});

// RESTFUL API ENDPOINTS

// Users API
app.route('/api/users')
    .get((req, res) => {
        res.json({
            success: true,
            data: users,
            count: users.length
        });
    })
    .post((req, res) => {
        const { name, email, role = 'user' } = req.body;
        if (!name || !email) {
            return res.status(400).json({ 
                success: false, 
                error: 'Name and email are required' 
            });
        }

        const newUser = {
            id: users.length + 1,
            name,
            email,
            role
        };
        users.push(newUser);

        res.status(201).json({
            success: true,
            data: newUser,
            message: 'User created successfully'
        });
    });

app.route('/api/users/:id')
    .get((req, res) => {
        const userId = parseInt(req.params.id);
        const user = users.find(u => u.id === userId);

        if (!user) {
            return res.status(404).json({ 
                success: false, 
                error: 'User not found' 
            });
        }

        res.json({
            success: true,
            data: user
        });
    })
    .put((req, res) => {
        const userId = parseInt(req.params.id);
        const userIndex = users.findIndex(u => u.id === userId);

        if (userIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                error: 'User not found' 
            });
        }

        const { name, email, role } = req.body;
        users[userIndex] = { ...users[userIndex], name, email, role };

        res.json({
            success: true,
            data: users[userIndex],
            message: 'User updated successfully'
        });
    })
    .delete((req, res) => {
        const userId = parseInt(req.params.id);
        const userIndex = users.findIndex(u => u.id === userId);

        if (userIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                error: 'User not found' 
            });
        }

        const deletedUser = users.splice(userIndex, 1)[0];

        res.json({
            success: true,
            data: deletedUser,
            message: 'User deleted successfully'
        });
    });

// Posts API with authentication middleware
app.route('/api/posts')
    .get((req, res) => {
        res.json({
            success: true,
            data: posts,
            count: posts.length
        });
    })
    .post(authenticateUser, (req, res) => {
        const { title, content } = req.body;
        if (!title || !content) {
            return res.status(400).json({ 
                success: false, 
                error: 'Title and content are required' 
            });
        }

        const newPost = {
            id: posts.length + 1,
            title,
            content,
            authorId: req.user.id,
            createdAt: new Date().toISOString()
        };
        posts.push(newPost);

        res.status(201).json({
            success: true,
            data: newPost,
            message: 'Post created successfully'
        });
    });

// ROUTER EXAMPLE - Separate router for admin operations
const adminRouter = express.Router();

// Admin middleware
adminRouter.use(authenticateUser);
adminRouter.use((req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }
    next();
});

adminRouter.get('/dashboard', (req, res) => {
    res.json({
        success: true,
        data: {
            totalUsers: users.length,
            totalPosts: posts.length,
            adminUser: req.user
        }
    });
});

adminRouter.get('/stats', (req, res) => {
    res.json({
        success: true,
        stats: {
            users: users.length,
            posts: posts.length,
            adminUsers: users.filter(u => u.role === 'admin').length,
            regularUsers: users.filter(u => u.role === 'user').length
        }
    });
});

// Mount admin router
app.use('/api/admin', adminRouter);

// MIDDLEWARE EXAMPLES

// Middleware for specific routes
app.get('/api/protected', authenticateUser, (req, res) => {
    res.json({
        success: true,
        message: 'This is a protected route',
        user: req.user
    });
});

// Multiple middleware example
const validatePostData = (req, res, next) => {
    const { title, content } = req.body;
    if (!title || title.length < 3) {
        return res.status(400).json({ error: 'Title must be at least 3 characters' });
    }
    if (!content || content.length < 10) {
        return res.status(400).json({ error: 'Content must be at least 10 characters' });
    }
    next();
};

app.post('/api/posts/validated', authenticateUser, validatePostData, (req, res) => {
    const { title, content } = req.body;
    const newPost = {
        id: posts.length + 1,
        title,
        content,
        authorId: req.user.id,
        createdAt: new Date().toISOString()
    };
    posts.push(newPost);

    res.status(201).json({
        success: true,
        data: newPost,
        message: 'Validated post created successfully'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        success: false, 
        error: 'Something went wrong!' 
    });
});

// Handle 404 routes
app.use('*', (req, res) => {
    res.status(404).json({ 
        success: false, 
        error: 'Route not found' 
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Available endpoints:');
    console.log('- GET / (Homepage)');
    console.log('- GET /hello/:name (Route with parameter)');
    console.log('- GET /search?q=term (Query parameters)');
    console.log('- GET /api/users (Get all users)');
    console.log('- POST /api/users (Create user)');
    console.log('- GET /api/posts (Get all posts)');
    console.log('- POST /api/posts (Create post - requires auth)');
    console.log('- GET /api/admin/dashboard (Admin dashboard - requires auth)');
});

//Individual Post operations
app.route('/api/posts/:id')
    .get((req, res) => {
        const postId = parseInt(req.params.id);
        const post = posts.find(p => p.id === postId);
        
        if (!post) {
            return res.status(404).json({ 
                success: false, 
                error: 'Post not found' 
            });
        }
        
        res.json({
            success: true,
            data: post
        });
    })
    .put(authenticateUser, (req, res) => {
        const postId = parseInt(req.params.id);
        const postIndex = posts.findIndex(p => p.id === postId);
        
        if (postIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                error: 'Post not found' 
            });
        }
        
        const { title, content } = req.body;
        if (!title || !content) {
            return res.status(400).json({ 
                success: false, 
                error: 'Title and content are required' 
            });
        }
        
        posts[postIndex] = { ...posts[postIndex], title, content };
        
        res.json({
            success: true,
            data: posts[postIndex],
            message: 'Post updated successfully'
        });
    })
    .delete(authenticateUser, (req, res) => {
        const postId = parseInt(req.params.id);
        const postIndex = posts.findIndex(p => p.id === postId);
        
        if (postIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                error: 'Post not found' 
            });
        }
        
        const deletedPost = posts.splice(postIndex, 1)[0];
        
        res.json({
            success: true,
            data: deletedPost,
            message: 'Post deleted successfully'
        });
    });
const fs = require('fs');

