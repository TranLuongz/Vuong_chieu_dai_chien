// Coin flip + dealing logic for arena

const HAND_SIZE = 3;
const DEAL_INTERVAL = 280; // ms between each dealt card
const CARD_BACK = '../asset/images/baichuarut.webp';

let audioElement = null;
let isSoundMuted = false;
let hasUserInteracted = false;

const CARD_LIBRARY = {
    viet: [
        { id: 'pheviet1', image: 'asset/images/pheviet/pheviet1.webp', attack: 260, defense: 240 },
        { id: 'pheviet2', image: 'asset/images/pheviet/pheviet2.webp', attack: 240, defense: 260 },
        { id: 'pheviet3', image: 'asset/images/pheviet/pheviet3.webp', attack: 0, defense: 100},
        { id: 'pheviet4', image: 'asset/images/pheviet/pheviet4.webp', attack: 0, defense: 75},
        { id: 'pheviet5', image: 'asset/images/pheviet/pheviet5.webp', attack: 110, defense: 40 },
        { id: 'pheviet6', image: 'asset/images/pheviet/pheviet6.webp', attack: 150, defense: 100 },
        { id: 'pheviet7', image: 'asset/images/pheviet/pheviet7.webp', attack: 190, defense: 60 },
        { id: 'pheviet8', image: 'asset/images/pheviet/pheviet8.webp', attack: 215, defense: 35 }
    ],
    dich: [
        { id: 'phedich1', image: 'asset/images/phedich/phedich1.webp', attack: 280, defense: 220 },
        { id: 'phedich2', image: 'asset/images/phedich/phedich2.webp', attack: 335, defense: 165 },
        { id: 'phedich3', image: 'asset/images/phedich/phedich3.webp', attack: 0, defense: 65 },
        { id: 'phedich4', image: 'asset/images/phedich/phedich4.webp', attack: 80, defense: 0 },
        { id: 'phedich5', image: 'asset/images/phedich/phedich5.webp', attack: 125, defense: 25 },
        { id: 'phedich6', image: 'asset/images/phedich/phedich6.webp', attack: 210, defense: 40 },
        { id: 'phedich7', image: 'asset/images/phedich/phedich7.webp', attack: 195, defense: 55 },
        { id: 'phedich8', image: 'asset/images/phedich/phedich8.webp', attack: 225, defense: 25 }
    ]
};

const TOTAL_CARDS = CARD_LIBRARY.viet.length;

// Game state variables
let gameState = {
    playerDeck: [],
    enemyDeck: [],
    playerHand: [],
    enemyHand: [],
    playerSide: null,
    enemySide: null,
    selectedCards: [],
    isPlayerTurn: true,
    hasPlayedThisTurn: false,
    hasDrawnThisTurn: false,
    turnTimer: 45,
    timerInterval: null,
    playerPlayedCards: [],
    enemyPlayedCards: [],
    playerHP: 500,
    enemyHP: 500,
    gameOver: false,
    winner: null,
    gameMode: 'pvp', // 'pvp' or 'pve'
    selectedPVESide: null // for PVE: 'viet' or 'dich'
};

// Cards that can play with another card
const COMBO_CARDS = ['pheviet3', 'pheviet4', 'phedich3', 'phedich4'];

document.addEventListener('DOMContentLoaded', () => {
    initializeAudio();
    setupUserInteraction();
    
    // Check if PVE mode
    const gameMode = sessionStorage.getItem('vt_selected_mode') || 'pvp';
    gameState.gameMode = gameMode;
    
    if (gameMode === 'pve') {
        // PVE mode - show coin with select button, no spinning
        startPVECoinFlip();
    } else {
        // PVP mode - normal coin flip
        startCoinFlip(initArenaAfterFlip);
    }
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

// PVE Coin Flip - static display with button
function startPVECoinFlip() {
    const overlay = document.getElementById('coinOverlay');
    const coin = document.getElementById('coin');
    const label = document.getElementById('coinLabel');
    const pveCoinSelectBtn = document.getElementById('pveCoinSelectBtn');
    const faceViet = document.querySelector('.coin-viet img');
    const faceDich = document.querySelector('.coin-dich img');
    
    if (!overlay || !coin || !label || !pveCoinSelectBtn) return;

    const neutralSrc = 'asset/images/xu.webp';
    if (faceViet) faceViet.src = neutralSrc;
    if (faceDich) faceDich.src = neutralSrc;

    overlay.classList.add('active');
    coin.classList.remove('show-viet', 'show-dich', 'spinning');
    label.textContent = ''; // Empty label for PVE
    
    // Show select button after a short delay
    setTimeout(() => {
        pveCoinSelectBtn.classList.remove('hidden');
    }, 400);
}

function openPVESideSelectionArena() {
    const modal = document.getElementById('arenaPVESideModal');
    if (!modal) return;
    modal.classList.remove('hidden');
}

function closePVESideSelectionArena() {
    const modal = document.getElementById('arenaPVESideModal');
    if (!modal) return;
    modal.classList.add('hidden');
}

function selectArenaPVESide(side) {
    gameState.selectedPVESide = side;
    closePVESideSelectionArena();
    
    // Close coin overlay and start game
    const overlay = document.getElementById('coinOverlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
    
    // Start game with selected side
    setTimeout(() => {
        initArenaAfterFlip(side);
    }, 400);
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

    gameState.playerSide = playerSide;
    gameState.enemySide = opponentSide;
    gameState.playerDeck = buildDeck(playerSide);
    gameState.enemyDeck = buildDeck(opponentSide);

    gameState.playerHand = gameState.playerDeck.splice(0, HAND_SIZE);
    gameState.enemyHand = gameState.enemyDeck.splice(0, HAND_SIZE);

    if (playerDeckEl) renderDeckStack(playerDeckEl, gameState.playerDeck.length);
    if (enemyDeckEl) renderDeckStack(enemyDeckEl, gameState.enemyDeck.length);

    // Update deck counter display
    const deckCounterEl = document.querySelector('.deck-count .deck-counter');
    if (deckCounterEl) {
        deckCounterEl.textContent = String(gameState.playerDeck.length).padStart(2, '0');
    }

    const playerStartDelay = 320;
    dealHand(playerHandEl, gameState.playerHand, playerStartDelay, false);

    const enemyStartDelay = playerStartDelay + HAND_SIZE * DEAL_INTERVAL + 260;
    dealHand(enemyHandEl, gameState.enemyHand, enemyStartDelay, true);

    // Start game after dealing cards
    setTimeout(() => {
        initializeGameControls();
        startPlayerTurn(true); // First turn
    }, enemyStartDelay + HAND_SIZE * DEAL_INTERVAL + 500);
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

    // Always show at least 1 card (face-down placeholder)
    const stackCount = Math.max(1, remainingCount);
    for (let i = 0; i < stackCount; i += 1) {
        const card = document.createElement('div');
        card.className = 'deck-card';
        card.style.setProperty('--i', i);
        card.style.zIndex = i + 1;
        container.appendChild(card);
    }

    // Only show counter if there are actual cards remaining
    if (remainingCount > 0) {
        const counter = document.createElement('div');
        counter.className = 'deck-counter';
        counter.textContent = remainingCount;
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
    }
    // face-down cards use CSS background-image from .face-down class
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

// Initialize game controls
function initializeGameControls() {
    const playerHandEl = document.getElementById('playerHand');
    const drawBtn = document.querySelector('.draw-btn');
    const attackBtn = document.querySelector('.attack-btn');

    // Add click handlers to player cards
    if (playerHandEl) {
        playerHandEl.addEventListener('click', handleCardClick);
    }

    // Enable draw button for manual drawing
    if (drawBtn) {
        drawBtn.addEventListener('click', handleDrawCard);
        drawBtn.style.opacity = '1';
        drawBtn.style.pointerEvents = 'auto';
        drawBtn.title = 'Rút bài từ bộ bài';
    }

    // Attack button
    if (attackBtn) {
        attackBtn.addEventListener('click', handleAttack);
    }
}

// Handle card selection
function handleCardClick(e) {
    if (!gameState.isPlayerTurn) return;
    
    const card = e.target.closest('.card');
    if (!card) return;

    const cardId = card.dataset.id;
    
    // Check if card is already selected
    const selectedIndex = gameState.selectedCards.findIndex(c => c === cardId);
    
    if (selectedIndex !== -1) {
        // Deselect card
        gameState.selectedCards.splice(selectedIndex, 1);
        card.classList.remove('selected');
    } else {
        // Check selection rules
        const canSelect = canSelectCard(cardId);
        if (canSelect) {
            gameState.selectedCards.push(cardId);
            card.classList.add('selected');
        }
    }
}

// Check if card can be selected based on combo rules
function canSelectCard(cardId) {
    if (gameState.selectedCards.length === 0) return true;
    
    if (gameState.selectedCards.length === 1) {
        const firstCard = gameState.selectedCards[0];
        // Allow second selection if either first or new one is combo card
        return COMBO_CARDS.includes(firstCard) || COMBO_CARDS.includes(cardId);
    }
    
    // Already have 2 cards selected
    return false;
}

// Handle draw card
function handleDrawCard() {
    if (!gameState.isPlayerTurn) return;
    if (gameState.hasDrawnThisTurn) return; // Chỉ rút 1 lá/lượt
    if (gameState.playerDeck.length === 0) return;
    
    // Draw one card
    const drawnCard = gameState.playerDeck.shift();
    gameState.playerHand.push(drawnCard);
    gameState.hasDrawnThisTurn = true;
    
    // Update deck counter
    const deckCounterEl = document.querySelector('.deck-count .deck-counter');
    if (deckCounterEl) {
        deckCounterEl.textContent = String(gameState.playerDeck.length).padStart(2, '0');
    }
    
    // Re-render player hand
    const playerHandEl = document.getElementById('playerHand');
    if (playerHandEl) {
        renderHand(playerHandEl, gameState.playerHand, false);
    }
    
    // Update deck stack display
    const playerDeckEl = document.getElementById('playerDeck');
    if (playerDeckEl) {
        renderDeckStack(playerDeckEl, gameState.playerDeck.length);
    }
    
    // Disable draw button after drawing
    const drawBtn = document.querySelector('.draw-btn');
    if (drawBtn) {
        const btnText = drawBtn.querySelector('span');
        drawBtn.style.opacity = '0.5';
        drawBtn.style.pointerEvents = 'none';
        // Check if deck is now empty
        if (gameState.playerDeck.length === 0 && btnText) {
            btnText.textContent = 'Hết bài';
        }
    }
}

// Auto play cards when time runs out
function autoPlayCards() {
    if (gameState.playerHand.length === 0) {
        endPlayerTurn();
        return;
    }
    
    // Randomly select 1 or 2 cards to play
    const numCards = Math.min(gameState.playerHand.length, Math.random() < 0.3 ? 2 : 1);
    const selectedCards = [];
    
    // Pick random cards
    for (let i = 0; i < numCards; i++) {
        const availableCards = gameState.playerHand.filter(c => !selectedCards.includes(c.id));
        if (availableCards.length > 0) {
            const randomCard = availableCards[Math.floor(Math.random() * availableCards.length)];
            selectedCards.push(randomCard.id);
        }
    }
    
    if (selectedCards.length > 0) {
        gameState.selectedCards = selectedCards;
        handleAttack();
    } else {
        endPlayerTurn();
    }
}

// Handle attack
function handleAttack() {
    if (!gameState.isPlayerTurn) return;
    if (gameState.hasPlayedThisTurn) return;
    if (gameState.selectedCards.length === 0) return;
    
    // Store card info
    gameState.playerPlayedCards = gameState.selectedCards.map(cardId => {
        return gameState.playerHand.find(c => c.id === cardId);
    });
    
    // Display face-down cards
    displayPlayedCards('player');
    
    // Remove played cards from hand
    gameState.selectedCards.forEach(cardId => {
        const cardIndex = gameState.playerHand.findIndex(c => c.id === cardId);
        if (cardIndex !== -1) {
            gameState.playerHand.splice(cardIndex, 1);
        }
    });
    
    // Clear selection
    gameState.selectedCards = [];
    gameState.hasPlayedThisTurn = true;
    
    // Re-render player hand
    const playerHandEl = document.getElementById('playerHand');
    if (playerHandEl) {
        renderHand(playerHandEl, gameState.playerHand, false);
    }
    
    // End turn
    endPlayerTurn();
}

// Play cards to the center
function playCards(cardIds, side) {
    const arenaStage = document.getElementById('arenaStage');
    if (!arenaStage) return;
    
    // Create battle area if not exists
    let battleArea = document.getElementById('battleArea');
    if (!battleArea) {
        battleArea = document.createElement('div');
        battleArea.id = 'battleArea';
        battleArea.className = 'battle-area';
        arenaStage.appendChild(battleArea);
    }
    
    // Clear previous cards
    battleArea.innerHTML = '';

    // Ensure row for this side
    const row = document.createElement('div');
    row.className = `battle-row ${side}`;
    battleArea.appendChild(row);
    
    // Add played cards to battle row
    cardIds.forEach((cardId, index) => {
        const sourceHand = side === 'enemy' ? gameState.enemyHand : gameState.playerHand;
        const cardInfo = sourceHand.find(c => c.id === cardId);
        if (cardInfo) {
            const card = createCard(cardInfo, false);
            card.classList.add('dealt', 'played');
            card.style.animationDelay = `${index * 0.1}s`;
            card.addEventListener('click', () => showCardModal(cardInfo));
            row.appendChild(card);
        }
    });
}

// Display face-down played cards
function displayPlayedCards(side) {
    const arenaStage = document.getElementById('arenaStage');
    if (!arenaStage) return;
    
    let battleArea = document.getElementById('battleArea');
    if (!battleArea) {
        battleArea = document.createElement('div');
        battleArea.id = 'battleArea';
        battleArea.className = 'battle-area';
        arenaStage.appendChild(battleArea);
    }
    
    const playedCards = side === 'enemy' ? gameState.enemyPlayedCards : gameState.playerPlayedCards;

    // Ensure a dedicated row per side
    let row = battleArea.querySelector(`.battle-row.${side}`);
    if (!row) {
        row = document.createElement('div');
        row.className = `battle-row ${side}`;
        if (side === 'enemy' && battleArea.firstChild) {
            battleArea.insertBefore(row, battleArea.firstChild);
        } else {
            battleArea.appendChild(row);
        }
    }
    row.innerHTML = '';
    
    playedCards.forEach((cardInfo, index) => {
        const cardEl = document.createElement('div');
        cardEl.className = 'card dealt played face-down';
        cardEl.style.animationDelay = `${index * 0.1}s`;
        cardEl.dataset.id = cardInfo.id;
        cardEl.title = 'Click để xem chi tiết';
        cardEl.addEventListener('click', () => showCardModal(cardInfo));
        row.appendChild(cardEl);
    });
}

// Reveal and calculate damage
function revealAndResolve() {
    const battleArea = document.getElementById('battleArea');
    if (!battleArea) return;
    
    // Replace face-down with actual cards
    battleArea.innerHTML = '';

    // Prepare rows
    const enemyRow = document.createElement('div');
    enemyRow.className = 'battle-row enemy';
    const playerRow = document.createElement('div');
    playerRow.className = 'battle-row player';
    battleArea.appendChild(enemyRow);
    battleArea.appendChild(playerRow);
    
    // Show enemy cards (top)
    gameState.enemyPlayedCards.forEach((cardInfo, index) => {
        const card = createCard(cardInfo, false);
        card.classList.add('dealt', 'played');
        card.style.animationDelay = `${index * 0.1}s`;
        card.addEventListener('click', () => showCardModal(cardInfo));
        enemyRow.appendChild(card);
    });
    
    // Show player cards (bottom)
    gameState.playerPlayedCards.forEach((cardInfo, index) => {
        const card = createCard(cardInfo, false);
        card.classList.add('dealt', 'played');
        card.style.animationDelay = `${(gameState.enemyPlayedCards.length + index) * 0.1}s`;
        card.addEventListener('click', () => showCardModal(cardInfo));
        playerRow.appendChild(card);
    });
    
    // Calculate damage
    setTimeout(() => {
        const damage = calculateDamage(gameState.playerPlayedCards, gameState.enemyPlayedCards);
        applyDamage(damage);
        
        // Show popup
        setTimeout(() => {
            showDamagePopup(damage);
            
            // Clear battle area after popup
            setTimeout(() => {
                battleArea.innerHTML = '';
                gameState.playerPlayedCards = [];
                gameState.enemyPlayedCards = [];
                
                // Check game over
                if (checkGameOver()) {
                    return;
                }
            }, 5500);
        }, 1000);
    }, gameState.playerPlayedCards.length * 100 + gameState.enemyPlayedCards.length * 100);
    console.log('Player played:', gameState.playerPlayedCards);
    console.log('Enemy played:', gameState.enemyPlayedCards);
    console.log('Damage calc:', calculateDamage(gameState.playerPlayedCards, gameState.enemyPlayedCards));
}

// Calculate damage based on cards played
function calculateDamage(playerCards, enemyCards) {
    const playerTotalAttack = playerCards.reduce((sum, c) => sum + (c.attack || 0), 0);
    const enemyTotalDefense = enemyCards.reduce((sum, c) => sum + (c.defense || 0), 0);
    const playerDamage = Math.max(0, playerTotalAttack - enemyTotalDefense);
    
    const enemyTotalAttack = enemyCards.reduce((sum, c) => sum + (c.attack || 0), 0);
    const playerTotalDefense = playerCards.reduce((sum, c) => sum + (c.defense || 0), 0);
    const enemyDamage = Math.max(0, enemyTotalAttack - playerTotalDefense);
    
    return { playerDamage, enemyDamage };
}

// Apply damage to HP
function applyDamage(damage) {
    gameState.playerHP -= damage.enemyDamage;
    gameState.enemyHP -= damage.playerDamage;
    
    gameState.playerHP = Math.max(0, gameState.playerHP);
    gameState.enemyHP = Math.max(0, gameState.enemyHP);
    
    // Update HP display with animation
    updateHPDisplay();
}

// Update HP display
function updateHPDisplay() {
    const playerHPEl = document.querySelector('.nameplate.player .hp');
    const enemyHPEl = document.querySelector('.nameplate.opponent .hp');
    
    if (playerHPEl) playerHPEl.textContent = `Máu: ${gameState.playerHP}`;
    if (enemyHPEl) enemyHPEl.textContent = `Máu: ${gameState.enemyHP}`;
}

// Show damage popup
function showDamagePopup(damage) {
    // Build full-screen overlay to allow click-outside to close
    const overlay = document.createElement('div');
    overlay.className = 'damage-overlay';

    // Damage numbers for display: negative values indicate HP lost
    const youDelta = damage.enemyDamage > 0 ? `-${damage.enemyDamage}` : '0';
    const enemyDelta = damage.playerDamage > 0 ? `-${damage.playerDamage}` : '0';

    const popup = document.createElement('div');
    popup.className = 'damage-popup';
    popup.innerHTML = `
        <div class="damage-title">THỐNG KÊ SÁT THƯƠNG</div>
        <div class="damage-columns">
            <div class="col">
                <div class="col-title">BẠN</div>
                <div class="col-value">${youDelta}</div>
            </div>
            <div class="col">
                <div class="col-title">ĐỊCH</div>
                <div class="col-value enemy">${enemyDelta}</div>
            </div>
        </div>
    `;

    // Prevent overlay close when clicking on popup
    popup.addEventListener('click', (e) => e.stopPropagation());

    overlay.appendChild(popup);
    document.body.appendChild(overlay);

    // Auto close after 5s
    const autoClose = setTimeout(() => {
        overlay.classList.add('fade-out');
        setTimeout(() => overlay.remove(), 300);
    }, 5000);

    // Click outside to close immediately
    overlay.addEventListener('click', () => {
        clearTimeout(autoClose);
        overlay.remove();
    });
}

// Check if game is over
function checkGameOver() {
    if (gameState.playerHP <= 0 || gameState.enemyHP <= 0 || 
        (gameState.playerDeck.length === 0 && gameState.playerHand.length === 0) ||
        (gameState.enemyDeck.length === 0 && gameState.enemyHand.length === 0)) {
        
        gameState.gameOver = true;
        
        // Determine winner
        let winner = null;
        if (gameState.playerHP > gameState.enemyHP) {
            winner = 'player';
        } else if (gameState.enemyHP > gameState.playerHP) {
            winner = 'enemy';
        } else {
            winner = 'draw';
        }
        
        showGameOverScreen(winner);
        return true;
    }
    return false;
}

// Show game over screen
function showGameOverScreen(winner) {
    const overlay = document.createElement('div');
    overlay.className = 'game-over-overlay';
    
    const titleText = winner === 'player' ? 'Chiến Thắng' : winner === 'enemy' ? 'Thua Cuộc' : 'Hòa';
    
    overlay.innerHTML = `
        <div class="game-over-content">
            <div class="game-over-title">${titleText}</div>
            <div class="game-over-buttons">
                <button class="game-btn play-again-btn" onclick="location.reload()">
                    <img src="asset/images/buttonxacnhan.webp" alt="Chơi Tiếp">
                    <span>Chơi Tiếp</span>
                </button>
                <button class="game-btn exit-btn" onclick="location.href='menu.html'">
                    <img src="asset/images/buttonxacnhan.webp" alt="Thoát">
                    <span>Thoát</span>
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
}

// Show card detail modal
function showCardModal(cardInfo) {
    const modal = document.createElement('div');
    modal.className = 'card-modal';
    modal.innerHTML = `
        <div class="modal-backdrop" onclick="this.parentElement.remove()"></div>
        <div class="modal-card-only"></div>
    `;
    document.body.appendChild(modal);

    // Create a real card element so it looks identical, just larger
    const cardEl = createCard(cardInfo, false);
    cardEl.classList.add('dealt');
    modal.querySelector('.modal-card-only').appendChild(cardEl);

    // Close when clicking backdrop
    modal.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-backdrop')) {
            modal.remove();
        }
    });
}

// Render hand without animation
function renderHand(container, cards, faceDown) {
    if (!container) return;
    container.innerHTML = '';
    cards.forEach(cardInfo => {
        const card = createCard(cardInfo, faceDown);
        card.classList.add('dealt');
        // Add swipe/drag up gesture to show card detail modal
        if (!faceDown) {
            addCardGestureListener(card, cardInfo);
        }
        container.appendChild(card);
    });
}

// Add swipe/drag up listener to card
function addCardGestureListener(cardEl, cardInfo) {
    let touchStartY = 0;
    let touchEndY = 0;
    
    // For touch devices
    cardEl.addEventListener('touchstart', (e) => {
        touchStartY = e.touches[0].clientY;
    }, { passive: true });
    
    cardEl.addEventListener('touchend', (e) => {
        touchEndY = e.changedTouches[0].clientY;
        const swipeDistance = touchStartY - touchEndY;
        // Swipe up by at least 50px
        if (swipeDistance > 50) {
            showCardModal(cardInfo);
        }
    }, { passive: true });
    
    // For mouse drag up (press and drag)
    let isMouseDown = false;
    let mouseStartY = 0;
    
    cardEl.addEventListener('mousedown', (e) => {
        isMouseDown = true;
        mouseStartY = e.clientY;
    });
    
    cardEl.addEventListener('mousemove', (e) => {
        if (isMouseDown) {
            const dragDistance = mouseStartY - e.clientY;
            // Show card when dragging up by 30px
            if (dragDistance > 30) {
                isMouseDown = false;
                showCardModal(cardInfo);
            }
        }
    });
    
    cardEl.addEventListener('mouseup', () => {
        isMouseDown = false;
    });
    
    cardEl.addEventListener('mouseleave', () => {
        isMouseDown = false;
    });
}

// Choose enemy cards to play: one card, or two if combo card involved
function chooseEnemyPlay() {
    const hand = gameState.enemyHand.slice();
    if (hand.length === 0) return [];
    
    // Pick a random card
    const first = hand[Math.floor(Math.random() * hand.length)].id;
    
    // Determine if can play two cards
    if (hand.length > 1 && COMBO_CARDS.includes(first)) {
        const others = hand.filter(c => c.id !== first);
        const second = others[Math.floor(Math.random() * others.length)].id;
        return [first, second];
    }
    
    // 20% chance to try combo by picking special as second if first not special
    if (hand.length > 1 && !COMBO_CARDS.includes(first)) {
        const specials = hand.filter(c => COMBO_CARDS.includes(c.id));
        if (specials.length > 0 && Math.random() < 0.2) {
            const second = specials[Math.floor(Math.random() * specials.length)].id;
            return [first, second];
        }
    }
    
    return [first];
}

// Timer functions
function startTurnTimer() {
    gameState.turnTimer = 45;
    updateTimerDisplay();
    
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }
    
    gameState.timerInterval = setInterval(() => {
        gameState.turnTimer--;
        updateTimerDisplay();
        
        if (gameState.turnTimer <= 0) {
            clearInterval(gameState.timerInterval);
            if (gameState.isPlayerTurn) {
                // Tự động rút bài nếu chưa rút
                if (!gameState.hasDrawnThisTurn && gameState.playerDeck.length > 0) {
                    handleDrawCard();
                }
                
                // Tự động đánh nếu chưa đánh và có bài
                if (!gameState.hasPlayedThisTurn && gameState.playerHand.length > 0) {
                    autoPlayCards();
                } else {
                    endPlayerTurn();
                }
            } else {
                endEnemyTurn();
            }
        }
    }, 1000);
}

function updateTimerDisplay() {
    const timerText = document.querySelector('.timer-text');
    if (timerText) {
        timerText.textContent = `${gameState.turnTimer} s`;
    }
}

// Start player turn (no auto-draw)
function startPlayerTurn(isFirstTurn = false) {
    if (gameState.gameOver) return;
    
    gameState.isPlayerTurn = true;
    gameState.hasPlayedThisTurn = false;
    gameState.hasDrawnThisTurn = false;
    
    // Check game over before turn
    if (checkGameOver()) return;
    
    // Enable/disable draw button based on deck status
    const drawBtn = document.querySelector('.draw-btn');
    if (drawBtn) {
        const btnText = drawBtn.querySelector('span');
        if (gameState.playerDeck.length === 0) {
            // No cards left - disable and change text
            drawBtn.style.opacity = '0.5';
            drawBtn.style.pointerEvents = 'none';
            if (btnText) btnText.textContent = 'Hết bài';
        } else {
            // Cards available - enable button
            drawBtn.style.opacity = '1';
            drawBtn.style.pointerEvents = 'auto';
            if (btnText) btnText.textContent = 'Rút bài';
        }
    }
    
    // Player must manually draw card by clicking draw button
    // No auto-draw for player
    
    startTurnTimer();
}

// End player turn
function endPlayerTurn() {
    gameState.isPlayerTurn = false;
    gameState.selectedCards = [];
    
    // Clear selected state from cards
    const playerCards = document.querySelectorAll('#playerHand .card');
    playerCards.forEach(card => card.classList.remove('selected'));
    
    // Start enemy turn
    setTimeout(() => {
        startEnemyTurn();
    }, 500);
}

// Enemy turn (simple AI)
function startEnemyTurn() {
    if (gameState.gameOver) return;
    
    // Enemy draws a card at start of turn
    if (gameState.enemyDeck.length > 0) {
        const drawnCard = gameState.enemyDeck.shift();
        gameState.enemyHand.push(drawnCard);
        
        const enemyHandEl = document.getElementById('enemyHand');
        if (enemyHandEl) {
            renderHand(enemyHandEl, gameState.enemyHand, true);
        }
    }
    
    startTurnTimer();
    
    setTimeout(() => {
        // Enemy chooses cards to play
        const chosenIds = chooseEnemyPlay();
        if (chosenIds.length > 0) {
            // Store card info
            gameState.enemyPlayedCards = chosenIds.map(cardId => {
                return gameState.enemyHand.find(c => c.id === cardId);
            });
            
            // Display face-down cards
            displayPlayedCards('enemy');
            
            // Remove from enemy hand
            chosenIds.forEach(cardId => {
                const idx = gameState.enemyHand.findIndex(c => c.id === cardId);
                if (idx !== -1) gameState.enemyHand.splice(idx, 1);
            });
            
            // Re-render enemy hand face-down
            const enemyHandEl = document.getElementById('enemyHand');
            if (enemyHandEl) {
                renderHand(enemyHandEl, gameState.enemyHand, true);
            }
        }
        
        // Now reveal and resolve
        revealAndResolve();
        
        // Finish enemy turn after all resolve
        setTimeout(() => {
            endEnemyTurn();
        }, 8000);
    }, 1500);
}

function endEnemyTurn() {
    if (gameState.gameOver) return;
    startPlayerTurn();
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
