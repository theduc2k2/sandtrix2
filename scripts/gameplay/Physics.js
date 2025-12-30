// Physics System (Updated with State Machine)
function updatePhysics() {
    // BOMB PRIMING LOGIC
    if (bombPriming) {
        bombPriming.tick++;
        if (bombPriming.tick >= bombPriming.duration) {
            explodeBomb(bombPriming.x, bombPriming.y);
            bombPriming = null;
        }
    }

    // --- NEW VORTEX LOGIC STATE MACHINE ---
    if (activeVortexes.length > 0) {
        
        physicsFrozenTimer = 2; // Keep physics frozen
        
        let survivors = [];
        for(let v of activeVortexes) {
            
            // STATE 1: GROWING
            if (v.state === 'growing') {
                v.currentRadius += 1.5; 
                if (v.currentRadius >= v.targetRadius) {
                    v.currentRadius = v.targetRadius;
                    v.state = 'sucking';
                }
                survivors.push(v);
            }

            // STATE 2: SUCKING (Active)
            else if (v.state === 'sucking') {
                v.suckTimer--;
                
                // "Phình ra nhẹ" - Gentle pulse effect
                v.currentRadius = v.targetRadius + Math.sin(Date.now() / 100) * 5;

                if (GameData.settings.vfx && Math.random() < 0.2) triggerShake(2);

                // --- SUCK LOGIC ---
                let availableIndices = [];
                for(let i=0; i<particles.length; i++) {
                    if(!particles[i].dead) {
                        let distSq = (particles[i].x - v.x)**2 + (particles[i].y - v.y)**2;
                        if (distSq < v.pullRadius * v.pullRadius) { // Within range
                            availableIndices.push(i);
                        }
                    }
                }
                
                let suckRate = 3; 

                for(let k=0; k < suckRate; k++) {
                    if (availableIndices.length === 0) break;
                    if (v.suckedCount >= v.maxCapacity) break;

                    let randIndexInArray = Math.floor(Math.random() * availableIndices.length);
                    let idx = availableIndices[randIndexInArray];
                    
                    availableIndices[randIndexInArray] = availableIndices[availableIndices.length - 1];
                    availableIndices.pop();

                    let p = particles[idx];
                    
                    let c = Math.floor(p.x / CONFIG.pSize);
                    let r = Math.floor(p.y / CONFIG.pSize);
                    if (c >= 0 && c < cols && r >= 0 && r < rows) grid[c][r] = null;
                    
                    p.dead = true;
                    v.suckedCount++;
                    accumulatedScore += 2;
                    
                    flyingParticles.push({
                         x: p.x, y: p.y,
                         color: p.color,
                         isVortexed: true,
                         targetX: v.x, targetY: v.y,
                         angle: Math.atan2(p.y - v.y, p.x - v.x), 
                         dist: Math.sqrt((p.x - v.x)**2 + (p.y - v.y)**2),
                         speed: 4 + Math.random() * 6 
                    });
                }
                
                if (v.suckTimer <= 0) {
                    v.state = 'shrinking';
                }
                survivors.push(v);
            }
            
            // STATE 3: SHRINKING (End)
            else if (v.state === 'shrinking') {
                v.currentRadius -= 4; 
                if (v.currentRadius <= 0) {
                    // Done
                    if (accumulatedScore > 0) {
                         score += accumulatedScore;
                         scoreEl.innerText = score;
                         showFloatingText("+" + accumulatedScore, v.x, v.y, '#9d00ff');
                         if(GameData.settings.vfx) {
                             activeEffects.push({ x: v.x, y: v.y, size: 10, maxSize: 80, color: 'rgba(255, 255, 255, 0.6)', type:'shockwave', life: 0.8 });
                         }
                    }
                    physicsFrozenTimer = 60; 
                } else {
                    survivors.push(v);
                }
            }
        }
        activeVortexes = survivors;
        particles = particles.filter(p => !p.dead);
    }

    updateEffects();
    updateClearingSequences();
    updateFlyingParticles();

    if (physicsFrozenTimer > 0 || clearingSequences.length > 0) {
        if (physicsFrozenTimer > 0) physicsFrozenTimer--;
        return;
    }

    for(let c=0; c<cols; c++) for(let r=0; r<rows; r++) grid[c][r] = null;
    let activeCount = 0, anyMoved = false;
    particles.sort((a, b) => b.y - a.y);

    for (let i = 0; i < particles.length; i++) {
        let p = particles[i];
        if (p.dead) continue; 
        let c = Math.floor(p.x / CONFIG.pSize), r = Math.floor(p.y / CONFIG.pSize);
        if (c < 0) c = 0; if (c >= cols) c = cols - 1;
        if (r < 0) r = 0; if (r >= rows) r = rows - 1;

        if (r < rows - 1) {
            if (!grid[c][r + 1]) { p.y += CONFIG.pSize; anyMoved = true; }
            else {
                let leftEmpty = (c > 0 && !grid[c - 1][r + 1]);
                let rightEmpty = (c < cols - 1 && !grid[c + 1][r + 1]);
                if (leftEmpty && rightEmpty) { p.x += (Math.random() < 0.5 ? -1 : 1) * CONFIG.pSize; p.y += CONFIG.pSize; anyMoved = true; }
                else if (leftEmpty && Math.random() < 0.9) { p.x -= CONFIG.pSize; p.y += CONFIG.pSize; anyMoved = true; }
                else if (rightEmpty && Math.random() < 0.9) { p.x += CONFIG.pSize; p.y += CONFIG.pSize; anyMoved = true; }
            }
        }
        let newC = Math.floor(p.x / CONFIG.pSize), newR = Math.floor(p.y / CONFIG.pSize);
        if (newC < 0) newC = 0; if (newC >= cols) newC = cols - 1;
        if (newR < 0) newR = 0; if (newR >= rows) newR = rows - 1;
        p.x = newC * CONFIG.pSize; p.y = newR * CONFIG.pSize;
        grid[newC][newR] = p;
        particles[activeCount++] = p;
    }
    particles.length = activeCount;
    if (!anyMoved && flyingParticles.length === 0) stableFrameCount++; 
    else stableFrameCount = 0;

    // --- FIX: SEPARATED CHECKS FOR FASTER SCORING ---
    if (stableFrameCount > 15) { 
        checkMatches(); 
    }
    if (stableFrameCount > 60) { 
        checkGameOverCondition(); 
    }
}