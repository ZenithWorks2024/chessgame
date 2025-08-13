/**
 * Game state management for the chess game
 */
class GameState {
    constructor() {
        this.board = new Board();
        this.currentPlayer = Color.WHITE;
        this.moveHistory = [];
        this.gameStatus = GameStatus.ONGOING;
        this.moveCount = 0;
        this.halfMoveClock = 0;
        this.inCheck = false;
        this.capturedPieces = {
            [Color.WHITE]: [],
            [Color.BLACK]: []
        };
        
        // Special move tracking
        this.enPassantTarget = null; // Square where en passant capture is possible
        this.castlingRights = {
            [Color.WHITE]: { kingside: true, queenside: true },
            [Color.BLACK]: { kingside: true, queenside: true }
        };
    }

    /**
     * Gets the current board position
     */
    getCurrentPosition() {
        return this.board;
    }

    /**
     * Makes a move on the board
     */
    makeMove(move) {
        // Validate the move is legal (basic validation for now)
        if (!this.isValidMove(move)) {
            return false;
        }

        // Store the move in history
        this.moveHistory.push(move.copy());

        // Handle captured piece
        if (move.capturedPiece) {
            this.capturedPieces[move.capturedPiece.color].push(move.capturedPiece);
        }

        // Execute the move on the board
        this.board.removePiece(move.from);
        this.board.setPiece(move.to, move.piece);

        // Mark piece as moved
        move.piece.hasMoved = true;

        // Handle special moves
        this.handleSpecialMove(move);

        // Update game state
        this.updateGameState();

        // Switch players
        this.currentPlayer = this.currentPlayer === Color.WHITE ? Color.BLACK : Color.WHITE;

        return true;
    }

    /**
     * Undoes the last move
     */
    undoMove() {
        if (this.moveHistory.length === 0) {
            return false;
        }

        const lastMove = this.moveHistory.pop();

        // Restore piece to original position
        this.board.removePiece(lastMove.to);
        this.board.setPiece(lastMove.from, lastMove.piece);

        // Restore captured piece if any
        if (lastMove.capturedPiece) {
            this.board.setPiece(lastMove.to, lastMove.capturedPiece);
            // Remove from captured pieces list
            const capturedList = this.capturedPieces[lastMove.capturedPiece.color];
            const index = capturedList.findIndex(p => p.type === lastMove.capturedPiece.type);
            if (index !== -1) {
                capturedList.splice(index, 1);
            }
        }

        // Handle special move restoration
        this.undoSpecialMove(lastMove);

        // Switch players back
        this.currentPlayer = this.currentPlayer === Color.WHITE ? Color.BLACK : Color.WHITE;

        // Update game state
        this.updateGameState();

        return true;
    }

    /**
     * Basic move validation (to be expanded in later tasks)
     */
    isValidMove(move) {
        // Basic checks
        if (!move.from.isValid() || !move.to.isValid()) {
            return false;
        }

        const piece = this.board.getPiece(move.from);
        if (!piece || piece.color !== this.currentPlayer) {
            return false;
        }

        // Can't capture own pieces
        const targetPiece = this.board.getPiece(move.to);
        if (targetPiece && targetPiece.color === piece.color) {
            return false;
        }

        return true;
    }

    /**
     * Handles special moves (placeholder for now)
     */
    handleSpecialMove(move) {
        // TODO: Implement castling, en passant, promotion in later tasks
        if (move.specialMove === SpecialMoveType.CASTLE) {
            // Handle castling
        } else if (move.specialMove === SpecialMoveType.EN_PASSANT) {
            // Handle en passant
        } else if (move.specialMove === SpecialMoveType.PROMOTION) {
            // Handle pawn promotion
        }
    }

    /**
     * Undoes special moves (placeholder for now)
     */
    undoSpecialMove(move) {
        // TODO: Implement in later tasks
    }

    /**
     * Updates the game state after a move
     */
    updateGameState() {
        // Update move counters
        this.moveCount++;
        
        // Check if current player is in check (placeholder)
        this.inCheck = this.isInCheck(this.currentPlayer);
        
        // Update game status (placeholder - will be expanded in later tasks)
        this.gameStatus = GameStatus.ONGOING;
    }

    /**
     * Checks if a color is in check (placeholder implementation)
     */
    isInCheck(color) {
        // TODO: Implement proper check detection in later tasks
        return false;
    }

    /**
     * Gets legal moves for a piece at a given square (placeholder)
     */
    getLegalMoves(square) {
        // TODO: Implement proper legal move generation in later tasks
        return [];
    }

    /**
     * Checks if the game is in checkmate (placeholder)
     */
    isCheckmate(color) {
        // TODO: Implement in later tasks
        return false;
    }

    /**
     * Checks if the game is in stalemate (placeholder)
     */
    isStalemate(color) {
        // TODO: Implement in later tasks
        return false;
    }

    /**
     * Gets the current game status
     */
    getGameStatus() {
        return {
            phase: this.getGamePhase(),
            result: this.gameStatus,
            currentPlayer: this.currentPlayer,
            moveCount: this.moveCount,
            halfMoveClock: this.halfMoveClock,
            inCheck: this.inCheck,
            availableMoves: this.getLegalMoves()
        };
    }

    /**
     * Determines the current game phase
     */
    getGamePhase() {
        if (this.moveCount < 20) {
            return 'opening';
        } else if (this.moveCount < 60) {
            return 'middlegame';
        } else {
            return 'endgame';
        }
    }

    /**
     * Resets the game to initial state
     */
    reset() {
        this.board = new Board();
        this.currentPlayer = Color.WHITE;
        this.moveHistory = [];
        this.gameStatus = GameStatus.ONGOING;
        this.moveCount = 0;
        this.halfMoveClock = 0;
        this.inCheck = false;
        this.capturedPieces = {
            [Color.WHITE]: [],
            [Color.BLACK]: []
        };
        this.enPassantTarget = null;
        this.castlingRights = {
            [Color.WHITE]: { kingside: true, queenside: true },
            [Color.BLACK]: { kingside: true, queenside: true }
        };
    }
}