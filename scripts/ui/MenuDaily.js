// scripts/ui/MenuDaily.js

// 1. CẤU HÌNH PHẦN THƯỞNG (Config nằm ngay tại đây)
const DAILY_CONFIG = [
    { day: 1, type: 'diamond', amount: 100, icon: '💎' },
    { day: 2, type: 'bomb', amount: 1, icon: '💣' },
    { day: 3, type: 'diamond', amount: 200, icon: '💎' },
    { day: 4, type: 'eraser', amount: 1, icon: '💧' },
    { day: 5, type: 'diamond', amount: 300, icon: '💎' },
    { day: 6, type: 'vortex', amount: 1, icon: '🌀' },
    { day: 7, type: 'mix', amount: 1, icon: '🎁', desc: '500💎 + ITEMS' }
];

// 2. LOGIC QUẢN LÝ
const MenuDaily = {
    // Hàm khởi tạo tự động
    init: function() {
        console.log("Daily System Initialized...");
        // Đảm bảo GameData đã có object daily (phòng trường hợp Storage chưa load kịp)
        if (!GameData.daily) {
            GameData.daily = { streak: 0, lastClaimDate: null };
        }
        this.check();
    },

    check: function() {
        const today = new Date().toDateString();
        const last = GameData.daily.lastClaimDate;

        // Logic kiểm tra streak (chuỗi ngày)
        if (!last || last !== today) {
            if (last) {
                const lastDate = new Date(last);
                const currentDate = new Date();
                const diffDays = Math.ceil(Math.abs(currentDate - lastDate) / (1000 * 60 * 60 * 24)); 
                // Quá 2 ngày (lỡ 1 ngày) -> Reset
                if (diffDays > 2) GameData.daily.streak = 0;
            }
            // Hết vòng 7 ngày -> Reset
            if (GameData.daily.streak >= 7) GameData.daily.streak = 0;

            // Mở menu
            this.open();
        }
    },

    open: function() {
        const menu = document.getElementById('daily-menu');
        // Lưu ý: ID container bây giờ chúng ta sẽ render lại cả khung
        // nên hãy đảm bảo trong index.html thẻ daily-menu rỗng hoặc sạch sẽ
        
        if (!menu) return;

        const currentStreak = GameData.daily.streak || 0;
        const today = new Date().toDateString();
        const isClaimedToday = GameData.daily.lastClaimDate === today;

        // Tạo khung HTML mới
        let html = `
            <div class="calendar-frame">
                <div class="calendar-header-text">ATTENDANCE LOG</div>
                <div style="text-align:center; color:#888; font-size:11px; margin-bottom:10px;">
                    STREAK: <span style="color:#fff; font-weight:bold">${currentStreak}/7</span> DAYS
                </div>

                <div class="calendar-grid">
        `;

        // Vòng lặp tạo 7 ngày
        DAILY_CONFIG.forEach((reward, index) => {
            let classes = 'day-card';
            let stampHtml = '';

            // Logic trạng thái
            if (index < currentStreak) {
                classes += ' claimed';
                stampHtml = '<div class="check-stamp">CLAIMED</div>';
            } else if (index === currentStreak) {
                if (isClaimedToday) {
                    classes += ' claimed';
                    stampHtml = '<div class="check-stamp">DONE</div>';
                } else {
                    classes += ' today';
                }
            }

            let displayAmount = reward.desc ? reward.desc : reward.amount;
            
            html += `
                <div class="${classes}">
                    <div class="day-num">DAY ${reward.day}</div>
                    <div class="day-icon">${reward.icon}</div>
                    <div class="day-val">${displayAmount}</div>
                    ${stampHtml}
                </div>
            `;
        });

        html += `
                </div>
                <button id="btn-claim-daily" class="menu-btn primary" style="width:100%; height:50px; font-size:18px;">
                    CLAIM REWARD
                </button>
                <button id="btn-close-daily" class="menu-btn secondary" style="width:100%; margin-top:10px;">
                    CLOSE
                </button>
            </div>
        `;

        // Gán HTML vào menu
        menu.innerHTML = html;

        // Gán sự kiện cho nút (phải làm sau khi innerHTML được gán)
        const btnClaim = document.getElementById('btn-claim-daily');
        const btnClose = document.getElementById('btn-close-daily');

        if (isClaimedToday) {
            btnClaim.innerHTML = "COME BACK TOMORROW";
            btnClaim.className = "menu-btn secondary"; // Đổi màu xám
            btnClaim.style.opacity = "0.5";
            btnClaim.onclick = () => this.close();
        } else {
            btnClaim.onclick = () => this.claim();
        }
        
        btnClose.onclick = () => this.close();

        menu.classList.remove('hidden');
    },

    // ... (Hàm close và claim giữ nguyên logic cũ) ...
    close: function() {
        const menu = document.getElementById('daily-menu');
        if(menu) menu.classList.add('hidden');
        if(typeof SoundManager !== 'undefined') SoundManager.playClick();
    },

    claim: function() {
        // ... (Copy logic claim cũ vào đây) ...
        const today = new Date().toDateString();
        if (GameData.daily.lastClaimDate === today) return;

        const streak = GameData.daily.streak || 0;
        const reward = DAILY_CONFIG[streak];

        if (reward.type === 'diamond') GameData.addDiamonds(reward.amount);
        if (reward.type === 'bomb') GameData.inventory.bombs += reward.amount;
        if (reward.type === 'eraser') GameData.inventory.erasers += reward.amount;
        if (reward.type === 'vortex') GameData.inventory.vortex += reward.amount;
        if (reward.type === 'mix') {
            GameData.addDiamonds(500);
            GameData.inventory.bombs++;
            GameData.inventory.erasers++;
            GameData.inventory.vortex++;
        }

        GameData.daily.lastClaimDate = today;
        GameData.daily.streak = streak + 1;
        GameData.save();

        if(typeof SoundManager !== 'undefined') SoundManager.playPurchase();
        
        this.open(); // Vẽ lại để hiện dấu Stamp
        setTimeout(() => this.close(), 1000);
    }
};

// 3. TỰ ĐỘNG KÍCH HOẠT (AUTO-START)
// Đoạn này giúp không cần sửa main.js
window.addEventListener('load', function() {
    // Đợi 800ms để đảm bảo Game init xong và màn hình Loading tắt bớt
    setTimeout(() => {
        MenuDaily.init();
    }, 800);
});