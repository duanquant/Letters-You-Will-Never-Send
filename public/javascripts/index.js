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
let currentLetterId = null;

async function loadComments(letterId) {
    return fetchJSON(`/api/letters/${letterId}/notes`);
}

async function postComment(letterId, body) {
    return fetchJSON(`/api/letters/${letterId}/notes`, {
        method: 'POST',
        body: { body }
    });
}

async function deleteLetter(letterId) {
    return fetchJSON('/api/letters/delete', {
        method: 'DELETE',
        body: { letterId }
    });
}

async function editLetter(letterId, updates) {
    return fetchJSON('/api/letters/edit', {
        method: 'PATCH',
        body: { letterId, ...updates }
    });
}

async function deleteNote(letterId, noteId) {
    return fetchJSON(`/api/letters/${letterId}/notes/delete`, {
        method: 'DELETE',
        body: { noteId }
    });
}

async function publishLetter(letterId) {
    return fetchJSON('/api/letters/publish', {
        method: 'PATCH',
        body: { letterId }
    });
}

function openCommentModal(letterId) {
    currentLetterId = letterId;
    const modal = document.getElementById('comment-modal');
    modal.style.display = 'flex';
    populateComments(letterId);
    const submit = document.getElementById('comment-submit');
    const loginMsg = document.getElementById('comment-login-msg');
    if (currentUser) {
        submit.style.display = 'inline-block';
        loginMsg.style.display = 'none';
    } else {
        submit.style.display = 'none';
        loginMsg.style.display = 'block';
    }
}

function closeCommentModal() {
    const modal = document.getElementById('comment-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

async function populateComments(letterId) {
    try {
        const notes = await loadComments(letterId);
        const list = document.getElementById('comment-list');
        if (!notes || notes.length === 0) {
            list.innerHTML = '<p>No notes yet</p>';
            return;
        }

        list.innerHTML = notes.map(n => {
            const id = escapeHTML(n.id || n._id || '');
            const authorName = n.author ? escapeHTML(n.author.displayName) : 'Anonymous';
            const body = escapeHTML(n.body || '');

            let isOwner = currentUser && n.authorId && (String(n.authorId) === String(currentUser._id));
            let buttonsHTML = '';
            if (isOwner) {
                buttonsHTML = `
                    <div class="note-actions">
                        <button class="note-delete-btn" data-note-id="${id}" type="button">Delete</button>
                    </div>
                `
            }

            return `
                <div class="note" data-note-id="${id}">
                    <p><strong>${authorName}:</strong> <span class="note-body">${body}</span></p>
                    ${buttonsHTML}
                </div>
            `;
        }).join('');

        list.querySelectorAll('.note-delete-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();

                const noteId = btn.getAttribute('data-note-id');
                const ok = confirm("Delete this note?");
                if (!ok) return;

                try {
                    await deleteNote(letterId, noteId);
                    populateComments(letterId);
                } catch (err) {
                    console.error('note delete failed', err);
                    alert('Delete note failed');
                }
            });
        });
    } catch (err) {
        console.error('failed to load comments', err);
    }
}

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
        displayName.textContent = `Hi, ${currentUser.displayName}!`;
    } else {
        displayName.textContent = '';
    }
}

function showLetters(letterGrid, letters, viewType) {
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
        const isOwner = currentUser && (String(letter.authorId) === String(currentUser._id));

        let buttonsHTML = '';
        if (isOwner) {
            if (viewType === 'drafts') {
                buttonsHTML = `
                    <div class="letter-actions">
                        <button class="edit-btn" data-id="${id}" type="button">Edit</button>
                        <button class="post-btn" data-id="${id}" type="button">Post</button>
                        <button class="delete-btn" data-id="${id}" type="button">Delete</button>
                    </div>
                `;
            } else {
                buttonsHTML = `
                    <div class="letter-actions">
                        <button class="edit-btn" data-id="${id}" type="button">Edit</button>
                        <button class="delete-btn" data-id="${id}" type="button">Delete</button>
                    </div>
                `;
            }
        }

        return `
            <div class="letter-card" data-id="${id}">
                <div class="letter-thumbnail">
                    <div>
                        <div class="letter-title">${title}</div>
                        <div class="letter-preview">${body}</div>
                        ${buttonsHTML}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    letterGrid.querySelectorAll('.letter-card').forEach(card => {
        card.addEventListener('click', () => {
            const id = card.getAttribute('data-id');
            openCommentModal(id);
        });
    });

    // event listener for editing a letter
    letterGrid.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const id = btn.getAttribute('data-id');

            const newTitle = prompt("New title (leave blank to keep current):");
            const newBody = prompt("New body (leave blank to keep current):");

            const updates = {};
            if (newTitle !== null && newTitle !== '') updates.title = newTitle;
            if (newBody !== null && newBody !== '') updates.body = newBody;

            if (Object.keys(updates).length === 0) {
                return
            }

            try {
                await editLetter(id, updates);
                window.dispatchEvent(new Event('letters:changed'));
            } catch (err) {
                console.error('edit failed', err);
                alert('Edit failed');
            }
        });
    });

    // event listener for deleting letters
    letterGrid.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const id = btn.getAttribute('data-id');

            const ok = confirm("Delete this letter?");
            if (!ok) return;

            try {
                await deleteLetter(id);
                window.dispatchEvent(new Event('letters:changed'));
            } catch (err) {
                console.error('delete failed', err);
                alert('Delete failed');
            }
        });
    });

    // event listener for posting draft
    letterGrid.querySelectorAll('.post-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
        e.stopPropagation();

        const id = btn.getAttribute('data-id');
        const ok = confirm("Post this letter publicly?");
        if (!ok) return;

        try {
            await publishLetter(id);
            window.dispatchEvent(new Event('letters:changed'));
        } catch (err) {
            console.error('publish failed', err);
            alert('Post failed');
        }
    });
});
}

// note to self: this aint showing for some reason,.,..hmmmmmmmm need to debug
async function loadPublicLetters() {
    try {
        const letters = await fetchJSON('/api/letters');
        showLetters(publicLetters, letters, 'public')
    } catch (err) {
        console.log(err);
        showLetters(publicLetters, [], 'public')
    }
}

async function loadMyPosts() {
    if (!currentUser) {
        return;
    }

    try {
        const letters = await fetchJSON('/api/letters/myPosts');
        showLetters(myPosts, letters, 'posts')
    } catch (err) {
        console.log(err);
        showLetters(myPosts, [], 'posts')
    }
}

async function loadMyDrafts() {
    if (!currentUser) {
        return;
    }

    try {
        const letters = await fetchJSON('/api/letters/myDrafts');
        showLetters(myDrafts, letters, 'drafts')
    } catch (err) {
        console.log(err);
        showLetters(myDrafts, [], 'drafts')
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

const modalClose = document.getElementById('comment-modal-close');
modalClose.addEventListener('click', closeCommentModal);
const commentSubmit = document.getElementById('comment-submit');
commentSubmit.addEventListener('click', async () => {
    if (!currentUser || !currentLetterId) return;
    const bodyEl = document.getElementById('comment-body');
    const body = bodyEl.value.trim();
    if (!body) return;
    try {
        await postComment(currentLetterId, body);
        bodyEl.value = '';
        populateComments(currentLetterId);
        window.dispatchEvent(new Event('letters:changed'));
    } catch (err) {
        console.error('failed to post comment', err);
    }
});

const commentModal = document.getElementById('comment-modal');
commentModal.addEventListener('click', (e) => {
    if (e.target === commentModal) {
        closeCommentModal();
    }
});

checkAuth();
