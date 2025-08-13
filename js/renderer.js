/**
 * Chess board renderer using HTML5 Canvas
 */
class ChessRenderer {
    constructor(canvas, spriteManager = null) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.squareSize = 80; // 640px / 8 squares
        this.boardSize = 640;
        this.spriteManager = spriteManager;
        
        // Colors
        this.lightSquareColor = '#F0D9B5';
        this.darkSquareColor = '#B58863';
        this.highlightColor = '#FFFF00';
        this.selectedColor = '#00FF00';
        this.checkColor = '#FF0000';
        
        // Font settings for piece symbols (fallback)
        this.ctx.font = '48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
    }

    /**
     * Draws the chess board with alternating colors
     */
    drawBoard() {
        // Clear the canvas
        this.ctx.clearRect(0, 0, this.boardSize, this.boardSize);
        
        // Draw squares
        for (let rank = 0; rank < 8; rank++) {
            for (let file = 0; file < 8; file++) {
                const isLight = (rank + file) % 2 === 0;
                const color = isLight ? this.lightSquareColor : this.darkSquareColor;
                
                this.ctx.fillStyle = color;
                this.ctx.fillRect(
                    file * this.squareSize,
                    (7 - rank) * this.squareSize, // Flip vertically so rank 0 is at bottom
                    this.squareSize,
                    this.squareSize
                );
            }
        }
        
        // Draw coordinate labels
        this.drawCoordinates();
    }

    /**
     * Draws coordinate labels around the board
     */
    drawCoordinates() {
        this.ctx.fillStyle = '#000000';
        this.ctx.font = '12px Arial';
        
        // File labels (a-h) at bottom
        const files = 'abcdefgh';
        for (let file = 0; file < 8; file++) {
            this.ctx.fillText(
                files[file],
                file * this.squareSize + this.squareSize / 2,
                this.boardSize - 5
            );
        }
        
        // Rank labels (1-8) on the left
        for (let rank = 0; rank < 8; rank++) {
            this.ctx.fillText(
                (rank + 1).toString(),
                5,
                (7 - rank) * this.squareSize + this.squareSize / 2
            );
        }
    }

    /**
     * Draws all pieces on the board
     */
    drawPieces(board) {
        this.ctx.font = '48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        for (let rank = 0; rank < 8; rank++) {
            for (let file = 0; file < 8; file++) {
                const piece = board.getPiece(new Square(rank, file));
                if (piece) {
                    this.drawPiece(piece, new Square(rank, file));
                }
            }
        }
    }

    /**
     * Draws a single piece at the specified square
     */
    drawPiece(piece, square) {
        const x = square.file * this.squareSize + this.squareSize / 2;
        const y = (7 - square.rank) * this.squareSize + this.squareSize / 2;
        
        // Try to use sprite if available
        if (this.spriteManager && !this.spriteManager.isFallbackMode()) {
            const sprite = this.spriteManager.getSprite(piece.color, piece.type);
            if (sprite) {
                this._drawPieceSprite(sprite, x, y);
                return;
            }
        }
        
        // Fallback to text symbol
        this._drawPieceSymbol(piece, x, y);
    }

    /**
     * Draws a piece using sprite image
     * @private
     */
    _drawPieceSprite(sprite, x, y) {
        const spriteSize = this.squareSize * 0.8; // Make sprite slightly smaller than square
        const spriteX = x - spriteSize / 2;
        const spriteY = y - spriteSize / 2;
        
        try {
            this.ctx.drawImage(sprite, spriteX, spriteY, spriteSize, spriteSize);
        } catch (error) {
            console.warn('Error drawing sprite:', error);
            // Draw a placeholder rectangle to indicate sprite loading failure
            this.ctx.fillStyle = '#FF0000';
            this.ctx.fillRect(spriteX, spriteY, spriteSize, spriteSize);
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.font = '12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('?', x, y);
        }
    }

    /**
     * Draws a piece using text symbol (fallback)
     * @private
     */
    _drawPieceSymbol(piece, x, y) {
        // Set piece color
        this.ctx.fillStyle = piece.color === Color.WHITE ? '#FFFFFF' : '#000000';
        this.ctx.strokeStyle = piece.color === Color.WHITE ? '#000000' : '#FFFFFF';
        this.ctx.lineWidth = 2;
        
        // Use sprite manager's fallback symbol if available, otherwise use piece's symbol
        let symbol;
        if (this.spriteManager) {
            symbol = this.spriteManager.getFallbackSymbol(piece.color, piece.type);
        } else {
            symbol = piece.getSymbol();
        }
        
        this.ctx.fillText(symbol, x, y);
        this.ctx.strokeText(symbol, x, y);
    }

    /**
     * Highlights squares with different colors based on type
     */
    highlightSquares(squares, type) {
        let color;
        switch (type) {
            case HighlightType.SELECTED:
                color = this.selectedColor;
                break;
            case HighlightType.LEGAL_MOVE:
                color = this.highlightColor;
                break;
            case HighlightType.CHECK:
                color = this.checkColor;
                break;
            default:
                color = this.highlightColor;
        }
        
        this.ctx.fillStyle = color;
        this.ctx.globalAlpha = 0.5;
        
        squares.forEach(square => {
            if (square.isValid()) {
                this.ctx.fillRect(
                    square.file * this.squareSize,
                    (7 - square.rank) * this.squareSize,
                    this.squareSize,
                    this.squareSize
                );
            }
        });
        
        this.ctx.globalAlpha = 1.0;
    }

    /**
     * Converts canvas coordinates to board square
     */
    getSquareFromCoordinates(x, y) {
        const file = Math.floor(x / this.squareSize);
        const rank = 7 - Math.floor(y / this.squareSize); // Flip vertically
        
        const square = new Square(rank, file);
        return square.isValid() ? square : null;
    }

    /**
     * Gets the canvas coordinates for a square's center
     */
    getSquareCenter(square) {
        return {
            x: square.file * this.squareSize + this.squareSize / 2,
            y: (7 - square.rank) * this.squareSize + this.squareSize / 2
        };
    }

    /**
     * Renders the complete game state
     */
    render(gameState, highlightedSquares = [], highlightType = HighlightType.LEGAL_MOVE) {
        // Draw the board
        this.drawBoard();
        
        // Draw highlights
        if (highlightedSquares.length > 0) {
            this.highlightSquares(highlightedSquares, highlightType);
        }
        
        // Draw pieces
        this.drawPieces(gameState.getCurrentPosition());
    }

    /**
     * Animates a move (placeholder for now)
     */
    async animateMove(move) {
        // TODO: Implement smooth animation in later tasks
        return Promise.resolve();
    }

    /**
     * Shows move analysis tooltip (placeholder for now)
     */
    showMoveAnalysis(square, analysis) {
        // TODO: Implement in later tasks
    }

    /**
     * Sets the sprite manager for this renderer
     */
    setSpriteManager(spriteManager) {
        this.spriteManager = spriteManager;
    }

    /**
     * Gets the current sprite manager
     */
    getSpriteManager() {
        return this.spriteManager;
    }

    /**
     * Checks if sprites are being used for rendering
     */
    isUsingSpriteMode() {
        return this.spriteManager && !this.spriteManager.isFallbackMode();
    }
}