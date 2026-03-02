const signinBtn = document.getElementById('login-btn');
const signupBtn = document.getElementById('signup-btn');
const signoutBtn = document.getElementById('signout-btn');
const authForms = document.getElementById('auth-forms');
const signinForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');

let currentUser = null;

async function checkAuth() {
    try {
        const response = await fetchJSON('/api/auth/me');
        currentUser = response;
        showLoggedIn();
        showDisplayName();
    } catch (err) {
        currentUser = null;
        showLoggedOut();
        showDisplayName();
    }
}

function showLoggedIn() {
    signinBtn.style.display = 'none';
    signupBtn.style.display = 'none';
    signoutBtn.style.display = 'inline-block';
    authForms.style.display = 'none';
}

function showLoggedOut() {
    signinBtn.style.display = 'inline-block';
    signupBtn.style.display = 'inline-block';
    signoutBtn.style.display = 'none';
    authForms.style.display = 'none';
}

function showDisplayName() {
    const displayName = document.getElementById('display-name');
    if (currentUser && currentUser.displayName) {
        displayName.textContent = `Hi ${currentUser.displayName}!`;
    } else {
        displayName.textContent = '';
    }
}

signinBtn.addEventListener('click', () => {
    authForms.style.display = 'block';
    signinForm.style.display = 'block';
    signupForm.style.display = 'none';
});

signupBtn.addEventListener('click', () => {
    authForms.style.display = 'block';
    signupForm.style.display = 'block';
    signinForm.style.display = 'none';
});

signinForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    try {
        await fetchJSON('/api/auth/login', {
            method: 'POST',
            body: { username, password }
        });
        signinForm.reset();
        checkAuth();
    } catch (err) {
        alert('Sign in failed');
    }
});

signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('signup-username').value;
    const password = document.getElementById('signup-password').value;
    try {
        await fetchJSON('/api/auth/signup', {
            method: 'POST',
            body: { username, password }
        });
        signupForm.reset();
        checkAuth();
    } catch (err) {
        alert('Sign up failed');
    }
});

signoutBtn.addEventListener('click', async () => {
    try {
        await fetchJSON('/api/auth/logout', { method: 'POST' });
        checkAuth();
    } catch (err) {
        alert('Sign out failed');
    }
});

document.getElementById('cancel-login').addEventListener('click', () => {
    authForms.style.display = 'none';
    signinForm.reset();
});

document.getElementById('cancel-signup').addEventListener('click', () => {
    authForms.style.display = 'none';
    signupForm.reset();
});

// need a load public post, my post, and my draft function
// and create a separate file for like urlPreviews for letterPreviews instead

checkAuth();
