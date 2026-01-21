// Menu.js - Main Menu Page Logic

class MenuAuth {
    getCurrentUser() {
        const user = sessionStorage.getItem('lor_current_user');
        if (user) return JSON.parse(user);
        
        const remembered = localStorage.getItem('lor_remember_me');
        if (remembered) {
            const data = JSON.parse(remembered);
            if (data.expiry && new Date(data.expiry) > new Date()) {
                return data;
            }
        }
        return null;
    }

    logout() {
        sessionStorage.removeItem('lor_current_user');
        localStorage.removeItem('lor_remember_me');
        window.location.href = 'login.html';
    }
}

let audioElement = null;
let isSoundMuted = false;
let hasUserInteracted = false;
const menuAuth = new MenuAuth();
let shareOpen = false;
let pageOpen = false;

document.addEventListener('DOMContentLoaded', () => {
    const currentUser = menuAuth.getCurrentUser();
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('characterName').textContent = currentUser.username;
    initializeAudio();
    setupUserInteraction();
});

function initializeAudio() {
    audioElement = document.getElementById('backgroundMusic');
    if (!audioElement) return;
    
    audioElement.volume = 0.5;
    audioElement.currentTime = 0;
    
    // Start with muted autoplay (always works)
    audioElement.muted = true;
    audioElement.play().catch(() => {
        console.log('Audio initialization failed');
    });
}

function setupUserInteraction() {
    // Unmute on first user interaction (click, key, touch)
    const events = ['click', 'keydown', 'touchstart'];
    const unmute = () => {
        if (!hasUserInteracted && audioElement) {
            hasUserInteracted = true;
            audioElement.muted = isSoundMuted ? true : false;
            events.forEach(e => document.removeEventListener(e, unmute));
        }
    };
    events.forEach(e => document.addEventListener(e, unmute, { once: true }));
}

// Menu Button Actions
let gameModeOpen = false;

function selectGameMode() {
    const modal = document.getElementById('gameModeModal');
    if (!modal) return;
    
    if (gameModeOpen) {
        closeGameMode();
    } else {
        modal.classList.remove('hidden');
        modal.setAttribute('aria-hidden', 'false');
        gameModeOpen = true;
        setTimeout(() => {
            document.addEventListener('click', outsideClickGameMode);
        }, 100);
    }
}

function outsideClickGameMode(e) {
    const modal = document.getElementById('gameModeModal');
    const modeBtn = document.querySelector('.mode-button');
    if (modal && !modal.contains(e.target) && !modeBtn.contains(e.target)) {
        closeGameMode();
    }
}

function closeGameMode() {
    const modal = document.getElementById('gameModeModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    gameModeOpen = false;
    document.removeEventListener('click', outsideClickGameMode);
}

function selectMode(mode) {
    sessionStorage.setItem('vt_selected_mode', mode);
    closeGameMode();
    window.location.href = 'arena.html';
}

function showGuide() {
    const modal = document.getElementById('guideModal');
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    // Close on ESC
    document.addEventListener('keydown', escCloseGuide);
}

function escCloseGuide(e) {
    if (e.key === 'Escape') {
        closeGuide();
    }
}

function closeGuide() {
    const modal = document.getElementById('guideModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', escCloseGuide);
}

let settingsOpen = false;

function openSettings() {
    const panel = document.getElementById('settingsPanel');
    if (!panel) return;
    if (settingsOpen) {
        closeSettings();
        return;
    }
    panel.classList.remove('hidden');
    settingsOpen = true;
    // Close on outside click
    setTimeout(() => {
        document.addEventListener('click', outsideClickSettings);
    }, 100);
}

function outsideClickSettings(e) {
    const panel = document.getElementById('settingsPanel');
    const settingsBtn = document.querySelector('.settings-btn');
    if (panel && !panel.contains(e.target) && !settingsBtn.contains(e.target)) {
        closeSettings();
    }
}

function closeSettings() {
    const panel = document.getElementById('settingsPanel');
    if (!panel) return;
    panel.classList.add('hidden');
    document.removeEventListener('click', outsideClickSettings);
    settingsOpen = false;
}

function toggleSound() {
    if (!audioElement) return;
    const toggle = document.getElementById('soundToggle');
    if (!toggle) return;
    
    isSoundMuted = !isSoundMuted;
    audioElement.muted = isSoundMuted;
    toggle.classList.toggle('active');
}

function changeVolume(value) {
    if (!audioElement) return;
    audioElement.volume = value / 100;
}

function shareGame() {
    const popover = document.getElementById('sharePopover');
    if (!popover) return;

    if (shareOpen) {
        closeSharePopover();
        return;
    }

    popover.classList.remove('hidden');
    popover.classList.add('show');
    popover.setAttribute('aria-hidden', 'false');
    shareOpen = true;
    setTimeout(() => document.addEventListener('click', outsideClickShare));
}

function closeSharePopover() {
    const popover = document.getElementById('sharePopover');
    if (!popover) return;
    popover.classList.remove('show');
    popover.classList.add('hidden');
    popover.setAttribute('aria-hidden', 'true');
    shareOpen = false;
    document.removeEventListener('click', outsideClickShare);
}

function outsideClickShare(e) {
    const popover = document.getElementById('sharePopover');
    const shareBtn = document.querySelector('.share-btn');
    if (popover && !popover.contains(e.target) && shareBtn && !shareBtn.contains(e.target)) {
        closeSharePopover();
    }
}

function goToPage() {
    const popover = document.getElementById('pagePopover');
    if (!popover) return;

    if (pageOpen) {
        closePagePopover();
        return;
    }

    popover.classList.remove('hidden');
    popover.classList.add('show');
    popover.setAttribute('aria-hidden', 'false');
    pageOpen = true;
    setTimeout(() => document.addEventListener('click', outsideClickPage));
}

function closePagePopover() {
    const popover = document.getElementById('pagePopover');
    if (!popover) return;
    popover.classList.remove('show');
    popover.classList.add('hidden');
    popover.setAttribute('aria-hidden', 'true');
    pageOpen = false;
    document.removeEventListener('click', outsideClickPage);
}

function outsideClickPage(e) {
    const popover = document.getElementById('pagePopover');
    const pageBtn = document.querySelector('.page-btn');
    if (popover && !popover.contains(e.target) && pageBtn && !pageBtn.contains(e.target)) {
        closePagePopover();
    }
}

function logout() {
    if (confirm('Bạn chắc chắn muốn đăng xuất?')) {
        menuAuth.logout();
    }
}

// Exit Confirmation Functions
function showExitConfirm() {
    const modal = document.getElementById('exitModal');
    if (!modal) return;
    modal.classList.remove('hidden');
}

function cancelExit() {
    const modal = document.getElementById('exitModal');
    if (!modal) return;
    modal.classList.add('hidden');
}

function confirmExit() {
    sessionStorage.removeItem('lor_current_user');
    window.location.href = 'login.html';
}
