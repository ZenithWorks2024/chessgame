/**
 * Test file for SpriteManager functionality
 */

// Test SpriteManager class
function testSpriteManager() {
    console.log('=== Testing SpriteManager ===');
    
    // Create sprite manager instance
    const spriteManager = new SpriteManager();
    console.log('✓ SpriteManager created');
    
    // Test fallback symbols
    console.log('\n--- Testing Fallback Symbols ---');
    const testPieces = [
        { color: Color.WHITE, type: PieceType.KING },
        { color: Color.WHITE, type: PieceType.QUEEN },
        { color: Color.BLACK, type: PieceType.KING },
        { color: Color.BLACK, type: PieceType.PAWN }
    ];
    
    testPieces.forEach(piece => {
        const symbol = spriteManager.getFallbackSymbol(piece.color, piece.type);
        console.log(`${piece.color} ${piece.type}: ${symbol}`);
    });
    
    // Test initial state
    console.log('\n--- Testing Initial State ---');
    console.log('Fallback mode:', spriteManager.isFallbackMode());
    console.log('Has white king sprite:', spriteManager.hasSpriteAvailable(Color.WHITE, PieceType.KING));
    
    // Test loading stats
    console.log('\n--- Testing Loading Stats ---');
    const initialStats = spriteManager.getLoadingStats();
    console.log('Initial stats:', initialStats);
    
    // Test fallback mode toggle
    console.log('\n--- Testing Fallback Mode ---');
    spriteManager.enableFallbackMode();
    console.log('Fallback mode enabled:', spriteManager.isFallbackMode());
    
    spriteManager.disableFallbackMode();
    console.log('Fallback mode disabled:', spriteManager.isFallbackMode());
    
    // Test sprite loading (async)
    console.log('\n--- Testing Sprite Loading ---');
    console.log('Starting sprite loading...');
    
    spriteManager.loadAllSprites().then(() => {
        console.log('Sprite loading completed!');
        const finalStats = spriteManager.getLoadingStats();
        console.log('Final stats:', finalStats);
        
        // Test individual sprite access
        console.log('\n--- Testing Sprite Access ---');
        testPieces.forEach(piece => {
            const hasSprite = spriteManager.hasSpriteAvailable(piece.color, piece.type);
            const sprite = spriteManager.getSprite(piece.color, piece.type);
            console.log(`${piece.color} ${piece.type}: available=${hasSprite}, sprite=${sprite ? 'loaded' : 'null'}`);
        });
        
    }).catch(error => {
        console.error('Sprite loading failed:', error);
        const finalStats = spriteManager.getLoadingStats();
        console.log('Final stats after error:', finalStats);
    });
    
    console.log('✓ SpriteManager tests initiated (async loading in progress)');
}

// Test integration with renderer
function testRendererIntegration() {
    console.log('\n=== Testing Renderer Integration ===');
    
    // Create a test canvas
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 640;
    
    // Create renderer and sprite manager
    const spriteManager = new SpriteManager();
    const renderer = new ChessRenderer(canvas, spriteManager);
    
    console.log('✓ Renderer created with sprite manager');
    console.log('Using sprite mode:', renderer.isUsingSpriteMode());
    
    // Test setting sprite manager after construction
    const newSpriteManager = new SpriteManager();
    renderer.setSpriteManager(newSpriteManager);
    console.log('✓ Sprite manager updated');
    console.log('Same sprite manager:', renderer.getSpriteManager() === newSpriteManager);
}

// Run tests when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Wait a bit to ensure all scripts are loaded
    setTimeout(() => {
        testSpriteManager();
        testRendererIntegration();
    }, 100);
});