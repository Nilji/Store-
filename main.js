
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-app.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-auth.js";
import { getFirestore, doc, setDoc, addDoc, collection, query, where, orderBy, onSnapshot, serverTimestamp, updateDoc, getDoc, getDocs } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCs5zDahB7smiuTCslX5kM-NsQh7rwK02E",
    authDomain: "shreeram-da99b.firebaseapp.com",
    projectId: "shreeram-da99b",
    storageBucket: "shreeram-da99b.firebasestorage.app",
    messagingSenderId: "756567249008",
    appId: "1:756567249008:web:f11c25230dcb6b170224b5",
    measurementId: "G-5LZKNFPPT3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const ADMIN_EMAIL = "rijanjoshi66@gmail.com";

// DOM Elements
const authModal = document.getElementById('auth-modal');
const appContainer = document.getElementById('app');
const loginContainer = document.getElementById('login-container');
const signupContainer = document.getElementById('signup-container');
const signupLink = document.getElementById('signup-link');
const loginLink = document.getElementById('login-link');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const loginGoogleBtn = document.getElementById('login-google-btn');
const signupGoogleBtn = document.getElementById('signup-google-btn');
const adminAccessBtn = document.getElementById('admin-access-btn');
const profileBtn = document.getElementById('profile-btn');
const viewAccountBtn = document.getElementById('view-account-btn');
const logoutBtn = document.getElementById('logout-btn');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileNav = document.querySelector('.mobile-nav');
const closeDrawerBtn = document.getElementById('close-drawer');
const drawerOverlay = document.getElementById('drawer-overlay');
const navLinks = document.querySelectorAll('.nav-link');

// Support form elements
const supportForm = document.getElementById('support-form');
const supportTitle = document.getElementById('support-title');
const supportProblem = document.getElementById('support-problem');
const userTicketsList = document.getElementById('user-tickets-list');

// --- Authentication Logic ---
onAuthStateChanged(auth, user => {
    if (user) {
        // User is logged in
        authModal.classList.remove('show');
        appContainer.style.display = 'block';

        if (user.email === ADMIN_EMAIL) {
            adminAccessBtn.style.display = 'block';
        }
        
        // Show profile and view account buttons
        profileBtn.style.display = 'block';
        viewAccountBtn.style.display = 'block';
        
        // Load user tickets, live chats, and all users
        // Delay slightly to ensure DOM is ready
        setTimeout(() => {
            loadUserTickets(user.uid);
            loadUserLiveChats(user.uid);
            loadAllUsers();
        }, 100);
    } else {
        // User is logged out
        authModal.classList.add('show');
        appContainer.style.display = 'none';
        adminAccessBtn.style.display = 'none';
        profileBtn.style.display = 'none';
        viewAccountBtn.style.display = 'none';
    }
});

// --- Form Submissions ---
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    // Validate inputs
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }

    signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            showNotification("Logged in successfully!");
        })
        .catch((error) => {
            console.error('Login error:', error);
            let errorMessage = 'Login failed. Please try again.';
            
            switch(error.code) {
                case 'auth/invalid-email':
                    errorMessage = 'Invalid email address format';
                    break;
                case 'auth/user-disabled':
                    errorMessage = 'This account has been disabled';
                    break;
                case 'auth/user-not-found':
                    errorMessage = 'No account found with this email';
                    break;
                case 'auth/wrong-password':
                    errorMessage = 'Incorrect password. Please try again';
                    break;
                case 'auth/invalid-credential':
                    errorMessage = 'Invalid email or password';
                    break;
                case 'auth/too-many-requests':
                    errorMessage = 'Too many failed attempts. Please try again later';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Please check your connection';
                    break;
                default:
                    errorMessage = error.message;
            }
            
            showNotification(errorMessage, 'error');
        });
});

signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    // Validate inputs
    if (!name || !email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    if (name.trim().length < 2) {
        showNotification('Name must be at least 2 characters long', 'error');
        return;
    }

    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }

    if (password.length < 6) {
        showNotification('Password must be at least 6 characters long', 'error');
        return;
    }

    createUserWithEmailAndPassword(auth, email, password)
        .then(async (userCredential) => {
            const user = userCredential.user;
            console.log('User created:', user.uid);
            // Store user info in Firestore
            try {
                await setDoc(doc(db, "users", user.uid), {
                    name: name,
                    email: user.email,
                    isBanned: false,
                    createdAt: new Date().toISOString()
                });
                console.log('User data saved to Firestore successfully');
                showNotification("Account created successfully!");
            } catch (firestoreError) {
                console.error('Error saving to Firestore:', firestoreError);
                showNotification("Account created but profile save failed", 'error');
            }
        })
        .catch((error) => {
            console.error('Signup error:', error);
            let errorMessage = 'Registration failed. Please try again.';
            
            switch(error.code) {
                case 'auth/email-already-in-use':
                    errorMessage = 'This email is already registered. Please login instead';
                    break;
                case 'auth/invalid-email':
                    errorMessage = 'Invalid email address format';
                    break;
                case 'auth/operation-not-allowed':
                    errorMessage = 'Email/password accounts are not enabled';
                    break;
                case 'auth/weak-password':
                    errorMessage = 'Password is too weak. Use at least 6 characters';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Please check your connection';
                    break;
                default:
                    errorMessage = error.message;
            }
            
            showNotification(errorMessage, 'error');
        });
});

const handleGoogleSignIn = () => {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider)
        .then(async (result) => {
            const user = result.user;
            console.log('Google sign-in successful:', user.uid);
            try {
                await setDoc(doc(db, "users", user.uid), {
                    name: user.displayName,
                    email: user.email,
                    isBanned: false,
                    createdAt: new Date().toISOString()
                }, { merge: true }); // Merge to avoid overwriting existing data
                console.log('User data saved to Firestore successfully');
                showNotification(`Signed in as ${user.displayName}!`);
            } catch (firestoreError) {
                console.error('Error saving to Firestore:', firestoreError);
                showNotification('Sign in successful but profile save failed', 'error');
            }
        }).catch((error) => {
            console.error('Google sign-in error:', error);
            let errorMessage = 'Google sign-in failed. Please try again.';
            
            switch(error.code) {
                case 'auth/popup-closed-by-user':
                    errorMessage = 'Sign-in cancelled. Please try again';
                    break;
                case 'auth/popup-blocked':
                    errorMessage = 'Popup blocked. Please allow popups for this site';
                    break;
                case 'auth/cancelled-popup-request':
                    errorMessage = 'Sign-in cancelled';
                    break;
                case 'auth/account-exists-with-different-credential':
                    errorMessage = 'An account already exists with this email using a different sign-in method';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Please check your connection';
                    break;
                default:
                    errorMessage = error.message;
            }
            
            showNotification(errorMessage, 'error');
        });
};

loginGoogleBtn.addEventListener('click', handleGoogleSignIn);
signupGoogleBtn.addEventListener('click', handleGoogleSignIn);

// --- UI & Navigation ---
signupLink.addEventListener('click', (e) => {
    e.preventDefault();
    loginContainer.style.display = 'none';
    signupContainer.style.display = 'block';
});

loginLink.addEventListener('click', (e) => {
    e.preventDefault();
    signupContainer.style.display = 'none';
    loginContainer.style.display = 'block';
});

mobileMenuBtn.addEventListener('click', () => {
    mobileNav.classList.add('active');
    drawerOverlay.classList.add('active');
});

closeDrawerBtn.addEventListener('click', () => {
    mobileNav.classList.remove('active');
    drawerOverlay.classList.remove('active');
});

drawerOverlay.addEventListener('click', () => {
    mobileNav.classList.remove('active');
    drawerOverlay.classList.remove('active');
});

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href').substring(1);
        
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        const targetPage = document.getElementById(targetId);
        targetPage.classList.add('active');
        
        document.querySelectorAll('.nav-link').forEach(nav => nav.classList.remove('active'));
        link.classList.add('active');

        // Close mobile menu
        mobileNav.classList.remove('active');
        drawerOverlay.classList.remove('active');
        
        // Reload data when switching to support tab
        if (targetId === 'support') {
            const user = auth.currentUser;
            if (user) {
                loadUserTickets(user.uid);
            }
        }
    });
});

// --- Admin Button ---
adminAccessBtn.addEventListener('click', () => {
    window.open('admin.html', '_blank');
});

// --- Profile Button ---
profileBtn.addEventListener('click', () => {
    window.location.href = 'account.html';
});

// --- Logout Button ---
logoutBtn.addEventListener('click', async () => {
    try {
        await signOut(auth);
        showNotification('Logged out successfully!');
        // Reset to login view
        signupContainer.style.display = 'none';
        loginContainer.style.display = 'block';
    } catch (error) {
        showNotification('Error logging out: ' + error.message, 'error');
        console.error('Logout error:', error);
    }
});

// --- Helper Functions ---
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showNotification(message, type = 'success') {
    const container = document.getElementById('notification-container');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    container.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('show');
    }, 100);

    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if(container.contains(notification)){
                container.removeChild(notification);
            }
        }, 500);
    }, 3000);
}

// --- Support Ticket Functions ---
supportForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const user = auth.currentUser;
    if (!user) {
        showNotification('Please login first', 'error');
        return;
    }
    
    const title = supportTitle.value.trim();
    const problem = supportProblem.value.trim();
    
    if (!title || !problem) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    try {
        // Get user name from Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        const userName = userDoc.exists() ? userDoc.data().name : user.displayName || 'Unknown User';
        
        // Generate random 10-digit ticket number
        const ticketNumber = Math.floor(1000000000 + Math.random() * 9000000000).toString();
        
        await addDoc(collection(db, 'supportTickets'), {
            userId: user.uid,
            userName: userName,
            userEmail: user.email,
            title: title,
            problem: problem,
            ticketNumber: ticketNumber,
            status: 'pending',
            notified: false,
            notificationRead: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
        
        showNotification('Support ticket submitted successfully!');
        supportTitle.value = '';
        supportProblem.value = '';
    } catch (error) {
        console.error('Error submitting ticket:', error);
        showNotification('Error submitting ticket. Please try again.', 'error');
    }
});

function loadUserTickets(userId) {
    if (!userTicketsList) {
        console.error('userTicketsList element not found');
        return;
    }
    
    userTicketsList.innerHTML = '<p style="text-align: center; padding: 20px;">Loading tickets...</p>';
    
    // Try the full query first
    loadUserTicketsWithQuery(userId, true);
}

function loadUserTicketsWithQuery(userId, useOrderBy = true) {
    const ticketsRef = collection(db, 'supportTickets');
    let q;
    
    if (useOrderBy) {
        q = query(ticketsRef, where('userId', '==', userId), orderBy('createdAt', 'desc'));
    } else {
        q = query(ticketsRef, where('userId', '==', userId));
    }
    
    onSnapshot(q, (snapshot) => {
        userTicketsList.innerHTML = '';
        
        if (snapshot.empty) {
            userTicketsList.innerHTML = '<p style="text-align: center; padding: 40px; color: #999; font-size: 1.1em;">No tickets are created</p>';
            return;
        }
        
        // Convert snapshot to array and sort by createdAt if not using orderBy
        let tickets = [];
        snapshot.forEach((docSnap) => {
            const ticket = docSnap.data();
            ticket.id = docSnap.id;
            tickets.push(ticket);
        });
        
        // If not using orderBy, sort manually
        if (!useOrderBy) {
            tickets.sort((a, b) => {
                const dateA = a.createdAt?.toDate() || new Date(0);
                const dateB = b.createdAt?.toDate() || new Date(0);
                return dateB - dateA;
            });
        }
        
        tickets.forEach((ticket) => {
            const ticketItem = createUserTicketElement(ticket);
            userTicketsList.appendChild(ticketItem);
        });
    }, (error) => {
        console.error('Error loading tickets:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        
        // If the error is due to missing index and we were using orderBy, try without orderBy
        if (error.code === 'failed-precondition' && useOrderBy) {
            console.log('Trying query without orderBy...');
            loadUserTicketsWithQuery(userId, false);
            return;
        }
        
        let errorMessage = 'Error loading tickets. Please try refreshing the page.';
        if (error.code === 'failed-precondition') {
            errorMessage = 'Missing index. Please refresh the page to create the required index.';
        } else if (error.code === 'permission-denied') {
            errorMessage = 'Permission denied. Please try logging out and back in.';
        }
        
        userTicketsList.innerHTML = `<p style="color: red; text-align: center;">${errorMessage}</p>`;
    });
}

function createUserTicketElement(ticket) {
    const div = document.createElement('div');
    div.className = 'user-ticket-item';
    
    const statusClass = ticket.status === 'pending' ? 'status-pending' : 
                       ticket.status === 'under-review' ? 'status-review' : 'status-live';
    
    const hasNotification = ticket.notified && !ticket.notificationRead;
    
    let statusText = '';
    if (ticket.status === 'live-chat' && ticket.liveChatInitiator) {
        statusText = `<div class="live-chat-info">
            <span class="notification-dot-red ${hasNotification ? 'blink' : ''}"></span>
            Live Chat with ${ticket.liveChatInitiator}
        </div>`;
    } else {
        statusText = `<div class="ticket-status ${statusClass}">${ticket.status.replace('-', ' ').toUpperCase()}</div>`;
    }
    
    div.innerHTML = `
        <div class="ticket-header">
            <strong>${ticket.title}</strong>
            <span class="ticket-number">#${ticket.ticketNumber}</span>
        </div>
        <div class="ticket-problem-text">${ticket.problem}</div>
        ${statusText}
        <div class="ticket-date">${ticket.createdAt ? new Date(ticket.createdAt.toDate()).toLocaleString() : 'Just now'}</div>
    `;
    
    return div;
}

// Load User Live Chats
let liveChatUnsubscribe = null;

function loadUserLiveChats(userId) {
    const liveChatContainer = document.getElementById('live-chat-container');
    if (!liveChatContainer) return;
    
    liveChatContainer.innerHTML = '<p style="text-align: center; padding: 20px;">Loading chats...</p>';
    
    const chatsRef = collection(db, 'liveChats');
    const q = query(chatsRef, where('userId', '==', userId));
    
    if (liveChatUnsubscribe) {
        liveChatUnsubscribe();
    }
    
    liveChatUnsubscribe = onSnapshot(q, (snapshot) => {
        liveChatContainer.innerHTML = '';
        
        if (snapshot.empty) {
            liveChatContainer.innerHTML = '<p style="text-align: center; padding: 40px; color: #999;">No active live chat sessions. Admin will initiate a chat when needed.</p>';
            
            // Hide notification dot
            updateLiveChatNotification(false);
            return;
        }
        
        snapshot.forEach((docSnap) => {
            const chat = docSnap.data();
            const chatElement = createLiveChatElement(docSnap.id, chat);
            liveChatContainer.appendChild(chatElement);
            
            // Show notification if unread
            if (chat.unreadByUser) {
                updateLiveChatNotification(true);
            }
        });
    }, (error) => {
        console.error('Error loading live chats:', error);
        liveChatContainer.innerHTML = '<p style="color: red; text-align: center;">Error loading chats</p>';
    });
}

function createLiveChatElement(chatId, chat) {
    const div = document.createElement('div');
    div.className = 'live-chat-card';
    div.dataset.chatid = chatId;
    
    // Build admin name with role if exists
    let adminDisplay = chat.adminName || 'Admin';
    
    // Show red notification if unread
    const notificationDot = chat.unreadByUser ? '<span class="live-chat-notification blink"></span>' : '';
    
    div.innerHTML = `
        <div class="chat-card-header">
            <div class="chat-admin-info">
                <strong>${adminDisplay}</strong>
                ${notificationDot}
            </div>
        </div>
        <div class="chat-last-message">
            ${chat.lastMessage ? `<p>${chat.lastMessage}</p>` : '<p style="color: #999;">No messages yet</p>'}
        </div>
        <div class="chat-time">${chat.updatedAt ? new Date(chat.updatedAt.toDate()).toLocaleString() : 'Just now'}</div>
        <button class="view-chat-btn" data-chatid="${chatId}">Open Chat</button>
    `;
    
    return div;
}

// Update live chat notification
function updateLiveChatNotification(show) {
    const liveChatLink = document.querySelector('a[href="#live-chat"]');
    if (!liveChatLink) return;
    
    let notificationDot = liveChatLink.querySelector('.nav-notification');
    
    if (show && !notificationDot) {
        notificationDot = document.createElement('span');
        notificationDot.className = 'nav-notification blink';
        liveChatLink.appendChild(notificationDot);
    } else if (!show && notificationDot) {
        notificationDot.remove();
    }
}

// Handle chat view button clicks
document.addEventListener('click', async (e) => {
    if (e.target.classList.contains('view-chat-btn')) {
        const chatId = e.target.dataset.chatid;
        await openUserChat(chatId);
    }
});

let userChatUnsubscribe = null;
let currentUserChatId = null;

async function openUserChat(chatId) {
    try {
        currentUserChatId = chatId;
        
        // Mark as read
        await updateDoc(doc(db, 'liveChats', chatId), {
            unreadByUser: false
        });
        
        // Get chat data
        const chatSnap = await getDoc(doc(db, 'liveChats', chatId));
        const chatData = chatSnap.data();
        
        // Create chat modal (we'll add this to HTML next)
        showUserChatModal(chatData);
        
        // Load messages
        loadUserChatMessages(chatId);
        
    } catch (error) {
        console.error('Error opening chat:', error);
        alert('Error opening chat');
    }
}

function showUserChatModal(chatData) {
    // Check if modal exists, if not create it
    let modal = document.getElementById('user-chat-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'user-chat-modal';
        modal.className = 'chat-modal';
        modal.innerHTML = `
            <div class="chat-modal-content">
                <div class="chat-modal-header">
                    <h3 id="user-chat-admin-name">Chat with Admin</h3>
                    <button class="close-chat-modal" id="close-user-chat-modal">&times;</button>
                </div>
                <div class="user-chat-messages" id="user-chat-messages"></div>
                <div class="user-chat-input-container">
                    <input type="text" id="user-chat-input" placeholder="Type a message..." maxlength="500">
                    <button id="user-send-message-btn">Send</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        
        // Add event listeners
        document.getElementById('close-user-chat-modal').addEventListener('click', () => {
            modal.style.display = 'none';
            if (userChatUnsubscribe) {
                userChatUnsubscribe();
            }
            currentUserChatId = null;
        });
        
        document.getElementById('user-send-message-btn').addEventListener('click', () => {
            sendUserMessage();
        });
        
        document.getElementById('user-chat-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendUserMessage();
            }
        });
    }
    
    // Update header
    document.getElementById('user-chat-admin-name').textContent = `Chat with ${chatData.adminName || 'Admin'}`;
    
    // Show modal
    modal.style.display = 'flex';
}

function loadUserChatMessages(chatId) {
    const messagesContainer = document.getElementById('user-chat-messages');
    messagesContainer.innerHTML = '<p style="text-align: center; padding: 20px;">Loading messages...</p>';
    
    const messagesRef = collection(db, 'liveChats', chatId, 'messages');
    const q = query(messagesRef, orderBy('timestamp', 'asc'));
    
    if (userChatUnsubscribe) {
        userChatUnsubscribe();
    }
    
    userChatUnsubscribe = onSnapshot(q, (snapshot) => {
        messagesContainer.innerHTML = '';
        
        if (snapshot.empty) {
            messagesContainer.innerHTML = '<p style="text-align: center; padding: 20px; color: #999;">No messages yet</p>';
            return;
        }
        
        snapshot.forEach((docSnap) => {
            const message = docSnap.data();
            const messageDiv = document.createElement('div');
            messageDiv.className = `user-chat-message ${message.sender === 'user' ? 'user-sent' : 'admin-sent'}`;
            
            const timestamp = message.timestamp ? new Date(message.timestamp.toDate()).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '';
            
            messageDiv.innerHTML = `
                <div class="message-sender-name">${message.senderName}</div>
                <div class="message-text">${message.message}</div>
                <div class="message-timestamp">${timestamp}</div>
            `;
            
            messagesContainer.appendChild(messageDiv);
        });
        
        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    });
}

async function sendUserMessage() {
    const input = document.getElementById('user-chat-input');
    const message = input.value.trim();
    
    if (!message || !currentUserChatId) return;
    
    try {
        const user = auth.currentUser;
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        const userName = userDoc.exists() ? userDoc.data().name : 'User';
        
        const messagesRef = collection(db, 'liveChats', currentUserChatId, 'messages');
        
        await addDoc(messagesRef, {
            sender: 'user',
            senderName: userName,
            message: message,
            timestamp: serverTimestamp()
        });
        
        // Update chat with last message
        await updateDoc(doc(db, 'liveChats', currentUserChatId), {
            updatedAt: serverTimestamp(),
            lastMessage: message
        });
        
        input.value = '';
    } catch (error) {
        console.error('Error sending message:', error);
        alert('Error sending message');
    }
}

// ===== TOTAL USERS FUNCTIONALITY =====

// Load all users
async function loadAllUsers() {
    const totalUsersContainer = document.getElementById('total-users-container');
    if (!totalUsersContainer) return;
    
    try {
        totalUsersContainer.innerHTML = '<p style="text-align: center; padding: 20px;">Loading users...</p>';
        
        const usersCol = collection(db, 'users');
        const userSnapshot = await getDocs(usersCol);
        const users = userSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        
        totalUsersContainer.innerHTML = '';
        
        if (users.length === 0) {
            totalUsersContainer.innerHTML = '<p style="text-align: center; padding: 40px; color: #999;">No users found</p>';
            return;
        }
        
        users.forEach(user => {
            const userElement = createUserListItem(user);
            totalUsersContainer.appendChild(userElement);
        });
        
    } catch (error) {
        console.error('Error loading users:', error);
        totalUsersContainer.innerHTML = '<p style="color: red; text-align: center;">Error loading users</p>';
    }
}

function createUserListItem(user) {
    const div = document.createElement('div');
    div.className = 'user-list-item';
    
    const isAdmin = user.email === ADMIN_EMAIL;
    const initial = user.name ? user.name.charAt(0).toUpperCase() : 'U';
    
    // Build role display
    let roleDisplay = '';
    if (user.role && (user.role.emoji || user.role.name)) {
        const position = user.role.position || 'left';
        const background = user.role.background || 'gradient';
        const bgColor = user.role.bgColor || '#6a11cb';
        const emojiClass = user.role.emojiType ? user.role.emojiType : '';
        const iconSpan = user.role.emoji ? `<span class="preview-emoji icon-svg ${emojiClass}" style="width: 16px; height: 16px;">${user.role.emoji}</span>` : '';
        const roleText = user.role.name ? user.role.name : '';
        
        let bgStyle = '';
        if (background === 'none') {
            bgStyle = 'background: transparent; color: #333; border: 2px solid #6a11cb;';
        } else if (background === 'custom') {
            bgStyle = `background: ${bgColor}; color: white;`;
        } else {
            bgStyle = 'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;';
        }
        
        if (iconSpan || roleText) {
            const content = position === 'left' ? `${iconSpan}${roleText}` : `${roleText}${iconSpan}`;
            roleDisplay = `<span style="display: inline-flex; align-items: center; gap: 6px; ${bgStyle} padding: 4px 10px; border-radius: 12px; font-size: 0.8em; font-weight: 600; margin-left: 8px;">${content}</span>`;
        }
    }
    
    const memberSince = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Recently';
    
    div.innerHTML = `
        <div class="user-list-info">
            <div class="user-list-avatar">${initial}</div>
            <div class="user-list-details">
                <h4>
                    ${user.name || 'Unknown User'}
                    ${roleDisplay}
                    ${isAdmin ? '<span style="background: linear-gradient(135deg, #ffd700, #ffed4e); color: #302b63; padding: 4px 10px; border-radius: 12px; font-size: 0.75em; font-weight: 700; margin-left: 8px;">ADMIN</span>' : ''}
                </h4>
                <p>Member since ${memberSince}</p>
            </div>
        </div>
        <button class="view-user-btn" data-userid="${user.id}">View Profile</button>
    `;
    
    return div;
}

// View button click handler
document.addEventListener('click', async (e) => {
    if (e.target.classList.contains('view-user-btn')) {
        const userId = e.target.dataset.userid;
        await openVIPProfile(userId);
    }
});

// View Account button (top right)
viewAccountBtn?.addEventListener('click', async () => {
    const user = auth.currentUser;
    if (user) {
        await openVIPProfile(user.uid, true);
    }
});

// VIP Profile Functions
const vipProfileModal = document.getElementById('vip-profile-modal');
const closeVIPProfileBtn = document.getElementById('close-vip-profile');
const vipAvatarCircle = document.getElementById('vip-avatar-circle');
const vipAvatarInitial = document.getElementById('vip-avatar-initial');
const vipAdminBadge = document.getElementById('vip-admin-badge');
const vipProfileName = document.getElementById('vip-profile-name');
const vipProfileRole = document.getElementById('vip-profile-role');
const vipProfileEmail = document.getElementById('vip-profile-email');
const vipMemberSince = document.getElementById('vip-member-since');
const vipUserId = document.getElementById('vip-user-id');
const vipAccountStatus = document.getElementById('vip-account-status');
const vipEditSection = document.getElementById('vip-edit-section');
const vipEditNameInput = document.getElementById('vip-edit-name-input');
const vipSaveNameBtn = document.getElementById('vip-save-name-btn');
const vipEditCooldown = document.getElementById('vip-edit-cooldown');

let currentVIPUserId = null;
let isViewingOwnProfile = false;

// Mask email
function maskEmailAddress(email) {
    if (!email) return 'N/A';
    const [username, domain] = email.split('@');
    if (username.length <= 3) {
        return `${username[0]}***@${domain}`;
    }
    const visibleStart = username.substring(0, 3);
    const visibleEnd = username.substring(username.length - 2);
    return `${visibleStart}${'*'.repeat(username.length - 5)}${visibleEnd}@${domain}`;
}

async function openVIPProfile(userId, isOwnProfile = false) {
    try {
        currentVIPUserId = userId;
        isViewingOwnProfile = isOwnProfile;
        
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (!userDoc.exists()) {
            alert('User not found');
            return;
        }
        
        const userData = userDoc.data();
        const currentUser = auth.currentUser;
        const isAdmin = userData.email === ADMIN_EMAIL;
        const isCurrentUserAdmin = currentUser.email === ADMIN_EMAIL;
        
        // Set avatar
        const initial = userData.name ? userData.name.charAt(0).toUpperCase() : 'U';
        vipAvatarInitial.textContent = initial;
        
        // Admin styling
        const vipContainer = vipProfileModal.querySelector('.vip-profile-container');
        if (isAdmin) {
            vipAvatarCircle.classList.add('admin-avatar');
            vipContainer.classList.add('admin-vip');
            
            // Add admin verified badge
            vipAdminBadge.innerHTML = `
                <div class="admin-verified-badge" style="width: 40px; height: 40px; background: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; position: absolute; bottom: 0; right: 0; box-shadow: 0 4px 12px rgba(0,0,0,0.2);">
                    <svg viewBox="0 0 24 24" fill="none" style="width: 30px; height: 30px;">
                        <path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484z" fill="#1DA1F2"/>
                        <path d="M9.09 12.59l2.5 2.5 5-6" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
            `;
        } else {
            vipAvatarCircle.classList.remove('admin-avatar');
            vipContainer.classList.remove('admin-vip');
            vipAdminBadge.innerHTML = '';
        }
        
        // Set profile info
        vipProfileName.textContent = userData.name || 'Unknown User';
        vipProfileEmail.textContent = maskEmailAddress(userData.email);
        
        // Display role
        if (userData.role && (userData.role.emoji || userData.role.name)) {
            const position = userData.role.position || 'left';
            const background = userData.role.background || 'gradient';
            const bgColor = userData.role.bgColor || '#6a11cb';
            const emojiClass = userData.role.emojiType ? userData.role.emojiType : '';
            const iconSpan = userData.role.emoji ? `<span class="preview-emoji icon-svg ${emojiClass}" style="width: 20px; height: 20px;">${userData.role.emoji}</span>` : '';
            const roleText = userData.role.name ? userData.role.name : '';
            
            let bgStyle = '';
            if (background === 'none') {
                bgStyle = 'background: transparent; color: #333; border: 2px solid #6a11cb;';
            } else if (background === 'custom') {
                bgStyle = `background: ${bgColor}; color: white;`;
            } else {
                bgStyle = 'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;';
            }
            
            if (iconSpan || roleText) {
                const content = position === 'left' ? `${iconSpan}${roleText}` : `${roleText}${iconSpan}`;
                vipProfileRole.innerHTML = `<span style="display: inline-flex; align-items: center; gap: 6px; ${bgStyle} padding: 5px 12px; border-radius: 15px; font-size: 0.85em; font-weight: 600;">${content}</span>`;
            }
        } else {
            vipProfileRole.innerHTML = '';
        }
        
        // Set details
        const createdDate = userData.createdAt ? new Date(userData.createdAt) : new Date();
        vipMemberSince.textContent = createdDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        vipUserId.textContent = userId;
        vipAccountStatus.textContent = userData.isBanned ? 'Banned' : 'Active';
        vipAccountStatus.className = userData.isBanned ? 'status-banned' : 'status-active';
        
        // Show edit section only for own profile
        if (isOwnProfile) {
            vipEditSection.style.display = 'block';
            vipEditNameInput.value = userData.name || '';
            
            // Check edit cooldown (7 days for non-admin)
            if (!isCurrentUserAdmin) {
                const lastNameEdit = userData.lastNameEdit ? new Date(userData.lastNameEdit) : null;
                if (lastNameEdit) {
                    const daysSinceEdit = (new Date() - lastNameEdit) / (1000 * 60 * 60 * 24);
                    if (daysSinceEdit < 7) {
                        const daysRemaining = Math.ceil(7 - daysSinceEdit);
                        vipSaveNameBtn.disabled = true;
                        vipEditCooldown.style.display = 'block';
                        vipEditCooldown.textContent = `You can edit your name again in ${daysRemaining} day(s)`;
                    } else {
                        vipSaveNameBtn.disabled = false;
                        vipEditCooldown.style.display = 'none';
                    }
                } else {
                    vipSaveNameBtn.disabled = false;
                    vipEditCooldown.style.display = 'none';
                }
            } else {
                // Admin has no cooldown
                vipSaveNameBtn.disabled = false;
                vipEditCooldown.style.display = 'none';
            }
        } else {
            vipEditSection.style.display = 'none';
        }
        
        // Show modal
        vipProfileModal.style.display = 'flex';
        
    } catch (error) {
        console.error('Error loading VIP profile:', error);
        alert('Error loading profile: ' + error.message);
    }
}

// Close VIP profile
closeVIPProfileBtn?.addEventListener('click', () => {
    vipProfileModal.style.display = 'none';
    currentVIPUserId = null;
    isViewingOwnProfile = false;
});

// Close on overlay click
vipProfileModal?.addEventListener('click', (e) => {
    if (e.target === vipProfileModal || e.target.classList.contains('vip-profile-overlay')) {
        vipProfileModal.style.display = 'none';
        currentVIPUserId = null;
        isViewingOwnProfile = false;
    }
});

// Save name from VIP profile
vipSaveNameBtn?.addEventListener('click', async () => {
    const newName = vipEditNameInput.value.trim();
    
    if (!newName) {
        alert('Please enter a name');
        return;
    }
    
    if (!currentVIPUserId) return;
    
    try {
        const currentUser = auth.currentUser;
        const isAdmin = currentUser.email === ADMIN_EMAIL;
        
        const updateData = {
            name: newName
        };
        
        // Only set lastNameEdit for non-admin
        if (!isAdmin) {
            updateData.lastNameEdit = new Date().toISOString();
        }
        
        await updateDoc(doc(db, 'users', currentVIPUserId), updateData);
        
        alert('Name updated successfully!');
        vipProfileModal.style.display = 'none';
        
        // Reload users list
        loadAllUsers();
        
    } catch (error) {
        console.error('Error updating name:', error);
        alert('Error updating name: ' + error.message);
    }
});
