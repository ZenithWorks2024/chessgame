/**
 * Main application entry point
 */

// Global game manager and sprite manager instances
let gameManager;
let spriteManager;

/**
 * Initialize the chess game when the page loads
 */
document.addEventListener('DOMContentLoaded', async function() {
    console.log('Chess game initializing...');
    
    // Get the canvas element
    const canvas = document.getElementById('chess-board');
    if (!canvas) {
        console.error('Canvas element not found!');
        return;
    }
    
    try {
        // Initialize sprite manager
        console.log('Initializing sprite manager...');
        spriteManager = new SpriteManager();
        
        // Initialize the game manager
        gameManager = new GameManager(canvas);
        
        // Set sprite manager in renderer
        gameManager.renderer.setSpriteManager(spriteManager);
        
        console.log('Chess game initialized successfully!');
        
        // Start loading sprites in the background
        console.log('Loading chess piece sprites...');
        spriteManager.loadAllSprites().then(() => {
            console.log('Sprite loading completed');
            const stats = spriteManager.getLoadingStats();
            console.log(`Sprites loaded: ${stats.loaded}/${stats.total} (${stats.loadedPercentage}%)`);
            
            if (stats.failed > 0) {
                console.warn(`${stats.failed} sprites failed to load - using fallback symbols`);
            }
            
            // Re-render with sprites
            gameManager.render();
        }).catch(error => {
            console.error('Error loading sprites:', error);
            console.log('Using fallback text symbols');
        });
        
        // Log initial game state for debugging
        console.log('Initial board setup complete');
        console.log('Current player:', gameManager.gameState.currentPlayer);
        console.log('Game status:', gameManager.gameState.getGameStatus());
        
    } catch (error) {
        console.error('Error initializing chess game:', error);
    }
});

/**
 * Handle window resize to maintain canvas aspect ratio
 */
window.addEventListener('resize', function() {
    if (gameManager) {
        // Re-render the game after resize
        gameManager.render();
    }
});

/**
 * Global functions for debugging and testing
 */
window.chessGame = {
    /**
     * Get the current game state (for debugging)
     */
    getGameState: function() {
        return gameManager ? gameManager.gameState : null;
    },
    
    /**
     * Get the game manager (for debugging)
     */
    getGameManager: function() {
        return gameManager;
    },
    
    /**
     * Reset the game (for debugging)
     */
    reset: function() {
        if (gameManager) {
            gameManager.startNewGame();
        }
    },
    
    /**
     * Log current board state (for debugging)
     */
    logBoard: function() {
        if (!gameManager) {
            console.log('Game not initialized');
            return;
        }
        
        const board = gameManager.gameState.board;
        console.log('Current board state:');
        
        for (let rank = 7; rank >= 0; rank--) {
            let row = `${rank + 1} `;
            for (let file = 0; file < 8; file++) {
                const piece = board.getPiece(new Square(rank, file));
                row += piece ? piece.getSymbol() + ' ' : '. ';
            }
            console.log(row);
        }
        console.log('  a b c d e f g h');
    },
    
    /**
     * Get sprite manager (for debugging)
     */
    getSpriteManager: function() {
        return spriteManager;
    },
    
    /**
     * Get sprite loading statistics (for debugging)
     */
    getSpriteStats: function() {
        return spriteManager ? spriteManager.getLoadingStats() : null;
    },
    
    /**
     * Toggle fallback mode (for debugging)
     */
    toggleFallbackMode: function() {
        if (!spriteManager) {
            console.log('Sprite manager not initialized');
            return;
        }
        
        if (spriteManager.isFallbackMode()) {
            spriteManager.disableFallbackMode();
            console.log('Fallback mode disabled - using sprites');
        } else {
            spriteManager.enableFallbackMode();
            console.log('Fallback mode enabled - using text symbols');
        }
        
        // Re-render to show changes
        if (gameManager) {
            gameManager.render();
        }
    },
    
    /**
     * Reload all sprites (for debugging)
     */
    reloadSprites: function() {
        if (!spriteManager) {
            console.log('Sprite manager not initialized');
            return;
        }
        
        console.log('Reloading sprites...');
        spriteManager.clearCache();
        spriteManager.loadAllSprites().then(() => {
            console.log('Sprites reloaded');
            const stats = spriteManager.getLoadingStats();
            console.log(`Sprites loaded: ${stats.loaded}/${stats.total} (${stats.loadedPercentage}%)`);
            
            if (gameManager) {
                gameManager.render();
            }
        });
    }
};