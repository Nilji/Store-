
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-auth.js";
import { getFirestore, collection, getDocs, doc, getDoc, setDoc, updateDoc, deleteDoc, addDoc, query, where, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyCs5zDahB7smiuTCslX5kM-NsQh7rwK02E",
    authDomain: "shreeram-da99b.firebaseapp.com",
    projectId: "shreeram-da99b",
    storageBucket: "shreeram-da99b.firebasestorage.app",
    messagingSenderId: "756567249008",
    appId: "1:756567249008:web:f11c25230dcb6b170224b5",
    measurementId: "G-5LZKNFPPT3"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const ADMIN_EMAIL = "rijanjoshi66@gmail.com";

const unauthorizedDiv = document.getElementById('unauthorized-access');
const adminDashboardDiv = document.getElementById('admin-dashboard');
const userListDiv = document.getElementById('user-list');
const adminLogoutBtn = document.getElementById('admin-logout-btn');
const navItems = document.querySelectorAll('.nav-item');
const tabContents = document.querySelectorAll('.tab-content');

// Role Modal Elements
const roleModal = document.getElementById('role-modal');
const closeRoleModal = document.getElementById('close-role-modal');
const roleNameInput = document.getElementById('role-name-input');
const emojiGrid = document.getElementById('emoji-grid');
const rolePreview = document.getElementById('role-preview');
const modalUserName = document.getElementById('modal-user-name');
const saveRoleBtn = document.getElementById('save-role-btn');
const cancelRoleBtn = document.getElementById('cancel-role-btn');
const removeRoleBtn = document.getElementById('remove-role-btn');
const positionBtns = document.querySelectorAll('.position-btn');
const bgBtns = document.querySelectorAll('.bg-btn');
const bgColorPicker = document.getElementById('bg-color-picker');

// Edit Name Modal Elements
const editNameModal = document.getElementById('edit-name-modal');
const closeEditNameModal = document.getElementById('close-edit-name-modal');
const editUserNameInput = document.getElementById('edit-user-name-input');
const saveEditNameBtn = document.getElementById('save-edit-name-btn');

// Chat Modal Elements
const liveChatModal = document.getElementById('live-chat-modal');
const closeChatModal = document.getElementById('close-chat-modal');
const chatUserName = document.getElementById('chat-user-name');
const chatUserRole = document.getElementById('chat-user-role');
const chatMessagesContainer = document.getElementById('chat-messages-container');
const chatMessageInput = document.getElementById('chat-message-input');
const sendMessageBtn = document.getElementById('send-message-btn');
const deleteChatBtn = document.getElementById('delete-chat-btn');

// User Select Modal Elements
const userSelectModal = document.getElementById('user-select-modal');
const closeUserSelectModal = document.getElementById('close-user-select-modal');
const userSelectList = document.getElementById('user-select-list');
const newChatBtn = document.getElementById('new-chat-btn');
const cancelEditNameBtn = document.getElementById('cancel-edit-name-btn');

// Support Tickets
const supportTicketsList = document.getElementById('support-tickets-list');

let currentUserId = null;
let selectedEmoji = null;
let selectedEmojiType = null;
let currentTicketId = null;
let currentChatUserId = null;
let chatUnsubscribe = null;
let selectedPosition = 'left';
let selectedBackground = 'gradient';
let customColor = '#6a11cb';
let activeChatId = null;
let chatMessagesUnsubscribe = null;

onAuthStateChanged(auth, user => {
    if (user && user.email === ADMIN_EMAIL) {
        adminDashboardDiv.style.display = 'block';
        loadUsers();
        initializeEmojiGrid();
        loadSupportTickets();
        loadActiveChats();
    } else {
        unauthorizedDiv.style.display = 'block';
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 3000);
    }
});

async function loadUsers() {
    userListDiv.innerHTML = '<p style="text-align: center; padding: 20px;">Loading users...</p>';
    try {
        console.log('Starting to load users from Firestore...');
        const usersCol = collection(db, 'users');
        const userSnapshot = await getDocs(usersCol);
        const users = userSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));

        console.log('Loaded users:', users.length);
        console.log('Users data:', users);
        
        userListDiv.innerHTML = '';
        if(users.length === 0) {
            userListDiv.innerHTML = '<p style="text-align: center; padding: 20px; color: #999;">No registered users found. Users will appear here after registration.</p>';
            return;
        }

        users.forEach(user => {
            const isAdmin = user.email === ADMIN_EMAIL;
            const userItem = document.createElement('div');
            userItem.className = 'user-item';
            
            // Build role display
            let roleDisplay = '';
            if (user.role) {
                const position = user.role.position || 'left';
                const background = user.role.background || 'gradient';
                const bgColor = user.role.bgColor || '#6a11cb';
                const emojiClass = user.role.emojiType ? user.role.emojiType : '';
                const iconSpan = user.role.emoji ? `<span class="preview-emoji icon-svg ${emojiClass}">${user.role.emoji}</span>` : '';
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
                    roleDisplay = `<span class="user-role-badge" style="${bgStyle}">${content}</span>`;
                }
            }
            
            userItem.innerHTML = `
                <div>
                    <strong class="editable-username" data-id="${user.id}" style="cursor: pointer; text-decoration: underline;">${user.name || 'Unknown Name'}</strong> (${user.email || 'No email'})
                    ${isAdmin ? '<span class="admin-badge">ADMIN</span>' : ''}
                    ${roleDisplay}
                    <span style="color: ${user.isBanned ? 'red' : 'green'};">${user.isBanned ? ' [Banned]' : ''}</span>
                </div>
                <div class="user-item-actions">
                    <button class="add-role-btn" data-id="${user.id}" data-name="${user.name || 'Unknown'}" title="Assign Role">+</button>
                    ${!isAdmin ? `<button class="ban-btn" data-id="${user.id}" data-banned="${user.isBanned}">${user.isBanned ? 'Unban' : 'Ban'}</button>` : ''}
                    ${!isAdmin ? `<button class="delete-user-btn" data-id="${user.id}" data-name="${user.name || 'Unknown'}">Delete</button>` : '<span style="color: #999; font-size: 0.9em;">Protected</span>'}
                </div>
            `;
            userListDiv.appendChild(userItem);
        });

        console.log('Users displayed successfully');

    } catch (error) {
        userListDiv.innerHTML = '<p style="text-align: center; padding: 20px; color: red;">Error loading users. Please check console for details.</p>';
        console.error("Error loading users: ", error);
        console.error("Error details:", error.message, error.code);
    }
}

userListDiv.addEventListener('click', async (e) => {
    const target = e.target;
    const userId = target.dataset.id;

    // Handle username click for editing
    if (target.classList.contains('editable-username')) {
        const userId = target.dataset.id;
        openEditNameModal(userId);
        return;
    }

    if (!userId) return;

    if (target.classList.contains('add-role-btn')) {
        currentUserId = userId;
        const userName = target.dataset.name;
        openRoleModal(userId, userName);
    }

    if (target.classList.contains('ban-btn')) {
        const isBanned = target.dataset.banned === 'true';
        const userRef = doc(db, "users", userId);
        await updateDoc(userRef, { isBanned: !isBanned });
        loadUsers(); // Refresh the list
    }

    if (target.classList.contains('delete-user-btn')) {
        const userName = target.dataset.name;
        if (confirm(`Are you sure you want to delete ${userName}'s account? This action cannot be undone and will remove all their data.`)) {
            try {
                await deleteDoc(doc(db, "users", userId));
                loadUsers(); // Refresh the list
                console.log('User deleted successfully');
            } catch (error) {
                console.error('Error deleting user:', error);
                alert('Error deleting user. Please try again.');
            }
        }
    }
});

// --- Logout Functionality ---
adminLogoutBtn.addEventListener('click', async () => {
    try {
        await signOut(auth);
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
        alert('Error logging out: ' + error.message);
    }
});

// --- Tab Switching ---
navItems.forEach(navItem => {
    navItem.addEventListener('click', () => {
        const tabName = navItem.dataset.tab;
        
        // Remove active class from all nav items
        navItems.forEach(item => item.classList.remove('active'));
        
        // Add active class to clicked nav item
        navItem.classList.add('active');
        
        // Hide all tab contents
        tabContents.forEach(content => content.classList.remove('active'));
        
        // Show selected tab content
        const selectedTab = document.getElementById(`${tabName}-tab`);
        if (selectedTab) {
            selectedTab.classList.add('active');
        }
    });
});

// --- Special Icon Collection (Custom SVG Icons) ---
const specialIcons = [
    { id: 'crown', label: 'Crown', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 7 7-3-3 8h-14l-3-8 7 3z"/><rect x="4" y="18" width="16" height="3" rx="1"/></svg>' },
    { id: 'diamond', label: 'Diamond', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12l4 6-10 12L2 9l4-6z"/><path d="M6 3l6 6 6-6M2 9h20M12 9v12"/></svg>' },
    { id: 'star', label: 'Star', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>' },
    { id: 'sparkle', label: 'Sparkle', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1l2.5 7.5L22 11l-7.5 2.5L12 21l-2.5-7.5L2 11l7.5-2.5L12 1z"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/></svg>' },
    { id: 'fire', label: 'Fire', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c0 3-2 5-2 8 0 2 1 3 2 3s2-1 2-3c0-3-2-5-2-8z"/><path d="M12 13c-3 0-5 2-5 5s2.5 4 5 4 5-1.5 5-4-2-5-5-5z"/></svg>' },
    { id: 'lightning', label: 'Lightning', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z"/></svg>' },
    { id: 'badge', label: 'Badge', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/><path d="M12 4l-2-2M12 4l2-2M20 12l2-2M20 12l2 2M12 20l2 2M12 20l-2 2M4 12l-2 2M4 12l-2-2"/></svg>' },
    { id: 'shield', label: 'Shield', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L4 6v6c0 5.5 3.5 10 8 12 4.5-2 8-6.5 8-12V6l-8-4z"/><path d="M9 12l2 2 4-4"/></svg>' },
    { id: 'trophy', label: 'Trophy', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4a2 2 0 01-2-2V5a2 2 0 012-2h2M18 9h2a2 2 0 002-2V5a2 2 0 00-2-2h-2"/><path d="M6 9a6 6 0 0012 0M12 15v4M8 19h8"/></svg>' },
    { id: 'medal', label: 'Medal', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="15" r="5"/><path d="M8.21 10L7 3l5 2 5-2-1.21 7"/><circle cx="12" cy="15" r="2" fill="currentColor"/></svg>' },
    { id: 'gem', label: 'Gem', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9L12 3l6 6M12 21L6 9h12z"/><path d="M6 9l6 12 6-12M2 9h20"/></svg>' },
    { id: 'target', label: 'Target', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>' },
    { id: 'heart', label: 'Heart', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>' },
    { id: 'sun', label: 'Sun', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M23 12h-2M3 12H1m18.36-7.36l-1.42 1.42M5.64 18.36l-1.42 1.42m14.14 0l-1.42-1.42M5.64 5.64L4.22 4.22"/></svg>' },
    { id: 'moon', label: 'Moon', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>' },
    { id: 'rocket', label: 'Rocket', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2c3 0 8 3 8 12-3 0-5 2-8 2s-5-2-8-2c0-9 5-12 8-12z"/><circle cx="12" cy="10" r="2"/><path d="M8 16l-2 6M16 16l2 6"/></svg>' },
    { id: 'sword', label: 'Sword', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 4L4 20M14.5 9.5l-5 5"/><rect x="13" y="13" width="4" height="4" transform="rotate(45 15 15)"/></svg>' },
    { id: 'magic', label: 'Magic Wand', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21l8-8m6-6l4-4m-2 2l-4 4M5 11l2-2m8 8l2-2M9 7l2-2m-6 6l2 2"/><circle cx="19" cy="5" r="2" fill="currentColor"/></svg>' },
    { id: 'infinity', label: 'Infinity', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 12a6 6 0 11-12 0 6 6 0 0112 0z"/><path d="M6 12a6 6 0 1112 0 6 6 0 01-12 0z"/></svg>' },
    { id: 'verified', label: 'Blue Tick', type: 'verified', svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484z" fill="#1DA1F2"/><path d="M9.09 12.59l2.5 2.5 5-6" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    { id: 'vip', label: 'VIP', type: 'vip', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M7 10l1.5 4L10 10M13 10v4M16 10h2v4h-2"/></svg>' },
    { id: 'premium', label: 'Premium', type: 'premium', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l2 7h7l-5.5 4.5 2 7L12 16l-5.5 4.5 2-7L3 9h7z"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>' },
    { id: 'level1', label: 'Level 1', type: 'level', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M10 10h4"/></svg>' },
    { id: 'level2', label: 'Level 2', type: 'level', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 10h4c1 0 2 1 2 2s-1 2-2 2h-2v2h4"/></svg>' },
    { id: 'level3', label: 'Level 3', type: 'level', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 10h4c1 0 2 1 2 2s-1 1-2 1c1 0 2 0 2 1s-1 2-2 2H9"/></svg>' },
    { id: 'flower', label: 'Flower', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="2"/><path d="M12 6c-1.5 0-2 2-2 3s.5 3 2 3 2-2 2-3-.5-3-2-3zM6 12c0-1.5 2-2 3-2s3 .5 3 2-2 2-3 2-3-.5-3-2zM12 18c1.5 0 2-2 2-3s-.5-3-2-3-2 2-2 3 .5 3 2 3zM18 12c0 1.5-2 2-3 2s-3-.5-3-2 2-2 3-2 3 .5 3 2z"/></svg>' },
    { id: 'butterfly', label: 'Butterfly', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="8" cy="8" rx="4" ry="5"/><ellipse cx="16" cy="8" rx="4" ry="5"/><ellipse cx="8" cy="16" rx="4" ry="5"/><ellipse cx="16" cy="16" rx="4" ry="5"/><circle cx="12" cy="12" r="2"/></svg>' },
    { id: 'dragon', label: 'Dragon', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3c4 0 7 3 7 7 0 2-1 4-3 5l2 6-3-1-1 3-2-4-2 4-1-3-3 1 2-6c-2-1-3-3-3-5 0-4 3-7 7-7z"/><circle cx="10" cy="8" r="1" fill="currentColor"/><circle cx="14" cy="8" r="1" fill="currentColor"/></svg>' },
    { id: 'unicorn', label: 'Unicorn', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l1 4c2 0 4 2 4 5 0 3-2 5-5 5s-5-2-5-5c0-3 2-5 4-5l1-4z"/><circle cx="10" cy="10" r="1" fill="currentColor"/><circle cx="14" cy="10" r="1" fill="currentColor"/><path d="M12 16v5M9 21h6"/></svg>' },
    { id: 'gift', label: 'Gift', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="11" rx="1"/><path d="M4 10h16M12 10v11M12 5a2 2 0 00-2 2h4a2 2 0 00-2-2zM12 5a2 2 0 012 2H8a2 2 0 012-2z"/></svg>' },
    { id: 'rainbow', label: 'Rainbow', type: 'shiny', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 17a9 9 0 0118 0"/><path d="M6 17a6 6 0 0112 0"/><path d="M9 17a3 3 0 016 0"/></svg>' },
    { id: 'atom', label: 'Atom', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4"/></svg>' },
    { id: 'puzzle', label: 'Puzzle', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8V4h4M4 16v4h4M16 4h4v4M16 20h4v-4M8 4v2a2 2 0 104 0V4M4 8h2a2 2 0 110 4H4M16 12h2a2 2 0 110 4h-2M12 16v2a2 2 0 104 0v-2"/></svg>' },
    { id: 'hexagon', label: 'Hexagon', type: 'normal', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l8 5v10l-8 5-8-5V7l8-5z"/></svg>' }
];

// --- Initialize Icon Grid ---
function initializeEmojiGrid() {
    emojiGrid.innerHTML = '';
    specialIcons.forEach((item, index) => {
        const iconItem = document.createElement('div');
        iconItem.className = `emoji-item ${item.type}`;
        iconItem.dataset.icon = item.id;
        iconItem.dataset.svg = item.svg;
        iconItem.dataset.type = item.type;
        iconItem.innerHTML = `
            <div class="emoji-display icon-svg">${item.svg}</div>
            <div class="emoji-label">${item.label}</div>
        `;
        iconItem.addEventListener('click', () => selectIcon(item.id, item.svg, item.type, iconItem));
        emojiGrid.appendChild(iconItem);
    });
}

// --- Select Icon ---
function selectIcon(iconId, iconSvg, type, element) {
    selectedEmoji = iconSvg; // Store SVG code
    selectedEmojiType = type;
    
    // Remove selected class from all
    document.querySelectorAll('.emoji-item').forEach(item => item.classList.remove('selected'));
    
    // Add selected class to clicked
    element.classList.add('selected');
    
    updatePreview();
}

// --- Update Preview ---
function updatePreview() {
    const roleName = roleNameInput.value.trim();
    const hasIcon = selectedEmoji !== null;
    const hasName = roleName !== '';
    
    if (!hasIcon && !hasName) {
        rolePreview.innerHTML = '<span class="preview-text">Select an icon or enter a role name</span>';
        return;
    }
    
    let bgStyle = '';
    if (selectedBackground === 'none') {
        bgStyle = 'background: transparent; color: #333; border: 2px solid #6a11cb; padding: 6px 14px;';
    } else if (selectedBackground === 'custom') {
        bgStyle = `background: ${customColor}; color: white;`;
    } else {
        bgStyle = 'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;';
    }
    
    let previewHTML = '<span class="user-role-badge" style="' + bgStyle + '">';
    
    if (selectedPosition === 'left') {
        if (hasIcon) previewHTML += `<span class="preview-emoji icon-svg ${selectedEmojiType}">${selectedEmoji}</span>`;
        if (hasName) previewHTML += `<span>${roleName}</span>`;
    } else {
        if (hasName) previewHTML += `<span>${roleName}</span>`;
        if (hasIcon) previewHTML += `<span class="preview-emoji icon-svg ${selectedEmojiType}">${selectedEmoji}</span>`;
    }
    
    previewHTML += '</span>';
    rolePreview.innerHTML = previewHTML;
}

// --- Open Role Modal ---
async function openRoleModal(userId, userName) {
    currentUserId = userId;
    modalUserName.textContent = userName;
    roleNameInput.value = '';
    selectedEmoji = null;
    selectedEmojiType = null;
    selectedPosition = 'left';
    selectedBackground = 'gradient';
    customColor = '#6a11cb';
    
    // Reset position buttons
    positionBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.position === 'left') btn.classList.add('active');
    });
    
    // Reset background buttons
    bgBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.bg === 'gradient') btn.classList.add('active');
    });
    
    // Load existing role if any
    try {
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (userDoc.exists() && userDoc.data().role) {
            const role = userDoc.data().role;
            if (role.name) roleNameInput.value = role.name;
            if (role.position) {
                selectedPosition = role.position;
                positionBtns.forEach(btn => {
                    btn.classList.remove('active');
                    if (btn.dataset.position === role.position) btn.classList.add('active');
                });
            }
            if (role.background) {
                selectedBackground = role.background;
                bgBtns.forEach(btn => {
                    btn.classList.remove('active');
                    if (btn.dataset.bg === role.background) btn.classList.add('active');
                });
            }
            if (role.bgColor) {
                customColor = role.bgColor;
                bgColorPicker.value = role.bgColor;
            }
            if (role.emoji) {
                selectedEmoji = role.emoji;
                selectedEmojiType = role.emojiType || 'normal';
                // Select the icon in grid
                const iconItems = document.querySelectorAll('.emoji-item');
                iconItems.forEach(item => {
                    if (item.dataset.svg === role.emoji) {
                        item.classList.add('selected');
                    }
                });
            }
            removeRoleBtn.style.display = 'block';
        } else {
            removeRoleBtn.style.display = 'none';
        }
    } catch (error) {
        console.error('Error loading user role:', error);
        removeRoleBtn.style.display = 'none';
    }
    
    updatePreview();
    roleModal.style.display = 'flex';
}

// --- Close Role Modal ---
function closeRoleModalFunc() {
    roleModal.style.display = 'none';
    roleNameInput.value = '';
    selectedEmoji = null;
    selectedEmojiType = null;
    currentUserId = null;
    document.querySelectorAll('.emoji-item').forEach(item => item.classList.remove('selected'));
}

// --- Save Role ---
async function saveRole() {
    if (!currentUserId) return;
    
    const roleName = roleNameInput.value.trim();
    const hasIcon = selectedEmoji !== null;
    const hasName = roleName !== '';
    
    if (!hasIcon && !hasName) {
        alert('Please select an icon or enter a role name');
        return;
    }
    
    try {
        const roleData = {
            position: selectedPosition,
            background: selectedBackground,
            bgColor: customColor
        };
        
        if (hasName) roleData.name = roleName;
        if (hasIcon) {
            roleData.emoji = selectedEmoji;
            roleData.emojiType = selectedEmojiType;
        }
        
        await updateDoc(doc(db, 'users', currentUserId), {
            role: roleData
        });
        
        closeRoleModalFunc();
        loadUsers();
        console.log('Role assigned successfully');
    } catch (error) {
        console.error('Error saving role:', error);
        alert('Error saving role. Please try again.');
    }
}

// --- Remove Role ---
async function removeRole() {
    if (!currentUserId) return;
    
    if (!confirm('Are you sure you want to remove this role?')) return;
    
    try {
        await updateDoc(doc(db, 'users', currentUserId), {
            role: null
        });
        
        closeRoleModalFunc();
        loadUsers();
        console.log('Role removed successfully');
    } catch (error) {
        console.error('Error removing role:', error);
        alert('Error removing role. Please try again.');
    }
}

// --- Event Listeners for Role Modal ---
roleNameInput.addEventListener('input', updatePreview);
closeRoleModal.addEventListener('click', closeRoleModalFunc);
cancelRoleBtn.addEventListener('click', closeRoleModalFunc);
saveRoleBtn.addEventListener('click', saveRole);
removeRoleBtn.addEventListener('click', removeRole);

// Position selection
positionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        selectedPosition = btn.dataset.position;
        positionBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        updatePreview();
    });
});

// Background selection
bgBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        selectedBackground = btn.dataset.bg;
        bgBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        updatePreview();
    });
});

// Color picker
bgColorPicker.addEventListener('input', (e) => {
    customColor = e.target.value;
    selectedBackground = 'custom';
    bgBtns.forEach(b => b.classList.remove('active'));
    updatePreview();
});

// Close modal on outside click
roleModal.addEventListener('click', (e) => {
    if (e.target === roleModal) {
        closeRoleModalFunc();
    }
});

// --- Edit Name Modal Functions ---
async function openEditNameModal(userId) {
    currentUserId = userId;
    try {
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (userDoc.exists()) {
            editUserNameInput.value = userDoc.data().name || '';
            editNameModal.style.display = 'flex';
        }
    } catch (error) {
        console.error('Error loading user data:', error);
        alert('Error loading user data');
    }
}

function closeEditNameModalFunc() {
    editNameModal.style.display = 'none';
    editUserNameInput.value = '';
    currentUserId = null;
}

async function saveEditedName() {
    if (!currentUserId) return;
    
    const newName = editUserNameInput.value.trim();
    if (!newName) {
        alert('Please enter a name');
        return;
    }
    
    try {
        await updateDoc(doc(db, 'users', currentUserId), {
            name: newName
        });
        closeEditNameModalFunc();
        loadUsers();
        console.log('Name updated successfully');
    } catch (error) {
        console.error('Error updating name:', error);
        alert('Error updating name. Please try again.');
    }
}

closeEditNameModal.addEventListener('click', closeEditNameModalFunc);
cancelEditNameBtn.addEventListener('click', closeEditNameModalFunc);
saveEditNameBtn.addEventListener('click', saveEditedName);
editNameModal.addEventListener('click', (e) => {
    if (e.target === editNameModal) closeEditNameModalFunc();
});

// --- Support Ticket Functions ---
async function loadSupportTickets() {
    if (!supportTicketsList) return;
    
    supportTicketsList.innerHTML = '<p style="text-align: center; padding: 20px;">Loading tickets...</p>';
    
    // Try the full query first
    loadSupportTicketsWithQuery(true);
}

function loadSupportTicketsWithQuery(useOrderBy = true) {
    const ticketsRef = collection(db, 'supportTickets');
    let q;
    
    if (useOrderBy) {
        q = query(ticketsRef, where('status', '!=', 'closed'), orderBy('status'), orderBy('createdAt', 'desc'));
    } else {
        q = query(ticketsRef, where('status', '!=', 'closed'));
    }
    
    onSnapshot(q, (snapshot) => {
        supportTicketsList.innerHTML = '';
        
        if (snapshot.empty) {
            supportTicketsList.innerHTML = '<p style="text-align: center; padding: 40px; color: #999; font-size: 1.1em;">No tickets received yet</p>';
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
            const ticketItem = createTicketElement(ticket.id, ticket);
            supportTicketsList.appendChild(ticketItem);
        });
    }, (error) => {
        console.error('Error loading tickets:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        
        // If the error is due to missing index and we were using orderBy, try without orderBy
        if (error.code === 'failed-precondition' && useOrderBy) {
            console.log('Trying query without orderBy...');
            loadSupportTicketsWithQuery(false);
            return;
        }
        
        let errorMessage = 'Error loading tickets. Please try refreshing the page.';
        if (error.code === 'failed-precondition') {
            errorMessage = 'Missing index. Please refresh the page to create the required index.';
        } else if (error.code === 'permission-denied') {
            errorMessage = 'Permission denied. Please try logging out and back in.';
        }
        
        supportTicketsList.innerHTML = `<p style="color: red; text-align: center;">${errorMessage}</p>`;
    });
}

function createTicketElement(ticketId, ticket) {
    const div = document.createElement('div');
    div.className = 'ticket-item';
    
    const statusClass = ticket.status === 'pending' ? 'status-pending' : 
                       ticket.status === 'under-review' ? 'status-review' : 'status-live';
    
    const hasNotification = ticket.notified && !ticket.notificationRead;
    const displayName = ticket.userName || 'User';
    
    div.innerHTML = `
        <div class="ticket-header">
            <div>
                <strong>${displayName}</strong>
                ${hasNotification ? '<span class="notification-dot blink"></span>' : ''}
            </div>
            <span class="ticket-number">#${ticket.ticketNumber}</span>
        </div>
        <div class="ticket-title">${ticket.title}</div>
        <div class="ticket-problem">${ticket.problem}</div>
        <div class="ticket-status ${statusClass}">${ticket.status.replace('-', ' ').toUpperCase()}</div>
        <div class="ticket-actions">
            <button class="status-btn ${ticket.status === 'pending' ? 'active' : ''}" data-id="${ticketId}" data-status="pending">Pending</button>
            <button class="status-btn ${ticket.status === 'under-review' ? 'active' : ''}" data-id="${ticketId}" data-status="under-review">Under Review</button>
            <button class="status-btn ${ticket.status === 'live-chat' ? 'active' : ''}" data-id="${ticketId}" data-status="live-chat">Live Chat</button>
            <button class="notify-btn" data-id="${ticketId}" data-userid="${ticket.userId}">${hasNotification ? 'Remove Notify' : 'Notify'}</button>
            <button class="close-ticket-btn" data-id="${ticketId}" data-userid="${ticket.userId}">Close</button>
        </div>
    `;
    
    return div;
}

// Handle ticket actions
supportTicketsList?.addEventListener('click', async (e) => {
    const target = e.target;
    const ticketId = target.dataset.id;
    
    if (!ticketId) return;
    
    if (target.classList.contains('status-btn')) {
        const newStatus = target.dataset.status;
        await updateTicketStatus(ticketId, newStatus);
    }
    
    if (target.classList.contains('notify-btn')) {
        const userId = target.dataset.userid;
        await toggleNotification(ticketId, userId);
    }
    
    if (target.classList.contains('close-ticket-btn')) {
        const userId = target.dataset.userid;
        await closeTicket(ticketId, userId);
    }
});

async function updateTicketStatus(ticketId, newStatus) {
    try {
        const ticketRef = doc(db, 'supportTickets', ticketId);
        const ticketSnap = await getDoc(ticketRef);
        
        if (!ticketSnap.exists()) return;
        
        const ticketData = ticketSnap.data();
        
        await updateDoc(ticketRef, {
            status: newStatus,
            updatedAt: serverTimestamp()
        });
        
        // If status changed to live-chat, create the chat and send bot messages
        if (newStatus === 'live-chat' && ticketData.status !== 'live-chat') {
            await initializeLiveChat(ticketId, ticketData);
        }
        
        console.log('Ticket status updated');
    } catch (error) {
        console.error('Error updating status:', error);
        alert('Error updating status');
    }
}

async function initializeLiveChat(ticketId, ticketData) {
    try {
        const ticketRef = doc(db, 'supportTickets', ticketId);
        const adminUser = auth.currentUser;
        const adminName = adminUser.displayName || 'Admin';
        
        // Create initial bot message
        const messagesRef = collection(db, 'supportTickets', ticketId, 'messages');
        
        const botMessage1 = {
            sender: 'bot',
            senderName: 'Nexza Bot',
            isVerified: true,
            message: `Your Ticket was created #${ticketData.ticketNumber}`,
            timestamp: serverTimestamp()
        };
        
        await addDoc(messagesRef, botMessage1);
        
        // Schedule second message after 10 seconds (for demo, using 10 seconds instead of 10 minutes)
        setTimeout(async () => {
            const botMessage2 = {
                sender: 'bot',
                senderName: 'Nexza Bot',
                isVerified: true,
                message: `Dear ${ticketData.userName}, Live chat Created With admin. Your ticket number #${ticketData.ticketNumber}`,
                timestamp: serverTimestamp()
            };
            
            await addDoc(messagesRef, botMessage2);
            
            // Notify user
            await updateDoc(ticketRef, {
                notified: true,
                notificationRead: false,
                liveChatInitiator: adminName
            });
        }, 10000); // 10 seconds for demo
        
        console.log('Live chat initialized');
    } catch (error) {
        console.error('Error initializing live chat:', error);
    }
}

async function toggleNotification(ticketId, userId) {
    try {
        const ticketRef = doc(db, 'supportTickets', ticketId);
        const ticketSnap = await getDoc(ticketRef);
        
        if (!ticketSnap.exists()) return;
        
        const currentNotified = ticketSnap.data().notified || false;
        
        await updateDoc(ticketRef, {
            notified: !currentNotified,
            notificationRead: false
        });
        
        console.log('Notification toggled');
    } catch (error) {
        console.error('Error toggling notification:', error);
    }
}

async function closeTicket(ticketId, userId) {
    if (!confirm('Are you sure you want to close this ticket?')) return;
    
    try {
        await updateDoc(doc(db, 'supportTickets', ticketId), {
            status: 'closed',
            closedAt: serverTimestamp()
        });
        
        console.log('Ticket closed');
    } catch (error) {
        console.error('Error closing ticket:', error);
        alert('Error closing ticket');
    }
}

// ===== LIVE CHAT FUNCTIONALITY =====

// Load active chats
let activeChatsUnsubscribe = null;

function loadActiveChats() {
    const liveChatList = document.getElementById('live-chat-list');
    if (!liveChatList) return;
    
    const chatsRef = collection(db, 'liveChats');
    const q = query(chatsRef, orderBy('updatedAt', 'desc'));
    
    if (activeChatsUnsubscribe) {
        activeChatsUnsubscribe();
    }
    
    activeChatsUnsubscribe = onSnapshot(q, (snapshot) => {
        liveChatList.innerHTML = '';
        
        if (snapshot.empty) {
            liveChatList.innerHTML = '<p style="text-align: center; padding: 40px; color: #999;">No active chats. Click "+ New Chat" to start a conversation.</p>';
            return;
        }
        
        snapshot.forEach((docSnap) => {
            const chat = docSnap.data();
            const chatElement = createActiveChatElement(docSnap.id, chat);
            liveChatList.appendChild(chatElement);
        });
    }, (error) => {
        console.error('Error loading active chats:', error);
        liveChatList.innerHTML = '<p style="color: red; text-align: center;">Error loading chats</p>';
    });
}

function createActiveChatElement(chatId, chat) {
    const div = document.createElement('div');
    div.className = 'active-chat-item';
    div.dataset.chatid = chatId;
    
    // Build user role display
    let roleDisplay = '';
    if (chat.userRole && (chat.userRole.emoji || chat.userRole.name)) {
        const position = chat.userRole.position || 'left';
        const background = chat.userRole.background || 'gradient';
        const bgColor = chat.userRole.bgColor || '#6a11cb';
        const emojiClass = chat.userRole.emojiType ? chat.userRole.emojiType : '';
        const iconSpan = chat.userRole.emoji ? `<span class="preview-emoji icon-svg ${emojiClass}">${chat.userRole.emoji}</span>` : '';
        const roleText = chat.userRole.name ? chat.userRole.name : '';
        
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
            roleDisplay = `<span class="user-role-badge" style="${bgStyle}">${content}</span>`;
        }
    }
    
    const lastMessagePreview = chat.lastMessage ? chat.lastMessage.substring(0, 50) + (chat.lastMessage.length > 50 ? '...' : '') : 'No messages yet';
    const timeAgo = chat.updatedAt ? new Date(chat.updatedAt.toDate()).toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'}) : 'Just now';
    
    div.innerHTML = `
        <div class="active-chat-header">
            <strong>${chat.userName || 'Unknown User'}</strong>
            ${roleDisplay}
        </div>
        <div class="active-chat-preview">${lastMessagePreview}</div>
        <div class="active-chat-time">${timeAgo}</div>
    `;
    
    // Click to open chat
    div.addEventListener('click', async () => {
        await openExistingChat(chatId, chat);
    });
    
    return div;
}

async function openExistingChat(chatId, chatData) {
    try {
        activeChatId = chatId;
        
        // Update header
        chatUserName.textContent = chatData.userName || 'User';
        
        // Display role
        let roleDisplay = '';
        if (chatData.userRole && (chatData.userRole.emoji || chatData.userRole.name)) {
            const position = chatData.userRole.position || 'left';
            const background = chatData.userRole.background || 'gradient';
            const bgColor = chatData.userRole.bgColor || '#6a11cb';
            const emojiClass = chatData.userRole.emojiType ? chatData.userRole.emojiType : '';
            const iconSpan = chatData.userRole.emoji ? `<span class="preview-emoji icon-svg ${emojiClass}">${chatData.userRole.emoji}</span>` : '';
            const roleText = chatData.userRole.name ? chatData.userRole.name : '';
            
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
                roleDisplay = `<span class="user-role-badge" style="${bgStyle}">${content}</span>`;
            }
        }
        chatUserRole.innerHTML = roleDisplay;
        
        // Open modal
        liveChatModal.style.display = 'flex';
        
        // Load messages
        const userId = chatData.userId;
        await loadChatMessages(userId);
        
    } catch (error) {
        console.error('Error opening existing chat:', error);
        alert('Error opening chat: ' + error.message);
    }
}

// Open user select modal
newChatBtn?.addEventListener('click', async () => {
    userSelectModal.style.display = 'flex';
    await loadUsersForChat();
});

// Close user select modal
closeUserSelectModal?.addEventListener('click', () => {
    userSelectModal.style.display = 'none';
});

// Load users for chat selection
async function loadUsersForChat() {
    try {
        userSelectList.innerHTML = '<p style="text-align: center; padding: 20px;">Loading users...</p>';
        
        const usersCol = collection(db, 'users');
        const userSnapshot = await getDocs(usersCol);
        const users = userSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        
        userSelectList.innerHTML = '';
        
        users.forEach(user => {
            if (user.email === ADMIN_EMAIL) return; // Skip admin
            
            const userItem = document.createElement('div');
            userItem.className = 'user-select-item';
            
            // Build role display
            let roleDisplay = '';
            if (user.role) {
                const position = user.role.position || 'left';
                const background = user.role.background || 'gradient';
                const bgColor = user.role.bgColor || '#6a11cb';
                const emojiClass = user.role.emojiType ? user.role.emojiType : '';
                const iconSpan = user.role.emoji ? `<span class="preview-emoji icon-svg ${emojiClass}">${user.role.emoji}</span>` : '';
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
                    roleDisplay = `<span class="user-role-badge" style="${bgStyle}">${content}</span>`;
                }
            }
            
            userItem.innerHTML = `
                <div class="user-info">
                    <strong>${user.name || 'Unknown'}</strong>
                    ${roleDisplay}
                </div>
                <button class="create-ticket-btn" data-userid="${user.id}" data-username="${user.name || 'Unknown'}" data-role='${JSON.stringify(user.role || {})}'>
                    Create Chat
                </button>
            `;
            
            userSelectList.appendChild(userItem);
        });
    } catch (error) {
        console.error('Error loading users:', error);
        userSelectList.innerHTML = '<p style="color: red; text-align: center;">Error loading users</p>';
    }
}

// Handle create chat button click
userSelectList?.addEventListener('click', async (e) => {
    if (e.target.classList.contains('create-ticket-btn')) {
        const userId = e.target.dataset.userid;
        const userName = e.target.dataset.username;
        const userRole = JSON.parse(e.target.dataset.role || '{}');
        
        userSelectModal.style.display = 'none';
        await openChatWithUser(userId, userName, userRole);
    }
});

// Open chat with selected user
async function openChatWithUser(userId, userName, userRole) {
    try {
        // Show creating message
        userSelectList.innerHTML = '<p style="text-align: center; padding: 20px; color: #6a11cb; font-weight: 600;">Creating live chat...</p>';
        
        await new Promise(resolve => setTimeout(resolve, 800)); // Brief delay for UX
        
        activeChatId = `chat_${userId}`;
        const adminUser = auth.currentUser;
        const adminName = adminUser.displayName || 'Admin';
        
        // Create or get chat document using setDoc with merge
        const chatRef = doc(db, 'liveChats', activeChatId);
        
        await setDoc(chatRef, {
            userId: userId,
            userName: userName,
            userRole: userRole,
            adminName: adminName,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            lastMessage: '',
            unreadByUser: false
        }, { merge: true });
        
        // Update header with user info
        chatUserName.textContent = userName;
        
        // Display role
        let roleDisplay = '';
        if (userRole && (userRole.emoji || userRole.name)) {
            const position = userRole.position || 'left';
            const background = userRole.background || 'gradient';
            const bgColor = userRole.bgColor || '#6a11cb';
            const emojiClass = userRole.emojiType ? userRole.emojiType : '';
            const iconSpan = userRole.emoji ? `<span class="preview-emoji icon-svg ${emojiClass}">${userRole.emoji}</span>` : '';
            const roleText = userRole.name ? userRole.name : '';
            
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
                roleDisplay = `<span class="user-role-badge" style="${bgStyle}">${content}</span>`;
            }
        }
        chatUserRole.innerHTML = roleDisplay;
        
        // Close user select modal and open chat modal
        userSelectModal.style.display = 'none';
        liveChatModal.style.display = 'flex';
        
        // Load chat messages
        await loadChatMessages(userId);
        
        // Refresh active chats list
        loadActiveChats();
        
    } catch (error) {
        console.error('Error opening chat:', error);
        alert('Error opening chat: ' + error.message);
        userSelectModal.style.display = 'none';
    }
}

// Load chat messages
async function loadChatMessages(userId) {
    try {
        chatMessagesContainer.innerHTML = '<p style="text-align: center; padding: 20px;">Loading messages...</p>';
        
        // Listen to messages
        const messagesRef = collection(db, 'liveChats', `chat_${userId}`, 'messages');
        const q = query(messagesRef, orderBy('timestamp', 'asc'));
        
        if (chatMessagesUnsubscribe) {
            chatMessagesUnsubscribe();
        }
        
        chatMessagesUnsubscribe = onSnapshot(q, (snapshot) => {
            chatMessagesContainer.innerHTML = '';
            
            if (snapshot.empty) {
                chatMessagesContainer.innerHTML = '<p style="text-align: center; padding: 20px; color: #999;">No messages yet. Start the conversation!</p>';
                return;
            }
            
            snapshot.forEach((docSnap) => {
                const message = docSnap.data();
                const messageElement = createMessageElement(message);
                chatMessagesContainer.appendChild(messageElement);
            });
            
            // Scroll to bottom
            chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
        });
        
    } catch (error) {
        console.error('Error loading messages:', error);
        chatMessagesContainer.innerHTML = '<p style="color: red; text-align: center;">Error loading messages</p>';
    }
}

// Create message element
function createMessageElement(message) {
    const div = document.createElement('div');
    div.className = `chat-message ${message.sender === 'admin' ? 'admin-message' : 'user-message'}`;
    
    const timestamp = message.timestamp ? new Date(message.timestamp.toDate()).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '';
    
    div.innerHTML = `
        <div class="message-sender">${message.senderName || 'Unknown'}</div>
        <div class="message-text">${message.message}</div>
        <div class="message-time">${timestamp}</div>
    `;
    
    return div;
}

// Send message
sendMessageBtn?.addEventListener('click', async () => {
    await sendChatMessage();
});

chatMessageInput?.addEventListener('keypress', async (e) => {
    if (e.key === 'Enter') {
        await sendChatMessage();
    }
});

async function sendChatMessage() {
    const message = chatMessageInput.value.trim();
    if (!message || !activeChatId) return;
    
    try {
        const userId = activeChatId.replace('chat_', '');
        const messagesRef = collection(db, 'liveChats', activeChatId, 'messages');
        const adminUser = auth.currentUser;
        
        await addDoc(messagesRef, {
            sender: 'admin',
            senderName: adminUser.displayName || 'Admin',
            message: message,
            timestamp: serverTimestamp()
        });
        
        // Update chat with last message and unread flag
        await updateDoc(doc(db, 'liveChats', activeChatId), {
            updatedAt: serverTimestamp(),
            lastMessage: message,
            unreadByUser: true
        });
        
        chatMessageInput.value = '';
    } catch (error) {
        console.error('Error sending message:', error);
        alert('Error sending message');
    }
}

// Delete chat
deleteChatBtn?.addEventListener('click', async () => {
    if (!activeChatId) return;
    if (!confirm('Are you sure you want to delete this chat? This will remove all messages and the chat session from user view.')) return;
    
    try {
        const userId = activeChatId.replace('chat_', '');
        
        // Delete all messages
        const messagesRef = collection(db, 'liveChats', activeChatId, 'messages');
        const messagesSnapshot = await getDocs(messagesRef);
        
        const deletePromises = messagesSnapshot.docs.map(doc => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
        
        // Delete chat document
        await deleteDoc(doc(db, 'liveChats', activeChatId));
        
        // Close modal
        liveChatModal.style.display = 'none';
        if (chatMessagesUnsubscribe) {
            chatMessagesUnsubscribe();
        }
        activeChatId = null;
        chatMessageInput.value = '';
        
        alert('Chat session deleted successfully');
    } catch (error) {
        console.error('Error deleting chat:', error);
        alert('Error deleting chat');
    }
});

// Close chat modal
closeChatModal?.addEventListener('click', () => {
    liveChatModal.style.display = 'none';
    if (chatMessagesUnsubscribe) {
        chatMessagesUnsubscribe();
    }
    activeChatId = null;
    chatMessageInput.value = '';
});
