// Main Game Logic

class Game {
    constructor() {
        // Game state
        this.playerHealth = 20;
        this.aiHealth = 20;
        this.playerMana = 1;
        this.playerMaxMana = 1;
        this.aiMana = 1;
        this.aiMaxMana = 1;
        this.turn = 1;
        this.isPlayerTurn = true;
        
        // Decks and hands
        this.playerDeck = createDeck();
        this.aiDeck = createDeck();
        this.playerHand = [];
        this.aiHand = [];
        this.playerBoard = [];
        this.aiBoard = [];
        
        // Selected card
        this.selectedCard = null;
        this.selectedCardIndex = null;
        
        // AI
        this.ai = new GameAI(this);
        
        // Initialize
        this.init();
    }

    init() {
        // Draw starting hands
        for (let i = 0; i < 4; i++) {
            this.drawCard('player');
            this.drawCard('ai');
        }
        
        // Setup UI
        this.setupEventListeners();
        this.updateUI();
        this.addLog('🎮 Game bắt đầu! Chúc may mắn!', 'system');
    }

    setupEventListeners() {
        // End turn button
        document.getElementById('endTurnBtn').addEventListener('click', () => {
            if (this.isPlayerTurn) {
                this.endTurn();
            }
        });

        // Reset button
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetGame();
        });

        // Play again button
        document.getElementById('playAgainBtn').addEventListener('click', () => {
            this.resetGame();
            document.getElementById('gameOverModal').classList.add('hidden');
        });

        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', () => {
            if (confirm('Bạn có chắc muốn đăng xuất?')) {
                authSystem.logout();
                window.location.href = 'login.html';
            }
        });

        // Display user info
        this.displayUserInfo();
    }

    displayUserInfo() {
        const user = authSystem.getCurrentUser();
        if (user) {
            const userInfoElement = document.getElementById('userInfo');
            const winRate = user.stats.gamesPlayed > 0 
                ? ((user.stats.gamesWon / user.stats.gamesPlayed) * 100).toFixed(1) 
                : 0;
            userInfoElement.innerHTML = `
                <strong>👤 ${user.username}</strong> | 
                <span>🎮 ${user.stats.gamesPlayed} | ✅ ${user.stats.gamesWon} | ❌ ${user.stats.gamesLost} | 📊 ${winRate}%</span>
            `;
        }
    }

    // Draw card
    drawCard(player) {
        const deck = player === 'player' ? this.playerDeck : this.aiDeck;
        const hand = player === 'player' ? this.playerHand : this.aiHand;
        
        if (deck.length > 0 && hand.length < 10) {
            const card = deck.pop();
            hand.push(card);
            this.addLog(`${player === 'player' ? '👤' : '🤖'} Rút 1 lá bài`, 'system');
        } else if (deck.length === 0) {
            // Fatigue damage
            const damage = hand.length + 1;
            if (player === 'player') {
                this.playerHealth -= damage;
                this.addLog(`⚠️ Bạn hết bài! Nhận ${damage} sát thương!`, 'system');
            } else {
                this.aiHealth -= damage;
                this.addLog(`⚠️ AI hết bài! Nhận ${damage} sát thương!`, 'system');
            }
            this.checkGameOver();
        }
    }

    // Update UI
    updateUI() {
        // Update stats
        document.getElementById('playerHealth').textContent = this.playerHealth;
        document.getElementById('aiHealth').textContent = this.aiHealth;
        document.getElementById('playerMana').textContent = `${this.playerMana}/${this.playerMaxMana}`;
        document.getElementById('aiMana').textContent = `${this.aiMana}/${this.aiMaxMana}`;
        document.getElementById('playerDeckCount').textContent = this.playerDeck.length;
        document.getElementById('aiDeckCount').textContent = this.aiDeck.length;
        
        // Update hands
        this.renderHand('player');
        this.renderHand('ai');
        
        // Update boards
        this.renderBoard('player');
        this.renderBoard('ai');
        
        // Update turn indicator
        const turnIndicator = document.getElementById('turnIndicator');
        turnIndicator.textContent = this.isPlayerTurn ? '🎯 Lượt của bạn' : '🤖 Lượt của AI';
        
        // Enable/disable end turn button
        document.getElementById('endTurnBtn').disabled = !this.isPlayerTurn;
    }

    // Render hand
    renderHand(player) {
        const hand = player === 'player' ? this.playerHand : this.aiHand;
        const handElement = document.getElementById(player === 'player' ? 'playerHand' : 'aiHand');
        
        handElement.innerHTML = '';
        
        hand.forEach((card, index) => {
            const cardElement = this.createCardElement(card, player, 'hand', index);
            handElement.appendChild(cardElement);
        });
    }

    // Render board
    renderBoard(player) {
        const board = player === 'player' ? this.playerBoard : this.aiBoard;
        const boardElement = document.getElementById(player === 'player' ? 'playerBoard' : 'aiBoard');
        
        boardElement.innerHTML = '';
        
        board.forEach((card, index) => {
            const cardElement = this.createCardElement(card, player, 'board', index);
            boardElement.appendChild(cardElement);
        });
    }

    // Create card element
    createCardElement(card, player, location, index) {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card';
        
        // Check if card can be played (for hand cards)
        if (location === 'hand' && player === 'player') {
            const mana = this.playerMana;
            if (card.cost > mana) {
                cardDiv.classList.add('cant-play');
            } else {
                cardDiv.addEventListener('click', () => this.selectCard(index));
            }
        }
        
        // Check if unit can attack (for board cards)
        if (location === 'board' && player === 'player' && this.isPlayerTurn && !card.hasAttacked) {
            cardDiv.classList.add('can-attack');
            cardDiv.addEventListener('click', () => this.selectAttacker(index));
        }
        
        // Mark attacked units
        if (location === 'board' && card.hasAttacked) {
            cardDiv.classList.add('attacked');
        }
        
        // Card content (hide for AI hand)
        if (player === 'ai' && location === 'hand') {
            cardDiv.innerHTML = '<div class="card-back"></div>';
        } else {
            cardDiv.innerHTML = `
                <div class="card-content">
                    <div class="card-header">
                        <div class="card-cost">${card.cost}</div>
                        <div class="card-name">${card.name}</div>
                    </div>
                    <div class="card-image">${card.icon}</div>
                    ${card.type === CARD_TYPES.UNIT ? `
                        <div class="card-stats">
                            <div class="card-stat">⚔️ ${card.attack}</div>
                            <div class="card-stat">❤️ ${card.currentHealth}</div>
                        </div>
                    ` : ''}
                    <div class="card-description">${card.description}</div>
                </div>
            `;
        }
        
        return cardDiv;
    }

    // Select card from hand
    selectCard(index) {
        if (!this.isPlayerTurn) return;
        
        const card = this.playerHand[index];
        if (card.cost > this.playerMana) return;
        
        this.selectedCard = card;
        this.selectedCardIndex = index;
        
        // Play card
        if (card.type === CARD_TYPES.UNIT) {
            this.playUnit(index);
        } else if (card.type === CARD_TYPES.SPELL) {
            this.playSpell(index);
        }
    }

    // Play unit card
    playUnit(handIndex) {
        if (this.playerBoard.length >= 7) {
            this.addLog('⚠️ Board đầy! Không thể đánh thêm unit.', 'system');
            return;
        }
        
        const card = this.playerHand[handIndex];
        this.playerMana -= card.cost;
        this.playerHand.splice(handIndex, 1);
        this.playerBoard.push(card);
        
        this.addLog(`👤 Bạn triệu hồi ${card.name}!`, 'player');
        this.updateUI();
    }

    // Play spell card
    playSpell(handIndex) {
        const card = this.playerHand[handIndex];
        const effect = card.effect;
        
        this.playerMana -= card.cost;
        this.playerHand.splice(handIndex, 1);
        
        switch (effect.type) {
            case 'damage':
                this.aiHealth -= effect.value;
                this.addLog(`👤 Bạn dùng ${card.name} gây ${effect.value} sát thương!`, 'player');
                break;
            case 'heal':
                this.playerHealth = Math.min(20, this.playerHealth + effect.value);
                this.addLog(`👤 Bạn dùng ${card.name} hồi ${effect.value} HP!`, 'player');
                break;
            case 'buff':
                if (this.playerBoard.length > 0) {
                    // Buff unit đầu tiên (có thể cải thiện với selection UI)
                    this.playerBoard[0].attack += effect.value;
                    this.addLog(`👤 Bạn dùng ${card.name} tăng sức cho ${this.playerBoard[0].name}!`, 'player');
                }
                break;
            case 'destroy':
                if (this.aiBoard.length > 0) {
                    // Destroy unit đầu tiên (có thể cải thiện với selection UI)
                    const destroyed = this.aiBoard.shift();
                    this.addLog(`👤 Bạn dùng ${card.name} tiêu diệt ${destroyed.name}!`, 'player');
                }
                break;
        }
        
        this.updateUI();
        this.checkGameOver();
    }

    // Select attacker
    selectAttacker(boardIndex) {
        if (!this.isPlayerTurn) return;
        
        const attacker = this.playerBoard[boardIndex];
        if (attacker.hasAttacked) return;
        
        // Attack AI directly or choose target
        if (this.aiBoard.length > 0) {
            // For simplicity, attack first AI unit
            this.attackUnit(attacker, this.aiBoard[0]);
        } else {
            // Attack AI directly
            this.attackPlayer(attacker);
        }
    }

    // Attack unit
    attackUnit(attacker, defender) {
        this.addLog(`👤 ${attacker.name} (${attacker.attack}⚔️) tấn công ${defender.name} (${defender.currentHealth}❤️)!`, 'player');
        
        defender.currentHealth -= attacker.attack;
        attacker.currentHealth -= defender.attack;
        attacker.hasAttacked = true;
        
        // Check deaths
        if (defender.currentHealth <= 0) {
            const index = this.aiBoard.indexOf(defender);
            this.aiBoard.splice(index, 1);
            this.addLog(`💀 ${defender.name} bị tiêu diệt!`, 'system');
        }
        
        if (attacker.currentHealth <= 0) {
            const index = this.playerBoard.indexOf(attacker);
            this.playerBoard.splice(index, 1);
            this.addLog(`💀 ${attacker.name} bị tiêu diệt!`, 'system');
        }
        
        this.updateUI();
    }

    // Attack player
    attackPlayer(attacker) {
        this.aiHealth -= attacker.attack;
        attacker.hasAttacked = true;
        this.addLog(`👤 ${attacker.name} tấn công trực tiếp gây ${attacker.attack} sát thương!`, 'player');
        this.updateUI();
        this.checkGameOver();
    }

    // AI plays card from hand
    playCardFromAIHand(handIndex) {
        if (this.aiBoard.length >= 7) return;
        
        const card = this.aiHand[handIndex];
        this.aiMana -= card.cost;
        this.aiHand.splice(handIndex, 1);
        this.aiBoard.push(card);
        
        this.addLog(`🤖 AI triệu hồi ${card.name}!`, 'ai');
        this.updateUI();
    }

    // End turn
    endTurn() {
        if (this.isPlayerTurn) {
            // Player ends turn
            this.addLog('👤 Bạn kết thúc lượt', 'player');
            this.isPlayerTurn = false;
            this.turn++;
            
            // Reset player units attack status
            this.playerBoard.forEach(unit => unit.hasAttacked = false);
            
            // AI turn
            this.updateUI();
            setTimeout(() => {
                this.aiTurn();
            }, 1000);
        } else {
            // AI ends turn
            this.addLog('🤖 AI kết thúc lượt', 'ai');
            this.isPlayerTurn = true;
            
            // Reset AI units attack status
            this.aiBoard.forEach(unit => unit.hasAttacked = false);
            
            // Start player turn
            this.startPlayerTurn();
        }
    }

    // Start player turn
    startPlayerTurn() {
        // Increase max mana
        this.playerMaxMana = Math.min(10, this.playerMaxMana + 1);
        this.playerMana = this.playerMaxMana;
        
        // Draw card
        this.drawCard('player');
        
        this.addLog(`🎯 Lượt ${this.turn} - Lượt của bạn!`, 'system');
        this.updateUI();
    }

    // AI turn
    aiTurn() {
        // Increase max mana
        this.aiMaxMana = Math.min(10, this.aiMaxMana + 1);
        this.aiMana = this.aiMaxMana;
        
        // Draw card
        this.drawCard('ai');
        
        this.addLog('🤖 Lượt của AI!', 'system');
        this.updateUI();
        
        // AI plays
        this.ai.playTurn();
    }

    // Add log message
    addLog(message, type = 'system') {
        const logMessages = document.getElementById('logMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `log-message ${type}`;
        messageDiv.textContent = message;
        logMessages.appendChild(messageDiv);
        
        // Auto scroll to bottom
        logMessages.scrollTop = logMessages.scrollHeight;
        
        // Keep only last 20 messages
        while (logMessages.children.length > 20) {
            logMessages.removeChild(logMessages.firstChild);
        }
    }

    // Check game over
    checkGameOver() {
        if (this.playerHealth <= 0) {
            this.gameOver(false);
        } else if (this.aiHealth <= 0) {
            this.gameOver(true);
        }
    }

    // Game over
    gameOver(playerWon) {
        const modal = document.getElementById('gameOverModal');
        const title = document.getElementById('gameOverTitle');
        const message = document.getElementById('gameOverMessage');
        
        // Update stats
        authSystem.updateStats(playerWon ? 'win' : 'loss');
        
        if (playerWon) {
            title.textContent = '🎉 Chiến thắng!';
            message.textContent = 'Bạn đã đánh bại AI!';
        } else {
            title.textContent = '💀 Thua cuộc!';
            message.textContent = 'AI đã đánh bại bạn!';
        }
        
        modal.classList.remove('hidden');
        
        // Refresh user info to show updated stats
        this.displayUserInfo();
    }

    // Reset game
    resetGame() {
        // Reset state
        this.playerHealth = 20;
        this.aiHealth = 20;
        this.playerMana = 1;
        this.playerMaxMana = 1;
        this.aiMana = 1;
        this.aiMaxMana = 1;
        this.turn = 1;
        this.isPlayerTurn = true;
        
        // Reset decks
        this.playerDeck = createDeck();
        this.aiDeck = createDeck();
        this.playerHand = [];
        this.aiHand = [];
        this.playerBoard = [];
        this.aiBoard = [];
        
        // Clear log
        document.getElementById('logMessages').innerHTML = '';
        
        // Reinitialize
        this.init();
    }
}

// Start game when page loads
let game;
window.addEventListener('DOMContentLoaded', () => {
    game = new Game();
});
