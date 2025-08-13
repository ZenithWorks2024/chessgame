/**
 * Sprite Manager for loading and caching chess piece images
 * Handles sprite loading from external sources with fallback to text representation
 */
class SpriteManager {
    constructor() {
        this.sprites = new Map();
        this.loadingPromises = new Map();
        this.loadAttempts = new Map();
        this.maxRetries = 3;
        this.fallbackMode = false;
        
        // Wikimedia Commons chess piece URLs (SVG format for scalability)
        this.spriteUrls = {
            [Color.WHITE]: {
                [PieceType.KING]: 'https://upload.wikimedia.org/wikipedia/commons/4/42/Chess_klt45.svg',
                [PieceType.QUEEN]: 'https://upload.wikimedia.org/wikipedia/commons/1/15/Chess_qlt45.svg',
                [PieceType.ROOK]: 'https://upload.wikimedia.org/wikipedia/commons/7/72/Chess_rlt45.svg',
                [PieceType.BISHOP]: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Chess_blt45.svg',
                [PieceType.KNIGHT]: 'https://upload.wikimedia.org/wikipedia/commons/7/70/Chess_nlt45.svg',
                [PieceType.PAWN]: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Chess_plt45.svg'
            },
            [Color.BLACK]: {
                [PieceType.KING]: 'https://upload.wikimedia.org/wikipedia/commons/f/f0/Chess_kdt45.svg',
                [PieceType.QUEEN]: 'https://upload.wikimedia.org/wikipedia/commons/4/47/Chess_qdt45.svg',
                [PieceType.ROOK]: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Chess_rdt45.svg',
                [PieceType.BISHOP]: 'https://upload.wikimedia.org/wikipedia/commons/9/98/Chess_bdt45.svg',
                [PieceType.KNIGHT]: 'https://upload.wikimedia.org/wikipedia/commons/e/ef/Chess_ndt45.svg',
                [PieceType.PAWN]: 'https://upload.wikimedia.org/wikipedia/commons/c/c7/Chess_pdt45.svg'
            }
        };
    }

    /**
     * Gets the cache key for a piece
     */
    _getCacheKey(color, pieceType) {
        return `${color}_${pieceType}`;
    }

    /**
     * Loads all chess piece sprites
     * @returns {Promise<void>} Promise that resolves when all sprites are loaded or fallback is activated
     */
    async loadAllSprites() {
        const loadPromises = [];
        
        // Load sprites for both colors and all piece types
        for (const color of [Color.WHITE, Color.BLACK]) {
            for (const pieceType of Object.values(PieceType)) {
                loadPromises.push(this.loadSprite(color, pieceType));
            }
        }
        
        try {
            await Promise.allSettled(loadPromises);
            console.log('Sprite loading completed');
        } catch (error) {
            console.warn('Some sprites failed to load, fallback mode may be used for failed sprites');
        }
    }

    /**
     * Loads a single sprite for a piece
     * @param {string} color - The piece color
     * @param {string} pieceType - The piece type
     * @returns {Promise<Image|null>} Promise that resolves to the loaded image or null if failed
     */
    async loadSprite(color, pieceType) {
        const cacheKey = this._getCacheKey(color, pieceType);
        
        // Return cached sprite if available
        if (this.sprites.has(cacheKey)) {
            return this.sprites.get(cacheKey);
        }
        
        // Return existing loading promise if already in progress
        if (this.loadingPromises.has(cacheKey)) {
            return this.loadingPromises.get(cacheKey);
        }
        
        // Create new loading promise
        const loadingPromise = this._loadSpriteWithRetry(color, pieceType, cacheKey);
        this.loadingPromises.set(cacheKey, loadingPromise);
        
        try {
            const sprite = await loadingPromise;
            this.sprites.set(cacheKey, sprite);
            return sprite;
        } catch (error) {
            console.error(`Failed to load sprite for ${color} ${pieceType}:`, error);
            this.sprites.set(cacheKey, null); // Cache the failure
            return null;
        } finally {
            this.loadingPromises.delete(cacheKey);
        }
    }

    /**
     * Loads a sprite with retry logic
     * @private
     */
    async _loadSpriteWithRetry(color, pieceType, cacheKey) {
        const url = this.spriteUrls[color][pieceType];
        let lastError;
        
        for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
            try {
                const sprite = await this._loadSpriteFromUrl(url);
                console.log(`Successfully loaded sprite for ${color} ${pieceType} on attempt ${attempt}`);
                return sprite;
            } catch (error) {
                lastError = error;
                console.warn(`Attempt ${attempt} failed to load sprite for ${color} ${pieceType}:`, error.message);
                
                if (attempt < this.maxRetries) {
                    // Wait before retrying (exponential backoff)
                    await this._delay(Math.pow(2, attempt - 1) * 1000);
                }
            }
        }
        
        throw new Error(`Failed to load sprite after ${this.maxRetries} attempts: ${lastError.message}`);
    }

    /**
     * Loads a sprite from a URL
     * @private
     */
    _loadSpriteFromUrl(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            
            // Set up event handlers
            img.onload = () => {
                resolve(img);
            };
            
            img.onerror = () => {
                reject(new Error(`Failed to load image from ${url}`));
            };
            
            // Set timeout for loading
            const timeout = setTimeout(() => {
                reject(new Error(`Timeout loading image from ${url}`));
            }, 10000); // 10 second timeout
            
            img.onload = () => {
                clearTimeout(timeout);
                resolve(img);
            };
            
            img.onerror = () => {
                clearTimeout(timeout);
                reject(new Error(`Failed to load image from ${url}`));
            };
            
            // Start loading
            img.crossOrigin = 'anonymous'; // Enable CORS for external images
            img.src = url;
        });
    }

    /**
     * Gets a sprite for a piece, returns null if not loaded or failed
     * @param {string} color - The piece color
     * @param {string} pieceType - The piece type
     * @returns {Image|null} The sprite image or null if not available
     */
    getSprite(color, pieceType) {
        const cacheKey = this._getCacheKey(color, pieceType);
        return this.sprites.get(cacheKey) || null;
    }

    /**
     * Checks if a sprite is available for a piece
     * @param {string} color - The piece color
     * @param {string} pieceType - The piece type
     * @returns {boolean} True if sprite is available, false otherwise
     */
    hasSpriteAvailable(color, pieceType) {
        const sprite = this.getSprite(color, pieceType);
        return sprite !== null && sprite !== undefined;
    }

    /**
     * Checks if a sprite is currently loading
     * @param {string} color - The piece color
     * @param {string} pieceType - The piece type
     * @returns {boolean} True if sprite is loading, false otherwise
     */
    isSpriteLoading(color, pieceType) {
        const cacheKey = this._getCacheKey(color, pieceType);
        return this.loadingPromises.has(cacheKey);
    }

    /**
     * Gets the fallback text symbol for a piece
     * @param {string} color - The piece color
     * @param {string} pieceType - The piece type
     * @returns {string} Unicode chess symbol
     */
    getFallbackSymbol(color, pieceType) {
        const symbols = {
            [Color.WHITE]: {
                [PieceType.KING]: '♔',
                [PieceType.QUEEN]: '♕',
                [PieceType.ROOK]: '♖',
                [PieceType.BISHOP]: '♗',
                [PieceType.KNIGHT]: '♘',
                [PieceType.PAWN]: '♙'
            },
            [Color.BLACK]: {
                [PieceType.KING]: '♚',
                [PieceType.QUEEN]: '♛',
                [PieceType.ROOK]: '♜',
                [PieceType.BISHOP]: '♝',
                [PieceType.KNIGHT]: '♞',
                [PieceType.PAWN]: '♟'
            }
        };
        
        return symbols[color][pieceType] || '?';
    }

    /**
     * Forces fallback mode for all pieces (useful for testing or when sprites consistently fail)
     */
    enableFallbackMode() {
        this.fallbackMode = true;
        console.log('Sprite fallback mode enabled - using text symbols');
    }

    /**
     * Disables fallback mode
     */
    disableFallbackMode() {
        this.fallbackMode = false;
        console.log('Sprite fallback mode disabled - using images when available');
    }

    /**
     * Checks if fallback mode is enabled
     * @returns {boolean} True if fallback mode is enabled
     */
    isFallbackMode() {
        return this.fallbackMode;
    }

    /**
     * Clears the sprite cache and resets loading state
     */
    clearCache() {
        this.sprites.clear();
        this.loadingPromises.clear();
        this.loadAttempts.clear();
        console.log('Sprite cache cleared');
    }

    /**
     * Gets loading statistics
     * @returns {Object} Object containing loading statistics
     */
    getLoadingStats() {
        const totalSprites = Object.keys(Color).length * Object.keys(PieceType).length;
        const loadedSprites = Array.from(this.sprites.values()).filter(sprite => sprite !== null).length;
        const failedSprites = Array.from(this.sprites.values()).filter(sprite => sprite === null).length;
        const loadingSprites = this.loadingPromises.size;
        
        return {
            total: totalSprites,
            loaded: loadedSprites,
            failed: failedSprites,
            loading: loadingSprites,
            loadedPercentage: Math.round((loadedSprites / totalSprites) * 100)
        };
    }

    /**
     * Utility method to create a delay
     * @private
     */
    _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}