/**
 * Core data structures and types for the chess game
 */

// Piece types
const PieceType = {
    PAWN: 'pawn',
    ROOK: 'rook',
    KNIGHT: 'knight',
    BISHOP: 'bishop',
    QUEEN: 'queen',
    KING: 'king'
};

// Colors
const Color = {
    WHITE: 'white',
    BLACK: 'black'
};

// Special move types
const SpecialMoveType = {
    CASTLE: 'castle',
    EN_PASSANT: 'enPassant',
    PROMOTION: 'promotion'
};

// Game status
const GameStatus = {
    ONGOING: 'ongoing',
    WHITE_WINS: 'white_wins',
    BLACK_WINS: 'black_wins',
    DRAW: 'draw'
};

// Highlight types for visual feedback
const HighlightType = {
    SELECTED: 'selected',
    LEGAL_MOVE: 'legal_move',
    CHECK: 'check',
    LAST_MOVE: 'last_move'
};

/**
 * Represents a chess piece
 */
class Piece {
    constructor(type, color) {
        this.type = type;
        this.color = color;
        this.hasMoved = false;
    }

    /**
     * Creates a copy of this piece
     */
    copy() {
        const piece = new Piece(this.type, this.color);
        piece.hasMoved = this.hasMoved;
        return piece;
    }

    /**
     * Gets the symbol representation of the piece
     */
    getSymbol() {
        const symbols = {
            [PieceType.PAWN]: this.color === Color.WHITE ? '♙' : '♟',
            [PieceType.ROOK]: this.color === Color.WHITE ? '♖' : '♜',
            [PieceType.KNIGHT]: this.color === Color.WHITE ? '♘' : '♞',
            [PieceType.BISHOP]: this.color === Color.WHITE ? '♗' : '♝',
            [PieceType.QUEEN]: this.color === Color.WHITE ? '♕' : '♛',
            [PieceType.KING]: this.color === Color.WHITE ? '♔' : '♚'
        };
        return symbols[this.type] || '?';
    }
}

/**
 * Represents a square on the chess board
 */
class Square {
    constructor(rank, file) {
        this.rank = rank; // 0-7 (0 = rank 1, 7 = rank 8)
        this.file = file; // 0-7 (0 = file a, 7 = file h)
    }

    /**
     * Checks if this square equals another square
     */
    equals(other) {
        return this.rank === other.rank && this.file === other.file;
    }

    /**
     * Gets the algebraic notation for this square (e.g., "e4")
     */
    toAlgebraic() {
        const files = 'abcdefgh';
        return files[this.file] + (this.rank + 1);
    }

    /**
     * Creates a Square from algebraic notation (e.g., "e4")
     */
    static fromAlgebraic(notation) {
        const files = 'abcdefgh';
        const file = files.indexOf(notation[0]);
        const rank = parseInt(notation[1]) - 1;
        return new Square(rank, file);
    }

    /**
     * Checks if the square coordinates are valid
     */
    isValid() {
        return this.rank >= 0 && this.rank <= 7 && this.file >= 0 && this.file <= 7;
    }

    /**
     * Creates a copy of this square
     */
    copy() {
        return new Square(this.rank, this.file);
    }
}

/**
 * Represents a chess move
 */
class Move {
    constructor(from, to, piece, capturedPiece = null, specialMove = null, promotionPiece = null) {
        this.from = from;
        this.to = to;
        this.piece = piece;
        this.capturedPiece = capturedPiece;
        this.specialMove = specialMove;
        this.promotionPiece = promotionPiece;
    }

    /**
     * Checks if this move equals another move
     */
    equals(other) {
        return this.from.equals(other.from) && 
               this.to.equals(other.to) &&
               this.piece.type === other.piece.type &&
               this.piece.color === other.piece.color;
    }

    /**
     * Gets the algebraic notation for this move
     */
    toAlgebraic() {
        let notation = this.from.toAlgebraic() + this.to.toAlgebraic();
        
        if (this.promotionPiece) {
            notation += '=' + this.promotionPiece.toUpperCase();
        }
        
        return notation;
    }

    /**
     * Creates a copy of this move
     */
    copy() {
        return new Move(
            this.from.copy(),
            this.to.copy(),
            this.piece.copy(),
            this.capturedPiece ? this.capturedPiece.copy() : null,
            this.specialMove,
            this.promotionPiece
        );
    }
}

/**
 * Represents the chess board as an 8x8 array
 */
class Board {
    constructor() {
        // Initialize 8x8 board with null values
        this.squares = Array(8).fill(null).map(() => Array(8).fill(null));
        this.setupInitialPosition();
    }

    /**
     * Sets up the initial chess position
     */
    setupInitialPosition() {
        // Clear the board
        for (let rank = 0; rank < 8; rank++) {
            for (let file = 0; file < 8; file++) {
                this.squares[rank][file] = null;
            }
        }

        // Place white pieces
        this.squares[0][0] = new Piece(PieceType.ROOK, Color.WHITE);
        this.squares[0][1] = new Piece(PieceType.KNIGHT, Color.WHITE);
        this.squares[0][2] = new Piece(PieceType.BISHOP, Color.WHITE);
        this.squares[0][3] = new Piece(PieceType.QUEEN, Color.WHITE);
        this.squares[0][4] = new Piece(PieceType.KING, Color.WHITE);
        this.squares[0][5] = new Piece(PieceType.BISHOP, Color.WHITE);
        this.squares[0][6] = new Piece(PieceType.KNIGHT, Color.WHITE);
        this.squares[0][7] = new Piece(PieceType.ROOK, Color.WHITE);

        // Place white pawns
        for (let file = 0; file < 8; file++) {
            this.squares[1][file] = new Piece(PieceType.PAWN, Color.WHITE);
        }

        // Place black pieces
        this.squares[7][0] = new Piece(PieceType.ROOK, Color.BLACK);
        this.squares[7][1] = new Piece(PieceType.KNIGHT, Color.BLACK);
        this.squares[7][2] = new Piece(PieceType.BISHOP, Color.BLACK);
        this.squares[7][3] = new Piece(PieceType.QUEEN, Color.BLACK);
        this.squares[7][4] = new Piece(PieceType.KING, Color.BLACK);
        this.squares[7][5] = new Piece(PieceType.BISHOP, Color.BLACK);
        this.squares[7][6] = new Piece(PieceType.KNIGHT, Color.BLACK);
        this.squares[7][7] = new Piece(PieceType.ROOK, Color.BLACK);

        // Place black pawns
        for (let file = 0; file < 8; file++) {
            this.squares[6][file] = new Piece(PieceType.PAWN, Color.BLACK);
        }
    }

    /**
     * Gets the piece at a given square
     */
    getPiece(square) {
        if (!square.isValid()) {
            return null;
        }
        return this.squares[square.rank][square.file];
    }

    /**
     * Sets a piece at a given square
     */
    setPiece(square, piece) {
        if (square.isValid()) {
            this.squares[square.rank][square.file] = piece;
        }
    }

    /**
     * Removes a piece from a given square
     */
    removePiece(square) {
        if (square.isValid()) {
            this.squares[square.rank][square.file] = null;
        }
    }

    /**
     * Checks if a square is empty
     */
    isEmpty(square) {
        return this.getPiece(square) === null;
    }

    /**
     * Creates a copy of the board
     */
    copy() {
        const newBoard = new Board();
        for (let rank = 0; rank < 8; rank++) {
            for (let file = 0; file < 8; file++) {
                const piece = this.squares[rank][file];
                newBoard.squares[rank][file] = piece ? piece.copy() : null;
            }
        }
        return newBoard;
    }

    /**
     * Finds the king of a given color
     */
    findKing(color) {
        for (let rank = 0; rank < 8; rank++) {
            for (let file = 0; file < 8; file++) {
                const piece = this.squares[rank][file];
                if (piece && piece.type === PieceType.KING && piece.color === color) {
                    return new Square(rank, file);
                }
            }
        }
        return null;
    }

    /**
     * Gets all pieces of a given color
     */
    getPieces(color) {
        const pieces = [];
        for (let rank = 0; rank < 8; rank++) {
            for (let file = 0; file < 8; file++) {
                const piece = this.squares[rank][file];
                if (piece && piece.color === color) {
                    pieces.push({
                        piece: piece,
                        square: new Square(rank, file)
                    });
                }
            }
        }
        return pieces;
    }
}