// Coin flip + dealing logic for arena

const HAND_SIZE = 3;
const DEAL_INTERVAL = 280; // ms between each dealt card
const CARD_BACK = '../asset/images/baichuarut.webp';

let audioElement = null;
let isSoundMuted = false;
let hasUserInteracted = false;

const CARD_LIBRARY = {
    viet: [
        { id: 'pheviet1', image: 'asset/images/pheviet/pheviet1.webp', attack: 120, defense: 90 },
        { id: 'pheviet2', image: 'asset/images/pheviet/pheviet2.webp', attack: 110, defense: 95 },
        { id: 'pheviet3', image: 'asset/images/pheviet/pheviet3.webp', attack: 105, defense: 85 },
        { id: 'pheviet4', image: 'asset/images/pheviet/pheviet4.webp', attack: 140, defense: 110 },
        { id: 'pheviet5', image: 'asset/images/pheviet/pheviet5.webp', attack: 95, defense: 100 },
        { id: 'pheviet6', image: 'asset/images/pheviet/pheviet6.webp', attack: 150, defense: 120 },
        { id: 'pheviet7', image: 'asset/images/pheviet/pheviet7.webp', attack: 160, defense: 130 },
        { id: 'pheviet8', image: 'asset/images/pheviet/pheviet8.webp', attack: 130, defense: 115 }
    ],
    dich: [
        { id: 'phedich1', image: 'asset/images/phedich/phedich1.webp', attack: 115, defense: 100 },
        { id: 'phedich2', image: 'asset/images/phedich/phedich2.webp', attack: 125, defense: 105 },
        { id: 'phedich3', image: 'asset/images/phedich/phedich3.webp', attack: 135, defense: 110 },
        { id: 'phedich4', image: 'asset/images/phedich/phedich4.webp', attack: 95, defense: 90 },
        { id: 'phedich5', image: 'asset/images/phedich/phedich5.webp', attack: 145, defense: 120 },
        { id: 'phedich6', image: 'asset/images/phedich/phedich6.webp', attack: 155, defense: 125 },
        { id: 'phedich7', image: 'asset/images/phedich/phedich7.webp', attack: 165, defense: 135 },
        { id: 'phedich8', image: 'asset/images/phedich/phedich8.webp', attack: 100, defense: 95 }
    ]
};

const TOTAL_CARDS = CARD_LIBRARY.viet.length;

document.addEventListener('DOMContentLoaded', () => {
    initializeAudio();
    setupUserInteraction();
    startCoinFlip(initArenaAfterFlip);
});

function initializeAudio() {
    audioElement = document.getElementById('backgroundMusic');
    if (!audioElement) return;
    
    audioElement.volume = 0.5;
    audioElement.currentTime = 0;
    
    // Try to play with user interaction
    const playAudio = () => {
        if (!hasUserInteracted && audioElement) {
            hasUserInteracted = true;
            audioElement.play().catch(() => {
                console.log('Audio autoplay blocked, waiting for user interaction');
            });
        }
    };
    
    // Attempt play on various user interactions
    ['click', 'keydown', 'touchstart'].forEach(event => {
        document.addEventListener(event, playAudio, { once: true });
    });
}

function setupUserInteraction() {
    // Ensure audio unmutes on first interaction
    const events = ['click', 'keydown', 'touchstart'];
    const unmute = () => {
        if (!hasUserInteracted && audioElement) {
            hasUserInteracted = true;
            if (!isSoundMuted) {
                audioElement.play().catch(() => {});
            }
            events.forEach(e => document.removeEventListener(e, unmute));
        }
    };
    events.forEach(e => document.addEventListener(e, unmute, { once: true }));
}

function startCoinFlip(onComplete) {
    const overlay = document.getElementById('coinOverlay');
    const coin = document.getElementById('coin');
    const label = document.getElementById('coinLabel');
    const faceViet = document.querySelector('.coin-viet img');
    const faceDich = document.querySelector('.coin-dich img');
    if (!overlay || !coin || !label) return;

    const neutralSrc = 'asset/images/xu.webp';
    const vietSrc = 'asset/images/xuviet-new.webp';
    const dichSrc = 'asset/images/xudich-new.webp';

    if (faceViet) faceViet.src = neutralSrc;
    if (faceDich) faceDich.src = neutralSrc;

    overlay.classList.add('active');
    coin.classList.remove('show-viet', 'show-dich');
    coin.classList.add('spinning');
    label.textContent = 'Đang chọn phe...';

    const result = Math.random() < 0.5 ? 'viet' : 'dich';

    setTimeout(() => {
        coin.classList.remove('spinning');
        const finalSrc = result === 'viet' ? vietSrc : dichSrc;
        if (faceViet) faceViet.src = finalSrc;
        if (faceDich) faceDich.src = finalSrc;
        coin.classList.add(result === 'viet' ? 'show-viet' : 'show-dich');
        label.textContent = result === 'viet' ? 'Phe Việt' : 'Phe Địch';

        setTimeout(() => {
            overlay.classList.remove('active');
            if (typeof onComplete === 'function') onComplete(result);
        }, 900);
    }, 1800);
}

function initArenaAfterFlip(playerSide) {
    const playerHandEl = document.getElementById('playerHand');
    const enemyHandEl = document.getElementById('enemyHand');
    if (!playerHandEl || !enemyHandEl) return;

    const playerDeckEl = document.getElementById('playerDeck');
    const enemyDeckEl = document.getElementById('enemyDeck');

    const opponentSide = playerSide === 'viet' ? 'dich' : 'viet';

    const playerDeck = buildDeck(playerSide);
    const enemyDeck = buildDeck(opponentSide);

    const playerHand = playerDeck.splice(0, HAND_SIZE);
    const enemyHand = enemyDeck.splice(0, HAND_SIZE);

    if (playerDeckEl) renderDeckStack(playerDeckEl, playerDeck.length);
    if (enemyDeckEl) renderDeckStack(enemyDeckEl, enemyDeck.length);

    // Update deck counter display
    const deckCounterEl = document.querySelector('.deck-count .deck-counter');
    if (deckCounterEl) {
        deckCounterEl.textContent = String(playerDeck.length).padStart(2, '0');
    }

    const playerStartDelay = 320;
    dealHand(playerHandEl, playerHand, playerStartDelay, false);

    const enemyStartDelay = playerStartDelay + HAND_SIZE * DEAL_INTERVAL + 260;
    dealHand(enemyHandEl, enemyHand, enemyStartDelay, false);
}

function buildDeck(side) {
    const list = CARD_LIBRARY[side];
    if (!list) return [];
    return list.map(card => ({
        id: card.id,
        image: normalizeImagePath(card.image),
        attack: card.attack,
        defense: card.defense
    }));
}

function renderDeckStack(container, remainingCount) {
    if (!container) return;
    container.innerHTML = '';

    const stackCount = Math.max(0, remainingCount);
    for (let i = 0; i < stackCount; i += 1) {
        const card = document.createElement('div');
        card.className = 'deck-card';
        card.style.setProperty('--i', i);
        card.style.zIndex = i + 1;
        container.appendChild(card);
    }

    if (stackCount > 0) {
        const counter = document.createElement('div');
        counter.className = 'deck-counter';
        counter.textContent = stackCount;
        container.appendChild(counter);
    }
}

function dealHand(targetHand, cardList, startDelay = 0, faceDown = false) {
    if (!targetHand) return;
    targetHand.innerHTML = '';
    cardList.forEach((cardInfo, idx) => {
        const card = createCard(cardInfo, faceDown);
        targetHand.appendChild(card);

        const dealTime = startDelay + idx * DEAL_INTERVAL;
        setTimeout(() => {
            card.classList.add('dealt');
            setTimeout(() => {
                if (!faceDown) card.classList.add('revealed');
            }, 160);
        }, dealTime);
    });
}

function createCard(cardInfo, faceDown) {
    const card = document.createElement('div');
    card.className = `card${faceDown ? ' face-down' : ''}`;
    card.dataset.id = cardInfo.id;
    if (cardInfo.attack) card.dataset.attack = cardInfo.attack;
    if (cardInfo.defense) card.dataset.defense = cardInfo.defense;
    const imageUrl = normalizeImagePath(cardInfo.image) || CARD_BACK;
    if (!faceDown) {
        card.style.setProperty('--card-image', `url(${imageUrl})`);
    } else {
        card.style.backgroundImage = `url(${CARD_BACK})`;
    }
    return card;
}

function normalizeImagePath(src) {
    if (!src) return '';
    const cleaned = src.replace(/^\.+\//, '').replace(/^\/+/, '');
    if (/^https?:\/\//i.test(cleaned)) return cleaned;
    if (cleaned.startsWith('../')) return cleaned;
    if (cleaned.startsWith('asset/')) return `../${cleaned}`;
    return `../asset/${cleaned}`;
}

// Settings Panel Functions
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
    
    if (isSoundMuted) {
        audioElement.pause();
        toggle.classList.remove('active');
    } else {
        audioElement.play().catch(() => {});
        toggle.classList.add('active');
    }
}

function changeVolume(value) {
    if (!audioElement) return;
    audioElement.volume = value / 100;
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
    window.location.href = 'menu.html';
}
