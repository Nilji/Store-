
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-firestore.js";

// Firebase configuration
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

// DOM Elements
const ultraBanner = document.getElementById('ultra-level-banner');
const profileContainer = document.getElementById('profile-container');
const loadingScreen = document.getElementById('loading-screen');
const backBtn = document.getElementById('back-btn');
const logoutBtn = document.getElementById('logout-profile-btn');
const editModal = document.getElementById('edit-modal');
const closeEditModalBtn = document.getElementById('close-edit-modal');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const saveEditBtn = document.getElementById('save-edit-btn');
const manageUsersBtn = document.getElementById('manage-users-btn');
const viewTicketsBtn = document.getElementById('view-tickets-btn');

// Profile Elements
const avatarInitial = document.getElementById('avatar-initial');
const avatarCircle = document.getElementById('avatar-circle');
const adminBadgeContainer = document.getElementById('admin-badge-container');
const profileName = document.getElementById('profile-name');
const profileEmail = document.getElementById('profile-email');
const profileCreated = document.getElementById('profile-created');
const profileRoleBadge = document.getElementById('profile-role-badge');
const adminOnlySection = document.getElementById('admin-only-section');

// Detail Elements
const detailName = document.getElementById('detail-name');
const detailEmail = document.getElementById('detail-email');
const detailUid = document.getElementById('detail-uid');
const detailStatus = document.getElementById('detail-status');
const detailCreatedFull = document.getElementById('detail-created-full');
const detailLastLogin = document.getElementById('detail-last-login');
const detailRole = document.getElementById('detail-role');

// Modal Elements
const modalTitle = document.getElementById('modal-title');
const editLabel = document.getElementById('edit-label');
const editInput = document.getElementById('edit-input');

let currentUser = null;
let currentEditField = null;

// Mask email function
function maskEmail(email) {
    if (!email) return 'N/A';
    const [username, domain] = email.split('@');
    if (username.length <= 3) {
        return `${username[0]}***@${domain}`;
    }
    const visibleStart = username.substring(0, 3);
    const visibleEnd = username.substring(username.length - 2);
    const masked = `${visibleStart}${'*'.repeat(username.length - 5)}${visibleEnd}@${domain}`;
    return masked;
}

// Load user profile
async function loadUserProfile(user) {
    try {
        currentUser = user;
        
        // Get user data from Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        const userData = userDoc.exists() ? userDoc.data() : {};
        
        const isAdmin = user.email === ADMIN_EMAIL;
        
        // Show ultra banner for admin
        if (isAdmin) {
            ultraBanner.style.display = 'flex';
            setTimeout(() => {
                ultraBanner.style.display = 'none';
            }, 5000);
        }
        
        // Set avatar initial
        const name = userData.name || user.displayName || 'User';
        avatarInitial.textContent = name.charAt(0).toUpperCase();
        
        // Admin verified badge (blue tick with no background, shiny animation)
        if (isAdmin) {
            const verifiedBadge = document.createElement('div');
            verifiedBadge.className = 'admin-verified-badge';
            verifiedBadge.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none">
                    <path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484z" fill="#1DA1F2"/>
                    <path d="M9.09 12.59l2.5 2.5 5-6" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `;
            adminBadgeContainer.appendChild(verifiedBadge);
            
            // Add ultra-level gradient to avatar
            avatarCircle.style.background = 'linear-gradient(135deg, #ffd700 0%, #ffed4e 50%, #ffd700 100%)';
            avatarCircle.style.color = '#302b63';
        }
        
        // Set profile info
        profileName.textContent = name;
        profileEmail.textContent = maskEmail(user.email);
        
        // Display user role badge if exists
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
                profileRoleBadge.innerHTML = `<span style="display: inline-flex; align-items: center; gap: 6px; ${bgStyle} padding: 5px 12px; border-radius: 15px; font-size: 0.85em; font-weight: 600;">${content}</span>`;
            }
        }
        
        // Format created date
        const createdDate = userData.createdAt ? new Date(userData.createdAt) : new Date();
        const monthNames = ["January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"];
        const createdMonth = monthNames[createdDate.getMonth()];
        const createdYear = createdDate.getFullYear();
        
        profileCreated.textContent = `Member since: ${createdMonth} ${createdYear}`;
        
        // Set details
        detailName.textContent = name;
        detailEmail.textContent = maskEmail(user.email);
        detailUid.textContent = user.uid;
        detailStatus.textContent = userData.isBanned ? 'Banned' : 'Active';
        detailStatus.className = userData.isBanned ? 'status-badge' : 'status-badge';
        detailStatus.style.background = userData.isBanned ? 'linear-gradient(135deg, #ff6b6b, #ee5a6f)' : 'linear-gradient(135deg, #51cf66, #37b24d)';
        
        detailCreatedFull.textContent = createdDate.toLocaleString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        detailLastLogin.textContent = 'Just now';
        detailRole.textContent = isAdmin ? 'Administrator (Full Access)' : 'Standard User';
        
        // Show admin section if admin
        if (isAdmin) {
            adminOnlySection.style.display = 'block';
        }
        
        // Hide loading and show profile
        loadingScreen.style.display = 'none';
        profileContainer.style.display = 'block';
        
    } catch (error) {
        console.error('Error loading profile:', error);
        alert('Error loading profile: ' + error.message);
        window.location.href = 'index.html';
    }
}

// Auth state listener
onAuthStateChanged(auth, (user) => {
    if (user) {
        loadUserProfile(user);
    } else {
        window.location.href = 'index.html';
    }
});

// Back button
backBtn.addEventListener('click', () => {
    window.location.href = 'index.html';
});

// Logout button
logoutBtn.addEventListener('click', async () => {
    if (confirm('Are you sure you want to logout?')) {
        try {
            await signOut(auth);
            window.location.href = 'index.html';
        } catch (error) {
            console.error('Logout error:', error);
            alert('Error logging out: ' + error.message);
        }
    }
});

// Edit button click
document.addEventListener('click', (e) => {
    if (e.target.closest('.edit-btn')) {
        const field = e.target.closest('.edit-btn').dataset.field;
        openEditModal(field);
    }
});

function openEditModal(field) {
    currentEditField = field;
    
    if (field === 'name') {
        modalTitle.textContent = 'Edit Name';
        editLabel.textContent = 'Full Name';
        editInput.placeholder = 'Enter your name';
        editInput.value = detailName.textContent;
    }
    
    editModal.style.display = 'flex';
    editInput.focus();
}

function closeEditModal() {
    editModal.style.display = 'none';
    currentEditField = null;
    editInput.value = '';
}

closeEditModalBtn.addEventListener('click', closeEditModal);
cancelEditBtn.addEventListener('click', closeEditModal);

// Save edit
saveEditBtn.addEventListener('click', async () => {
    const value = editInput.value.trim();
    
    if (!value) {
        alert('Please enter a value');
        return;
    }
    
    if (!currentUser) return;
    
    try {
        if (currentEditField === 'name') {
            await updateDoc(doc(db, 'users', currentUser.uid), {
                name: value
            });
            
            // Update UI
            detailName.textContent = value;
            profileName.textContent = value;
            avatarInitial.textContent = value.charAt(0).toUpperCase();
        }
        
        closeEditModal();
        alert('Profile updated successfully!');
    } catch (error) {
        console.error('Error updating profile:', error);
        alert('Error updating profile: ' + error.message);
    }
});

// Enter key to save
editInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        saveEditBtn.click();
    }
});

// Admin action buttons
manageUsersBtn?.addEventListener('click', () => {
    window.location.href = 'admin.html';
});

viewTicketsBtn?.addEventListener('click', () => {
    window.location.href = 'admin.html#support';
});

// Close modal on outside click
editModal?.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});
