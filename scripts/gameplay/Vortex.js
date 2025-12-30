// Vortex System (Updated Logic)
function activateVortex(x, y) {
    SoundManager.playVortex();
    
    // Visual boom
    if(GameData.settings.vfx) {
         activeEffects.push({ x: x, y: y, size: 5, maxSize: 60, color: 'rgba(157, 0, 255, 0.8)', type:'shockwave', life: 1.0 });
    }
    
    let initialKillRadius = 45; // ~ Size of bomb
    let voidCount = 0;

    // 1. INSTANT VOID (Kill particles in radius immediately)
    for(let i=0; i<particles.length; i++) {
        let p = particles[i];
        let dist = Math.sqrt((p.x - x)**2 + (p.y - y)**2);
        if (dist < initialKillRadius) {
            p.dead = true;
            // Clear grid spot
            let c = Math.floor(p.x / CONFIG.pSize);
            let r = Math.floor(p.y / CONFIG.pSize);
            if (c >= 0 && c < cols && r >= 0 && r < rows) grid[c][r] = null;
            
            voidCount++;
        }
    }
    
    if (voidCount > 0) {
        let points = voidCount * 5;
        score += points;
        scoreEl.innerText = score;
        showFloatingText("+" + points, x, y, '#9d00ff');
    }

    // --- VORTEX STATE INIT ---
    activeVortexes.push({
        x: x, y: y,
        currentRadius: 0, // Start from a point
        targetRadius: 40, 
        state: 'growing', // Start by growing
        suckTimer: 240, // 4s exact life (fixed)
        
        // Physics props 
        killRadius: 15,    // "Mất luôn" zone (center)
        pullRadius: 150,   // "Xáo trộn" zone (outer)
        
        suckedCount: 0,
        maxCapacity: 2000    // "Hút giới hạn"
    });
    
    accumulatedScore = 0;
}