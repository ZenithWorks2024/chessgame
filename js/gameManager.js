/**
 * Game manager that coordinates all game components
 */
class GameManager {
    constructor(canvas) {
        this.gameState = new GameState();
        this.renderer = new ChessRenderer(canvas);
        this.selectedSquare = null;
        this.highlightedSquares = [];
        
        // UI elements (may not exist in all test environments)
        this.currentPlayerElement = document.getElementById('current-player');
        this.gameMessageElement = document.getElementById('game-message');
        this.capturedWhiteElement = document.getElementById('captured-white');
        this.capturedBlackElement = document.getElementById('captured-black');
        this.newGameButton = document.getElementById('new-game-btn');
        this.undoButton = document.getElementById('undo-btn');
        
        this.setupEventListeners();
        this.updateUI();
        this.render();
    }

    /**
     * Sets up event listeners for user interaction
     */
    setupEventListeners() {
        // Canvas click events
        this.renderer.canvas.addEventListener('click', (event) => {
            this.handleCanvasClick(event);
        });

        // Button events (only if elements exist)
        if (this.newGameButton) {
            this.newGameButton.addEventListener('click', () => {
                this.startNewGame();
            });
        }

        if (this.undoButton) {
            this.undoButton.addEventListener('click', () => {
                this.undoLastMove();
            });
        }
    }

    /**
     * Handles canvas click events
     */
    handleCanvasClick(event) {
        const rect = this.renderer.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        const clickedSquare = this.renderer.getSquareFromCoordinates(x, y);
        if (!clickedSquare) {
            return;
        }

        this.handleSquareClick(clickedSquare);
    }

    /**
     * Handles square selection and move execution
     */
    handleSquareClick(square) {
        const piece = this.gameState.board.getPiece(square);
        
        if (this.selectedSquare === null) {
            // No piece selected - try to select a piece
            if (piece && piece.color === this.gameState.currentPlayer) {
                this.selectSquare(square);
            }
        } else {
            // A piece is already selected
            if (this.selectedSquare.equals(square)) {
                // Clicked on the same square - deselect
                this.deselectSquare();
            } else if (piece && piece.color === this.gameState.currentPlayer) {
                // Clicked on another piece of the same color - select it instead
                this.selectSquare(square);
            } else {
                // Try to make a move
                this.attemptMove(this.selectedSquare, square);
            }
        }
    }

    /**
     * Selects a square and highlights legal moves
     */
    selectSquare(square) {
        this.selectedSquare = square;
        
        // Get legal moves for this piece (placeholder - will be implemented in later tasks)
        const legalMoves = this.gameState.getLegalMoves(square);
        this.highlightedSquares = [square, ...legalMoves];
        
        this.render();
    }

    /**
     * Deselects the current square
     */
    deselectSquare() {
        this.selectedSquare = null;
        this.highlightedSquares = [];
        this.render();
    }

    /**
     * Attempts to make a move from one square to another
     */
    attemptMove(fromSquare, toSquare) {
        const piece = this.gameState.board.getPiece(fromSquare);
        const capturedPiece = this.gameState.board.getPiece(toSquare);
        
        if (!piece) {
            this.deselectSquare();
            return;
        }

        // Create move object
        const move = new Move(fromSquare, toSquare, piece, capturedPiece);
        
        // Try to make the move
        if (this.gameState.makeMove(move)) {
            this.deselectSquare();
            this.updateUI();
            this.render();
            
            // Show success message
            this.showMessage(`${piece.color} ${piece.type} moved to ${toSquare.toAlgebraic()}`);
        } else {
            // Invalid move
            this.showMessage('Invalid move!', 'error');
        }
    }

    /**
     * Starts a new game
     */
    startNewGame() {
        this.gameState.reset();
        this.deselectSquare();
        this.updateUI();
        this.render();
        this.showMessage('New game started!');
    }

    /**
     * Undoes the last move
     */
    undoLastMove() {
        if (this.gameState.undoMove()) {
            this.deselectSquare();
            this.updateUI();
            this.render();
            this.showMessage('Move undone');
        } else {
            this.showMessage('No moves to undo', 'error');
        }
    }

    /**
     * Updates the UI elements
     */
    updateUI() {
        // Update current player display
        const currentPlayer = this.gameState.currentPlayer;
        if (this.currentPlayerElement) {
            this.currentPlayerElement.textContent = `${currentPlayer.charAt(0).toUpperCase() + currentPlayer.slice(1)} to move`;
        }
        
        // Update undo button state
        if (this.undoButton) {
            this.undoButton.disabled = this.gameState.moveHistory.length === 0;
        }
        
        // Update captured pieces
        this.updateCapturedPieces();
    }

    /**
     * Updates the captured pieces display
     */
    updateCapturedPieces() {
        const capturedWhite = this.gameState.capturedPieces[Color.WHITE];
        const capturedBlack = this.gameState.capturedPieces[Color.BLACK];
        
        if (this.capturedWhiteElement) {
            this.capturedWhiteElement.textContent = capturedWhite.map(p => p.getSymbol()).join(' ');
        }
        if (this.capturedBlackElement) {
            this.capturedBlackElement.textContent = capturedBlack.map(p => p.getSymbol()).join(' ');
        }
    }

    /**
     * Shows a message to the user
     */
    showMessage(message, type = 'info') {
        if (this.gameMessageElement) {
            this.gameMessageElement.textContent = message;
            this.gameMessageElement.className = type;
            
            // Clear message after 3 seconds
            setTimeout(() => {
                this.gameMessageElement.textContent = '';
                this.gameMessageElement.className = '';
            }, 3000);
        }
        
        // Always log to console for debugging
        console.log(`Game message (${type}): ${message}`);
    }

    /**
     * Renders the current game state
     */
    render() {
        let highlightType = HighlightType.LEGAL_MOVE;
        let squaresToHighlight = [...this.highlightedSquares];
        
        // Highlight selected square differently
        if (this.selectedSquare) {
            this.renderer.highlightSquares([this.selectedSquare], HighlightType.SELECTED);
            squaresToHighlight = squaresToHighlight.filter(sq => !sq.equals(this.selectedSquare));
        }
        
        this.renderer.render(this.gameState, squaresToHighlight, highlightType);
    }
}