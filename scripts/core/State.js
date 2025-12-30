import { CONFIG } from '../config/constants.js';

export const State = {
    canvas: null,
    ctx: null,
    totalW: CONFIG.boardW,
    totalH: CONFIG.boardH + CONFIG.dockH,
    cols: 0,
    rows: 0,
    
    // Entities
    particles: [],
    activeEffects: [],
    grid: [],
    clearingSequences: [],
    flyingParticles: [],
    activeVortexes: [],
    dockPieces: [null, null, null],
    
    // Logic
    score: 0,
    combo: 0,
    maxCombo: 0,
    currentRunDiamonds: 0,
    
    // State Flags
    gameState: 'LOADING',
    animationId: null,
    stableFrameCount: 0,
    gameOverCounter: 0,
    physicsFrozenTimer: 0,
    
    // Dragging
    draggingPiece: null,
    dragOffset: {x: 0, y: 0},
    
    // Items
    itemBombCount: 0,
    itemEraserCount: 0,
    itemVortexCount: 0,
    draggingItem: null,
    itemPlusBtns: {}, // Store hit areas
    bombPriming: null,
    accumulatedScore: 0,
    //daily
    streak: 0,
    lastClaimDate: null,
    
};