# 🎮 Legends of Runeterra - Card Game

Game thẻ bài chiến thuật giống LoR, chơi đơn vs AI.

## 📋 Cách chạy game

### Cách 1: Double-click (Đơn giản nhất)
1. Mở folder `Game_LoR`
2. **Double-click file `index.html`**
3. Game sẽ chạy trong trình duyệt

### Cách 2: Dùng trình duyệt
1. Mở Chrome/Edge/Firefox
2. Nhấn `Ctrl + O` để mở file
3. Chọn file `index.html`
4. Game sẽ chạy

## 🎯 Cách chơi

### Mục tiêu
- Hạ HP của AI xuống 0
- Bảo vệ HP của bạn

### Luật chơi cơ bản
1. **Mana**: Mỗi lượt tăng 1 mana (tối đa 10)
2. **Rút bài**: Mỗi lượt rút 1 lá
3. **Đánh bài**: Click vào bài trong tay để đánh (đủ mana)
4. **Tấn công**: Click vào unit trên board để tấn công
5. **Kết thúc lượt**: Click "Kết thúc lượt" khi xong

### Loại thẻ bài
- **Unit** (⚔️): Có ATK và HP, có thể tấn công
- **Spell** (✨): Hiệu ứng tức thì (damage, heal, buff...)

### Chiến thuật
- Unit tấn công nhau sẽ gây sát thương đồng thời
- Nếu đối thủ không có unit, tấn công trực tiếp vào HP
- Quản lý mana khôn ngoan
- Dùng spell đúng lúc

## 📁 Cấu trúc project

```
Game_LoR/
├── index.html          ← File chính (double-click để chạy)
├── css/
│   └── style.css       ← Giao diện
├── js/
│   ├── game.js         ← Logic game chính
│   ├── cards.js        ← Database thẻ bài
│   └── ai.js           ← Logic AI
└── README.md           ← File hướng dẫn này
```

## 🎨 Tùy chỉnh cho Designer

### Thay đổi màu sắc
Mở file `css/style.css`, tìm và sửa:
```css
background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
/* Đổi thành màu khác */
```

### Thêm ảnh cho thẻ bài
1. Tạo folder `assets/images/`
2. Thêm ảnh (vd: `warrior.png`)
3. Mở file `js/game.js`, tìm dòng:
```javascript
<div class="card-image">${card.icon}</div>
```
4. Đổi thành:
```javascript
<div class="card-image">
    <img src="assets/images/${card.id}.png" alt="${card.name}">
</div>
```

### Thêm thẻ bài mới
Mở file `js/cards.js`, thêm vào mảng `CARD_POOL`:
```javascript
{
    id: 16,
    name: 'Tên thẻ mới',
    cost: 3,
    type: CARD_TYPES.UNIT,
    attack: 4,
    health: 4,
    description: 'Mô tả',
    icon: '🦄'
}
```

## 🛠️ Yêu cầu

- **Trình duyệt**: Chrome, Edge, Firefox (bản mới)
- **Không cần**: Node.js, npm, build tools
- **Không cần**: Internet (chạy offline 100%)

## 🚀 Tính năng

- ✅ Chơi vs AI thông minh
- ✅ 15 loại thẻ bài khác nhau
- ✅ Hệ thống Mana/HP
- ✅ Combat system đầy đủ
- ✅ AI tự động đánh bài
- ✅ Animation mượt mà
- ✅ Responsive design
- ✅ Game log theo dõi hành động

## 📝 Notes

- Game save tự động trong session (reload = game mới)
- AI có logic đơn giản nhưng đủ thử thách
- Có thể mở nhiều tab để chơi nhiều game cùng lúc

## 🐛 Troubleshooting

**Game không chạy?**
- Kiểm tra trình duyệt có bật JavaScript
- Thử trình duyệt khác (Chrome recommended)
- Đảm bảo tất cả files trong cùng folder

**Lỗi hiển thị?**
- Refresh lại trang (F5)
- Clear cache (Ctrl + F5)

## 📧 Support

Nếu có vấn đề, check console của browser:
1. Nhấn `F12` để mở DevTools
2. Tab "Console" để xem lỗi
3. Report lỗi đó để fix

---

**Chúc chơi game vui vẻ! 🎮✨**
