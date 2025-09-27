// Tab functionality
function openTab(evt, tabName) {
    var i, tabcontent, tablinks;
    
    // Hide all tab contents
    tabcontent = document.getElementsByClassName("tab-content");
    for (i = 0; i < tabcontent.length; i++) {
        tabcontent[i].classList.remove("active");
    }
    
    // Remove active class from all tab buttons
    tablinks = document.getElementsByClassName("tab-button");
    for (i = 0; i < tablinks.length; i++) {
        tablinks[i].classList.remove("active");
    }
    
    // Show the selected tab and mark button as active
    document.getElementById(tabName).classList.add("active");
    evt.currentTarget.classList.add("active");
}

// API Base URL
const API_BASE = 'http://localhost:3000';

// Utility function to make API calls with proper header handling
async function makeRequest(url, options = {}) {
    try {
        const defaultHeaders = {
            'Content-Type': 'application/json'
        };
        
        const response = await fetch(API_BASE + url, {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers
            }
        });
        
        const data = await response.json();
        return {
            status: response.status,
            data: data,
            ok: response.ok
        };
    } catch (error) {
        return {
            status: 0,
            data: { error: 'Network error: ' + error.message },
            ok: false
        };
    }
}

// Display results in the UI
function displayResult(elementId, result) {
    const element = document.getElementById(elementId);
    const statusColor = result.ok ? '#28a745' : '#dc3545';
    const statusText = result.ok ? 'SUCCESS' : 'ERROR';
    
    element.innerHTML = `Status: ${result.status} (${statusText})\n\n${JSON.stringify(result.data, null, 2)}`;
    element.style.borderLeft = `4px solid ${statusColor}`;
}

// Test basic routing
async function testRoute(path) {
    const result = await makeRequest(path);
    alert(`Route: ${path}\nStatus: ${result.status}\nResponse: ${JSON.stringify(result.data, null, 2)}`);
}

// Users API functions
async function getAllUsers() {
    const result = await makeRequest('/api/users');
    displayResult('users-result', result);
}

async function getUser(id) {
    const result = await makeRequest(`/api/users/${id}`);
    displayResult('users-result', result);
}

// ENHANCED: Create user from form input
async function createUserFromForm() {
    const name = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const role = document.getElementById('userRole').value;
    
    // Validation
    if (!name) {
        showFormError('userName', 'Name is required');
        return;
    }
    
    if (!email) {
        showFormError('userEmail', 'Email is required');
        return;
    }
    
    if (!isValidEmail(email)) {
        showFormError('userEmail', 'Please enter a valid email');
        return;
    }
    
    clearFormErrors();
    
    const userData = { name, email, role };
    
    console.log("Creating user:", userData);
    
    const result = await makeRequest('/api/users', {
        method: 'POST',
        body: JSON.stringify(userData)
    });
    
    displayResult('users-result', result);
    
    if (result.ok) {
        clearUserForm();
        showFormSuccess('userName', 'User created successfully!');
    }
}

// Posts API functions
async function getAllPosts() {
    const result = await makeRequest('/api/posts');
    displayResult('posts-result', result);
}

// ENHANCED: Create post from form input  
async function createPostFromForm() {
    const title = document.getElementById('postTitle').value.trim();
    const content = document.getElementById('postContent').value.trim();
    
    // Validation
    if (!title) {
        showFormError('postTitle', 'Title is required');
        return;
    }
    
    if (!content) {
        showFormError('postContent', 'Content is required');
        return;
    }
    
    if (title.length < 3) {
        showFormError('postTitle', 'Title must be at least 3 characters');
        return;
    }
    
    if (content.length < 10) {
        showFormError('postContent', 'Content must be at least 10 characters');
        return;
    }
    
    clearFormErrors();
    
    const postData = { title, content };
    
    console.log("Creating post:", postData);
    
    const result = await makeRequest('/api/posts', {
        method: 'POST',
        body: JSON.stringify(postData)
    });
    
    displayResult('posts-result', result);
    
    if (result.ok) {
        clearPostForm();
        showFormSuccess('postTitle', 'Post created successfully!');
    }
}

// ENHANCED: Create authenticated post from form input
async function createPostFromFormWithAuth() {
    const title = document.getElementById('postTitle').value.trim();
    const content = document.getElementById('postContent').value.trim();
    
    // Validation (same as above)
    if (!title) {
        showFormError('postTitle', 'Title is required');
        return;
    }
    
    if (!content) {
        showFormError('postContent', 'Content is required');
        return;
    }
    
    if (title.length < 3) {
        showFormError('postTitle', 'Title must be at least 3 characters');
        return;
    }
    
    if (content.length < 10) {
        showFormError('postContent', 'Content must be at least 10 characters');
        return;
    }
    
    clearFormErrors();
    
    const postData = { title, content };
    
    console.log("Creating authenticated post:", postData);
    
    const result = await makeRequest('/api/posts', {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer valid-token'
        },
        body: JSON.stringify(postData)
    });
    
    console.log("Response:", result);
    displayResult('posts-result', result);
    
    if (result.ok) {
        clearPostForm();
        showFormSuccess('postTitle', 'Authenticated post created successfully!');
    }
}

// Admin API functions
async function getAdminDashboard() {
    const result = await makeRequest('/api/admin/dashboard', {
        headers: {
            'Authorization': 'Bearer valid-token'
        }
    });
    
    displayResult('admin-result', result);
}

async function getAdminStats() {
    const result = await makeRequest('/api/admin/stats', {
        headers: {
            'Authorization': 'Bearer valid-token'
        }
    });
    
    displayResult('admin-result', result);
}

// Authentication tests
async function testProtected() {
    const result = await makeRequest('/api/protected');
    displayResult('auth-result', result);
}

async function testProtectedWithAuth() {
    const result = await makeRequest('/api/protected', {
        headers: {
            'Authorization': 'Bearer valid-token'
        }
    });
    
    displayResult('auth-result', result);
}

// Routing test functions
async function testProtectedRoute() {
    const result = await makeRequest('/api/protected');
    alert(`Protected Route Test\nStatus: ${result.status}\nResponse: ${JSON.stringify(result.data, null, 2)}`);
}

async function testWithAuth() {
    const result = await makeRequest('/api/protected', {
        headers: {
            'Authorization': 'Bearer valid-token'
        }
    });
    alert(`Authenticated Route Test\nStatus: ${result.status}\nResponse: ${JSON.stringify(result.data, null, 2)}`);
}

// Form utility functions
function clearUserForm() {
    document.getElementById('userName').value = '';
    document.getElementById('userEmail').value = '';
    document.getElementById('userRole').value = 'user';
    clearFormErrors();
}

function clearPostForm() {
    document.getElementById('postTitle').value = '';
    document.getElementById('postContent').value = '';
    clearFormErrors();
}

function clearFormErrors() {
    const errorElements = document.querySelectorAll('.form-validation-error, .form-validation-success');
    errorElements.forEach(el => el.remove());
}

function showFormError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const existing = field.parentNode.querySelector('.form-validation-error');
    if (existing) existing.remove();
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'form-validation-error';
    errorDiv.textContent = message;
    field.parentNode.appendChild(errorDiv);
    
    field.style.borderColor = '#dc3545';
}

function showFormSuccess(fieldId, message) {
    const field = document.getElementById(fieldId);
    const existing = field.parentNode.querySelector('.form-validation-success');
    if (existing) existing.remove();
    
    const successDiv = document.createElement('div');
    successDiv.className = 'form-validation-success';
    successDiv.textContent = message;
    field.parentNode.appendChild(successDiv);
    
    setTimeout(() => successDiv.remove(), 3000);
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Express.js Demo Page Loaded');
    console.log('Make sure to start the Express server with: node server.js');
    
    // Test server connection on load
    makeRequest('/api/users')
        .then(result => {
            if (result.ok) {
                console.log('✅ Server connection successful');
            } else {
                console.log('❌ Server connection failed:', result.data);
            }
        })
        .catch(error => {
            console.log('❌ Server not running:', error);
        });
});

// Legacy functions for backward compatibility (optional)
async function createUser() {
    const userData = {
        name: "Test User " + Date.now(),
        email: `test${Date.now()}@example.com`,
        role: "user"
    };
    
    const result = await makeRequest('/api/users', {
        method: 'POST',
        body: JSON.stringify(userData)
    });
    
    displayResult('users-result', result);
}

async function createPost() {
    const postData = {
        title: "Test Post " + Date.now(),
        content: "This is a test post created at " + new Date().toISOString()
    };
    
    const result = await makeRequest('/api/posts', {
        method: 'POST',
        body: JSON.stringify(postData)
    });
    
    displayResult('posts-result', result);
}

async function createPostWithAuth() {
    const postData = {
        title: "Authenticated Post " + Date.now(),
        content: "This is an authenticated post created at " + new Date().toISOString()
    };
    
    console.log("Sending data:", postData);
    
    const result = await makeRequest('/api/posts', {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer valid-token'
        },
        body: JSON.stringify(postData)
    });
    
    console.log("Response:", result);
    displayResult('posts-result', result);
}
// DELETE FUNCTIONALITY

// Delete user by ID with confirmation
async function deleteUserById() {
    const userId = document.getElementById('deleteUserId').value.trim();
    
    if (!userId) {
        showFormError('deleteUserId', 'User ID is required');
        return;
    }
    
    const userIdNum = parseInt(userId);
    if (isNaN(userIdNum) || userIdNum < 1) {
        showFormError('deleteUserId', 'Please enter a valid user ID');
        return;
    }
    
    // Get user info first for confirmation
    const userResult = await makeRequest(`/api/users/${userIdNum}`);
    
    if (!userResult.ok) {
        showFormError('deleteUserId', 'User not found');
        displayResult('users-result', userResult);
        return;
    }
    
    const user = userResult.data.data;
    
    // Show confirmation dialog
    const confirmed = await showConfirmationDialog(
        'Delete User',
        `Are you sure you want to delete user "${user.name}" (${user.email})?\nThis action cannot be undone.`
    );
    
    if (!confirmed) {
        return;
    }
    
    clearFormErrors();
    
    console.log("Deleting user:", userIdNum);
    
    const result = await makeRequest(`/api/users/${userIdNum}`, {
        method: 'DELETE'
    });
    
    displayResult('users-result', result);
    
    if (result.ok) {
        clearDeleteUserForm();
        showFormSuccess('deleteUserId', 'User deleted successfully!');
    }
}

// Delete post by ID with confirmation
async function deletePostById() {
    const postId = document.getElementById('deletePostId').value.trim();
    
    if (!postId) {
        showFormError('deletePostId', 'Post ID is required');
        return;
    }
    
    const postIdNum = parseInt(postId);
    if (isNaN(postIdNum) || postIdNum < 1) {
        showFormError('deletePostId', 'Please enter a valid post ID');
        return;
    }
    
    // Get post info first for confirmation
    const postsResult = await makeRequest('/api/posts');
    if (!postsResult.ok) {
        showFormError('deletePostId', 'Could not fetch posts');
        return;
    }
    
    const post = postsResult.data.data.find(p => p.id === postIdNum);
    if (!post) {
        showFormError('deletePostId', 'Post not found');
        return;
    }
    
    // Show confirmation dialog
    const confirmed = await showConfirmationDialog(
        'Delete Post',
        `Are you sure you want to delete post "${post.title}"?\nThis action cannot be undone.`
    );
    
    if (!confirmed) {
        return;
    }
    
    clearFormErrors();
    
    console.log("Deleting post:", postIdNum);
    
    const result = await makeRequest(`/api/posts/${postIdNum}`, {
        method: 'DELETE',
        headers: {
            'Authorization': 'Bearer valid-token'
        }
    });
    
    displayResult('posts-result', result);
    
    if (result.ok) {
        clearDeletePostForm();
        showFormSuccess('deletePostId', 'Post deleted successfully!');
    }
}

// Display users with action buttons
async function displayUsersWithActions() {
    const result = await makeRequest('/api/users');
    
    if (!result.ok) {
        displayResult('users-result', result);
        return;
    }
    
    const users = result.data.data || result.data;
    let html = '<div class="actions-container">';
    html += '<h4>Users with Actions</h4>';
    
    if (users.length === 0) {
        html += '<div class="no-items">No users found</div>';
    } else {
        users.forEach(user => {
            html += `
                <div class="action-item">
                    <div class="action-item-info">
                        <h5>${user.name}</h5>
                        <p>Email: ${user.email} | Role: ${user.role} | ID: ${user.id}</p>
                    </div>
                    <div class="action-item-buttons">
                        <button onclick="quickDeleteUser(${user.id}, '${user.name.replace(/'/g, "\\'")}')" class="btn btn-danger btn-sm">Delete</button>
                    </div>
                </div>
            `;
        });
    }
    
    html += '</div>';
    
    document.getElementById('users-result').innerHTML = html;
    document.getElementById('users-result').style.borderLeft = '4px solid #007bff';
}

// Display posts with action buttons
async function displayPostsWithActions() {
    const result = await makeRequest('/api/posts');
    
    if (!result.ok) {
        displayResult('posts-result', result);
        return;
    }
    
    const posts = result.data.data || result.data;
    let html = '<div class="actions-container">';
    html += '<h4>Posts with Actions</h4>';
    
    if (posts.length === 0) {
        html += '<div class="no-items">No posts found</div>';
    } else {
        posts.forEach(post => {
            html += `
                <div class="action-item">
                    <div class="action-item-info">
                        <h5>${post.title}</h5>
                        <p>${post.content.substring(0, 100)}${post.content.length > 100 ? '...' : ''}</p>
                        <p><small>ID: ${post.id} | Author: ${post.authorId || 'N/A'}</small></p>
                    </div>
                    <div class="action-item-buttons">
                        <button onclick="quickDeletePost(${post.id}, '${post.title.replace(/'/g, "\\'")}')" class="btn btn-danger btn-sm">Delete</button>
                    </div>
                </div>
            `;
        });
    }
    
    html += '</div>';
    
    document.getElementById('posts-result').innerHTML = html;
    document.getElementById('posts-result').style.borderLeft = '4px solid #007bff';
}

// Quick delete functions (called from action buttons)
async function quickDeleteUser(userId, userName) {
    const confirmed = await showConfirmationDialog(
        'Delete User',
        `Are you sure you want to delete user "${userName}"?\nThis action cannot be undone.`
    );
    
    if (!confirmed) {
        return;
    }
    
    const result = await makeRequest(`/api/users/${userId}`, {
        method: 'DELETE'
    });
    
    if (result.ok) {
        displayUsersWithActions(); // Refresh the display
        alert(`User "${userName}" deleted successfully!`);
    } else {
        alert(`Error deleting user: ${result.data.error || 'Unknown error'}`);
    }
}

async function quickDeletePost(postId, postTitle) {
    const confirmed = await showConfirmationDialog(
        'Delete Post',
        `Are you sure you want to delete post "${postTitle}"?\nThis action cannot be undone.`
    );
    
    if (!confirmed) {
        return;
    }
    
    const result = await makeRequest(`/api/posts/${postId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': 'Bearer valid-token'
        }
    });
    
    if (result.ok) {
        displayPostsWithActions(); // Refresh the display
        alert(`Post "${postTitle}" deleted successfully!`);
    } else {
        alert(`Error deleting post: ${result.data.error || 'Unknown error'}`);
    }
}

// Confirmation dialog
function showConfirmationDialog(title, message) {
    return new Promise((resolve) => {
        const overlay = document.createElement('div');
        overlay.className = 'confirmation-overlay';
        
        const dialog = document.createElement('div');
        dialog.className = 'confirmation-dialog';
        
        dialog.innerHTML = `
            <h4>${title}</h4>
            <p>${message}</p>
            <div class="confirmation-buttons">
                <button onclick="closeConfirmation(false)" class="btn btn-secondary">Cancel</button>
                <button onclick="closeConfirmation(true)" class="btn btn-danger">Delete</button>
            </div>
        `;
        
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);
        
        window.closeConfirmation = (confirmed) => {
            document.body.removeChild(overlay);
            resolve(confirmed);
        };
    });
}

// Clear delete forms
function clearDeleteUserForm() {
    document.getElementById('deleteUserId').value = '';
    clearFormErrors();
}

function clearDeletePostForm() {
    document.getElementById('deletePostId').value = '';
    clearFormErrors();
}
// Operation Tab Management
function openOperationTab(evt, operationName) {
    var i, operationContent, operationTabs;
    
    // Get the parent demo card to scope the tab switching
    const parentCard = evt.target.closest('.demo-card');
    
    // Hide all operation contents in this card
    operationContent = parentCard.getElementsByClassName("operation-content");
    for (i = 0; i < operationContent.length; i++) {
        operationContent[i].classList.remove("active");
    }
    
    // Remove active class from all operation tab buttons in this card
    operationTabs = parentCard.getElementsByClassName("operation-tab-button");
    for (i = 0; i < operationTabs.length; i++) {
        operationTabs[i].classList.remove("active");
    }
    
    // Show the selected operation content and mark button as active
    document.getElementById(operationName).classList.add("active");
    evt.currentTarget.classList.add("active");
}

// Enhanced user functions for tabbed interface
async function getUserById() {
    const userId = document.getElementById('viewUserId').value.trim();
    
    if (!userId) {
        showFormError('viewUserId', 'User ID is required');
        return;
    }
    
    const userIdNum = parseInt(userId);
    if (isNaN(userIdNum) || userIdNum < 1) {
        showFormError('viewUserId', 'Please enter a valid user ID');
        return;
    }
    
    clearFormErrors();
    
    console.log("Getting user:", userIdNum);
    
    const result = await makeRequest(`/api/users/${userIdNum}`);
    displayResult('users-result', result);
}

// Enhanced post creation with separate auth form
async function createPostFromFormWithAuth() {
    const title = document.getElementById('postTitleAuth').value.trim();
    const content = document.getElementById('postContentAuth').value.trim();
    
    // Validation
    if (!title) {
        showFormError('postTitleAuth', 'Title is required');
        return;
    }
    
    if (!content) {
        showFormError('postContentAuth', 'Content is required');
        return;
    }
    
    if (title.length < 3) {
        showFormError('postTitleAuth', 'Title must be at least 3 characters');
        return;
    }
    
    if (content.length < 10) {
        showFormError('postContentAuth', 'Content must be at least 10 characters');
        return;
    }
    
    clearFormErrors();
    
    const postData = { title, content };
    
    console.log("Creating authenticated post:", postData);
    
    const result = await makeRequest('/api/posts', {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer valid-token'
        },
        body: JSON.stringify(postData)
    });
    
    console.log("Response:", result);
    displayResult('posts-result', result);
    
    if (result.ok) {
        clearPostAuthForm();
        showFormSuccess('postTitleAuth', 'Authenticated post created successfully!');
    }
}

// Clear form functions for tabbed interface
function clearViewUserForm() {
    document.getElementById('viewUserId').value = '1';
    clearFormErrors();
}

function clearPostAuthForm() {
    document.getElementById('postTitleAuth').value = '';
    document.getElementById('postContentAuth').value = '';
    clearFormErrors();
}

// Refresh functions for action tabs
async function refreshUserActions() {
    await displayUsersWithActions();
}

async function refreshPostActions() {
    await displayPostsWithActions();
}

// Update the DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', function() {
    console.log('Express.js Demo with Tabbed Operations Loaded');
    console.log('Available operations organized by tabs for better UX');
    
    // Test server connection
    makeRequest('/api/users')
        .then(result => {
            if (result.ok) {
                console.log('✅ Server connection successful - Ready for operations');
            } else {
                console.log('❌ Server connection failed:', result.data);
            }
        })
        .catch(error => {
            console.log('❌ Server not running:', error);
        });
});
