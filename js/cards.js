// Card Database - Danh sách thẻ bài

const CARD_TYPES = {
    UNIT: 'unit',      // Thẻ đơn vị (có thể tấn công)
    SPELL: 'spell'     // Thẻ phép (hiệu ứng tức thì)
};

// Template thẻ bài
const CARD_POOL = [
    // === UNITS - Đơn vị chiến đấu ===
    {
        id: 1,
        name: 'Chiến binh',
        cost: 1,
        type: CARD_TYPES.UNIT,
        attack: 2,
        health: 1,
        description: 'Đơn vị cơ bản',
        icon: '⚔️'
    },
    {
        id: 2,
        name: 'Cung thủ',
        cost: 2,
        type: CARD_TYPES.UNIT,
        attack: 3,
        health: 2,
        description: 'Tấn công từ xa',
        icon: '🏹'
    },
    {
        id: 3,
        name: 'Kỵ sĩ',
        cost: 3,
        type: CARD_TYPES.UNIT,
        attack: 4,
        health: 3,
        description: 'Đơn vị mạnh mẽ',
        icon: '🐴'
    },
    {
        id: 4,
        name: 'Phù thủy',
        cost: 4,
        type: CARD_TYPES.UNIT,
        attack: 3,
        health: 5,
        description: 'Sức mạnh phép thuật',
        icon: '🧙'
    },
    {
        id: 5,
        name: 'Rồng',
        cost: 6,
        type: CARD_TYPES.UNIT,
        attack: 7,
        health: 7,
        description: 'Sinh vật huyền thoại',
        icon: '🐉'
    },
    {
        id: 6,
        name: 'Lính canh',
        cost: 1,
        type: CARD_TYPES.UNIT,
        attack: 1,
        health: 3,
        description: 'Phòng thủ tốt',
        icon: '🛡️'
    },
    {
        id: 7,
        name: 'Sát thủ',
        cost: 3,
        type: CARD_TYPES.UNIT,
        attack: 5,
        health: 2,
        description: 'Tấn công cao',
        icon: '🗡️'
    },
    {
        id: 8,
        name: 'Gấu chiến',
        cost: 4,
        type: CARD_TYPES.UNIT,
        attack: 5,
        health: 5,
        description: 'Quái thú hung dữ',
        icon: '🐻'
    },
    {
        id: 9,
        name: 'Thiên thần',
        cost: 5,
        type: CARD_TYPES.UNIT,
        attack: 4,
        health: 6,
        description: 'Bảo vệ thiêng liêng',
        icon: '👼'
    },
    {
        id: 10,
        name: 'Ác quỷ',
        cost: 5,
        type: CARD_TYPES.UNIT,
        attack: 6,
        health: 4,
        description: 'Sức mạnh hắc ám',
        icon: '😈'
    },
    
    // === SPELLS - Phép thuật ===
    {
        id: 11,
        name: 'Quả cầu lửa',
        cost: 2,
        type: CARD_TYPES.SPELL,
        description: 'Gây 3 sát thương',
        icon: '🔥',
        effect: {
            type: 'damage',
            value: 3,
            target: 'enemy'
        }
    },
    {
        id: 12,
        name: 'Hồi máu',
        cost: 2,
        type: CARD_TYPES.SPELL,
        description: 'Hồi 5 HP',
        icon: '💚',
        effect: {
            type: 'heal',
            value: 5,
            target: 'self'
        }
    },
    {
        id: 13,
        name: 'Sét đánh',
        cost: 4,
        type: CARD_TYPES.SPELL,
        description: 'Gây 5 sát thương',
        icon: '⚡',
        effect: {
            type: 'damage',
            value: 5,
            target: 'enemy'
        }
    },
    {
        id: 14,
        name: 'Tăng sức',
        cost: 1,
        type: CARD_TYPES.SPELL,
        description: '+2 ATK cho 1 đơn vị',
        icon: '💪',
        effect: {
            type: 'buff',
            stat: 'attack',
            value: 2,
            target: 'unit'
        }
    },
    {
        id: 15,
        name: 'Tiêu diệt',
        cost: 5,
        type: CARD_TYPES.SPELL,
        description: 'Phá hủy 1 đơn vị',
        icon: '💀',
        effect: {
            type: 'destroy',
            target: 'unit'
        }
    }
];

// Tạo deck ngẫu nhiên
function createDeck() {
    const deck = [];
    
    // Thêm 30 lá bài ngẫu nhiên từ CARD_POOL
    for (let i = 0; i < 30; i++) {
        const randomCard = CARD_POOL[Math.floor(Math.random() * CARD_POOL.length)];
        // Clone card để mỗi lá có instance riêng
        const card = { 
            ...randomCard, 
            instanceId: `${randomCard.id}_${Date.now()}_${i}`,
            currentHealth: randomCard.health, // Nếu là unit
            hasAttacked: false // Track xem đã tấn công chưa
        };
        deck.push(card);
    }
    
    // Shuffle deck
    return shuffleDeck(deck);
}

// Xáo bài
function shuffleDeck(deck) {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Tìm card theo ID
function getCardById(id) {
    return CARD_POOL.find(card => card.id === id);
}
