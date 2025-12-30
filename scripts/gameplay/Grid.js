// Grid System
let grid = [];
function initGrid() {
    cols = Math.ceil(CONFIG.boardW / CONFIG.pSize);
    rows = Math.ceil(CONFIG.boardH / CONFIG.pSize);
    grid = new Array(cols).fill(0).map(() => new Array(rows).fill(null));
}

// Thay thế trong sandtrix/scripts/gameplay/Grid.js

function checkGameOverCondition() {
    // 1. Xác định vạch đỏ (có vùng đệm an toàn 4px)
    // Cát phải vượt CAO HƠN vạch này mới bắt đầu đếm
    const visualMargin = 0; 
    const deadLineY = CONFIG.dangerY - visualMargin;
    
    // 2. Biến đếm số lượng hạt vi phạm
    let violationCount = 0;
    
    // 3. Ngưỡng chịu đựng (Threshold)
    // Phải có hơn 10 hạt cát vượt vạch mới tính là nguy hiểm.
    // Giúp lọc bỏ các hạt đơn lẻ văng lên hoặc lỗi hiển thị.
    const violationThreshold = 10; 

    for (let i = 0; i < particles.length; i++) {
        let p = particles[i];
        if (p.dead) continue;

        // --- BƯỚC LỌC QUAN TRỌNG NHẤT ---
        // Bỏ qua các hạt ở tít trên đỉnh màn hình (thường là lỗi spawn ở toạ độ 0,0)
        // Nếu không có dòng này, game sẽ thua ngay khi vừa vào chơi nếu có lỗi spawn.
        if (p.y < 10) continue; 

        // Kiểm tra vị trí thực tế
        if (p.y < deadLineY) {
            violationCount++;
            
            // Nếu đã tìm thấy đủ số lượng hạt vi phạm thì dừng đếm cho nhẹ máy
            if (violationCount > violationThreshold) {
                break;
            }
        }
    }

    // 4. Quyết định Game Over
    if (violationCount > violationThreshold) {
        // Cát thực sự đã tràn lên -> Bật cảnh báo
        if (dangerLine) dangerLine.classList.add('warning');
        gameOverCounter++;
        
        // Đợi khoảng 2.5 giây (150 frames) liên tục vi phạm mới cho thua
        if (gameOverCounter > 150) {
            console.log("💀 GAME OVER: Mật độ cát vượt quá giới hạn.");
            triggerGameOver();
        }
    } else {
        // An toàn -> Tắt cảnh báo
        if (dangerLine) dangerLine.classList.remove('warning');
        gameOverCounter = 0;
    }
}