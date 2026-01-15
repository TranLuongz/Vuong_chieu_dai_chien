// AI Logic - Trí tuệ nhân tạo

class GameAI {
    constructor(game) {
        this.game = game;
    }

    // AI đánh bài
    playTurn() {
        this.game.addLog('🤖 AI đang suy nghĩ...', 'ai');
        
        setTimeout(() => {
            // 1. Đánh các unit lên board
            this.playUnits();
            
            setTimeout(() => {
                // 2. Sử dụng spell
                this.playSpells();
                
                setTimeout(() => {
                    // 3. Tấn công
                    this.attackWithUnits();
                    
                    setTimeout(() => {
                        // 4. Kết thúc lượt
                        this.game.endTurn();
                    }, 500);
                }, 500);
            }, 500);
        }, 1000);
    }

    // AI đánh unit lên board
    playUnits() {
        const playableUnits = this.game.aiHand.filter(card => 
            card.type === CARD_TYPES.UNIT && 
            card.cost <= this.game.aiMana
        );

        // Sắp xếp theo cost giảm dần (ưu tiên đánh mạnh trước)
        playableUnits.sort((a, b) => b.cost - a.cost);

        for (const card of playableUnits) {
            if (card.cost <= this.game.aiMana) {
                const index = this.game.aiHand.indexOf(card);
                this.game.playCardFromAIHand(index);
                
                // Dừng nếu board đầy
                if (this.game.aiBoard.length >= 7) break;
            }
        }
    }

    // AI sử dụng spell
    playSpells() {
        const playableSpells = this.game.aiHand.filter(card => 
            card.type === CARD_TYPES.SPELL && 
            card.cost <= this.game.aiMana
        );

        for (const spell of playableSpells) {
            if (spell.cost <= this.game.aiMana) {
                const index = this.game.aiHand.indexOf(spell);
                this.aiUseSpell(index, spell);
            }
        }
    }

    // AI sử dụng spell thông minh
    aiUseSpell(handIndex, spell) {
        const effect = spell.effect;

        switch (effect.type) {
            case 'damage':
                // Đánh vào player
                this.game.aiMana -= spell.cost;
                this.game.aiHand.splice(handIndex, 1);
                this.game.playerHealth -= effect.value;
                this.game.addLog(`🤖 AI dùng ${spell.name} gây ${effect.value} sát thương!`, 'ai');
                this.game.updateUI();
                break;

            case 'heal':
                // Hồi máu cho AI
                if (this.game.aiHealth < 20) {
                    this.game.aiMana -= spell.cost;
                    this.game.aiHand.splice(handIndex, 1);
                    this.game.aiHealth = Math.min(20, this.game.aiHealth + effect.value);
                    this.game.addLog(`🤖 AI dùng ${spell.name} hồi ${effect.value} HP!`, 'ai');
                    this.game.updateUI();
                }
                break;

            case 'buff':
                // Buff unit mạnh nhất
                if (this.game.aiBoard.length > 0) {
                    const strongestUnit = this.game.aiBoard.reduce((max, unit) => 
                        unit.attack > max.attack ? unit : max
                    );
                    this.game.aiMana -= spell.cost;
                    this.game.aiHand.splice(handIndex, 1);
                    strongestUnit.attack += effect.value;
                    this.game.addLog(`🤖 AI dùng ${spell.name} tăng sức cho ${strongestUnit.name}!`, 'ai');
                    this.game.updateUI();
                }
                break;

            case 'destroy':
                // Phá hủy unit mạnh nhất của player
                if (this.game.playerBoard.length > 0) {
                    const strongestEnemy = this.game.playerBoard.reduce((max, unit) => 
                        unit.attack > max.attack ? unit : max
                    );
                    this.game.aiMana -= spell.cost;
                    this.game.aiHand.splice(handIndex, 1);
                    const index = this.game.playerBoard.indexOf(strongestEnemy);
                    this.game.playerBoard.splice(index, 1);
                    this.game.addLog(`🤖 AI dùng ${spell.name} tiêu diệt ${strongestEnemy.name}!`, 'ai');
                    this.game.updateUI();
                }
                break;
        }
    }

    // AI tấn công
    attackWithUnits() {
        // Lấy tất cả unit chưa tấn công
        const attackers = this.game.aiBoard.filter(unit => !unit.hasAttacked);

        for (const attacker of attackers) {
            if (this.game.playerBoard.length > 0) {
                // Nếu player có unit, tấn công vào unit yếu nhất
                const weakestEnemy = this.game.playerBoard.reduce((min, unit) => 
                    unit.currentHealth < min.currentHealth ? unit : min
                );
                this.aiAttackUnit(attacker, weakestEnemy);
            } else {
                // Nếu không, đánh thẳng vào player
                this.aiAttackPlayer(attacker);
            }
        }
    }

    // AI unit tấn công player unit
    aiAttackUnit(attacker, defender) {
        this.game.addLog(`🤖 ${attacker.name} (${attacker.attack}⚔️) tấn công ${defender.name} (${defender.currentHealth}❤️)!`, 'ai');
        
        // Tính toán sát thương
        defender.currentHealth -= attacker.attack;
        attacker.currentHealth -= defender.attack;
        attacker.hasAttacked = true;

        // Kiểm tra ai chết
        if (defender.currentHealth <= 0) {
            const index = this.game.playerBoard.indexOf(defender);
            this.game.playerBoard.splice(index, 1);
            this.game.addLog(`💀 ${defender.name} bị tiêu diệt!`, 'system');
        }

        if (attacker.currentHealth <= 0) {
            const index = this.game.aiBoard.indexOf(attacker);
            this.game.aiBoard.splice(index, 1);
            this.game.addLog(`💀 ${attacker.name} bị tiêu diệt!`, 'system');
        }

        this.game.updateUI();
    }

    // AI unit tấn công player
    aiAttackPlayer(attacker) {
        this.game.playerHealth -= attacker.attack;
        attacker.hasAttacked = true;
        this.game.addLog(`🤖 ${attacker.name} tấn công trực tiếp gây ${attacker.attack} sát thương!`, 'ai');
        this.game.updateUI();
        this.game.checkGameOver();
    }
}
