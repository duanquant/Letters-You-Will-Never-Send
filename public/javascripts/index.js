const signinBtn = document.getElementById('login-btn');
const signupBtn = document.getElementById('signup-btn');
const signoutBtn = document.getElementById('signout-btn');
const authForms = document.getElementById('auth-forms');
const signinForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');

const myArea = document.getElementById('my-area');
const publicLetters = document.getElementById('public-letters');
const myPosts = document.getElementById('my-posts');
const myDrafts = document.getElementById('my-drafts');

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
    showDisplayName();
    refreshFeed();
}

function showLoggedIn() {
    signinBtn.style.display = 'none';
    signupBtn.style.display = 'none';
    signoutBtn.style.display = 'inline-block';
    authForms.style.display = 'none';

    if (myArea) {
        myArea.style.display = 'block';
    }
}

function showLoggedOut() {
    signinBtn.style.display = 'inline-block';
    signupBtn.style.display = 'inline-block';
    signoutBtn.style.display = 'none';
    authForms.style.display = 'none';

    if (myArea) {
        myArea.style.display = 'none';
    }
}

function showDisplayName() {
    const displayName = document.getElementById('display-name');
    if (currentUser && currentUser.displayName) {
        displayName.textContent = `Hi ${currentUser.displayName}!`;
    } else {
        displayName.textContent = '';
    }
}

function showLetters(letterGrid, letters) {
    if (!letterGrid) {
        return;
    }

    if (!letters || letters.length === 0) {
        letterGrid.innerHTML = "";
        return;
    }

    letterGrid.innerHTML = letters.map((letter) => {
        const id = escapeHTML(letter.id || letter._id || '');
        const title = escapeHTML(letter.title || '');
        const body = escapeHTML(letter.body || '');

        return `
            <div class="letter-card" data-id="${id}">
                <div class="letter-thumbnail">
                    <div>
                        <div class="letter-title">${title}</div>
                        <div class="letter-preview">${body}</div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// note to self: this aint showing for some reason,.,..hmmmmmmmm need to debug
async function loadPublicLetters() {
    try {
        const letters = await fetchJSON('/api/letters');
        showLetters(publicLetters, letters)
    } catch (err) {
        console.log(err);
        showLetters(publicLetters, [])
    }
}

async function loadMyPosts() {
    if (!currentUser) {
        return;
    }

    try {
        const letters = await fetchJSON('/api/letters/myPosts');
        showLetters(myPosts, letters)
    } catch (err) {
        console.log(err);
        showLetters(myPosts, [])
    }
}

async function loadMyDrafts() {
    if (!currentUser) {
        return;
    }

    try {
        const letters = await fetchJSON('/api/letters/myDrafts');
        showLetters(myDrafts, letters)
    } catch (err) {
        console.log(err);
        showLetters(myDrafts, [])
    }
}

async function refreshFeed() {
    await loadPublicLetters();
    if (currentUser) {
        await loadMyPosts();
        await loadMyDrafts();
    }
}

window.addEventListener("letters:changed", () => {
    refreshFeed();
});

// ui thingys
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

checkAuth();
