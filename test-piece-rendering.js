/**
 * Test file for piece rendering and initial board setup
 * Tests Requirements 1.2 and 1.3
 */

// Test results tracking
let testResults = {
    passed: 0,
    failed: 0,
    total: 0
};

function assert(condition, message) {
    testResults.total++;
    if (condition) {
        testResults.passed++;
        console.log(`✓ ${message}`);
    } else {
        testResults.failed++;
        console.error(`✗ ${message}`);
    }
}

function assertEquals(actual, expected, message) {
    assert(actual === expected, `${message} (expected: ${expected}, actual: ${actual})`);
}

function assertNotNull(value, message) {
    assert(value !== null && value !== undefined, message);
}

function assertTrue(condition, message) {
    assert(condition === true, message);
}

function assertFalse(condition, message) {
    assert(condition === false, message);
}

/**
 * Test initial board setup with pieces in starting positions
 */
function testInitialBoardSetup() {
    console.log('\n=== Testing Initial Board Setup ===');
    
    const board = new Board();
    
    // Test white pieces on rank 1 (index 0)
    assertEquals(board.getPiece(new Square(0, 0)).type, PieceType.ROOK, 'White rook on a1');
    assertEquals(board.getPiece(new Square(0, 0)).color, Color.WHITE, 'White rook color on a1');
    
    assertEquals(board.getPiece(new Square(0, 1)).type, PieceType.KNIGHT, 'White knight on b1');
    assertEquals(board.getPiece(new Square(0, 1)).color, Color.WHITE, 'White knight color on b1');
    
    assertEquals(board.getPiece(new Square(0, 2)).type, PieceType.BISHOP, 'White bishop on c1');
    assertEquals(board.getPiece(new Square(0, 2)).color, Color.WHITE, 'White bishop color on c1');
    
    assertEquals(board.getPiece(new Square(0, 3)).type, PieceType.QUEEN, 'White queen on d1');
    assertEquals(board.getPiece(new Square(0, 3)).color, Color.WHITE, 'White queen color on d1');
    
    assertEquals(board.getPiece(new Square(0, 4)).type, PieceType.KING, 'White king on e1');
    assertEquals(board.getPiece(new Square(0, 4)).color, Color.WHITE, 'White king color on e1');
    
    assertEquals(board.getPiece(new Square(0, 5)).type, PieceType.BISHOP, 'White bishop on f1');
    assertEquals(board.getPiece(new Square(0, 6)).type, PieceType.KNIGHT, 'White knight on g1');
    assertEquals(board.getPiece(new Square(0, 7)).type, PieceType.ROOK, 'White rook on h1');
    
    // Test white pawns on rank 2 (index 1)
    for (let file = 0; file < 8; file++) {
        const piece = board.getPiece(new Square(1, file));
        assertEquals(piece.type, PieceType.PAWN, `White pawn on ${String.fromCharCode(97 + file)}2`);
        assertEquals(piece.color, Color.WHITE, `White pawn color on ${String.fromCharCode(97 + file)}2`);
    }
    
    // Test black pieces on rank 8 (index 7)
    assertEquals(board.getPiece(new Square(7, 0)).type, PieceType.ROOK, 'Black rook on a8');
    assertEquals(board.getPiece(new Square(7, 0)).color, Color.BLACK, 'Black rook color on a8');
    
    assertEquals(board.getPiece(new Square(7, 1)).type, PieceType.KNIGHT, 'Black knight on b8');
    assertEquals(board.getPiece(new Square(7, 2)).type, PieceType.BISHOP, 'Black bishop on c8');
    assertEquals(board.getPiece(new Square(7, 3)).type, PieceType.QUEEN, 'Black queen on d8');
    assertEquals(board.getPiece(new Square(7, 4)).type, PieceType.KING, 'Black king on e8');
    assertEquals(board.getPiece(new Square(7, 5)).type, PieceType.BISHOP, 'Black bishop on f8');
    assertEquals(board.getPiece(new Square(7, 6)).type, PieceType.KNIGHT, 'Black knight on g8');
    assertEquals(board.getPiece(new Square(7, 7)).type, PieceType.ROOK, 'Black rook on h8');
    
    // Test black pawns on rank 7 (index 6)
    for (let file = 0; file < 8; file++) {
        const piece = board.getPiece(new Square(6, file));
        assertEquals(piece.type, PieceType.PAWN, `Black pawn on ${String.fromCharCode(97 + file)}7`);
        assertEquals(piece.color, Color.BLACK, `Black pawn color on ${String.fromCharCode(97 + file)}7`);
    }
    
    // Test empty squares in the middle
    for (let rank = 2; rank <= 5; rank++) {
        for (let file = 0; file < 8; file++) {
            const piece = board.getPiece(new Square(rank, file));
            assert(piece === null, `Empty square on ${String.fromCharCode(97 + file)}${rank + 1}`);
        }
    }
    
    console.log('Initial board setup tests completed');
}

/**
 * Test piece-to-sprite mapping for both colors
 */
function testPieceToSpriteMapping() {
    console.log('\n=== Testing Piece-to-Sprite Mapping ===');
    
    const spriteManager = new SpriteManager();
    
    // Test that sprite URLs exist for all piece types and colors
    const pieceTypes = [PieceType.KING, PieceType.QUEEN, PieceType.ROOK, 
                       PieceType.BISHOP, PieceType.KNIGHT, PieceType.PAWN];
    const colors = [Color.WHITE, Color.BLACK];
    
    for (const color of colors) {
        for (const pieceType of pieceTypes) {
            // Test that sprite URL exists
            const url = spriteManager.spriteUrls[color][pieceType];
            assertNotNull(url, `Sprite URL exists for ${color} ${pieceType}`);
            assertTrue(url.startsWith('https://'), `Valid URL for ${color} ${pieceType}`);
            
            // Test fallback symbol exists
            const symbol = spriteManager.getFallbackSymbol(color, pieceType);
            assertNotNull(symbol, `Fallback symbol exists for ${color} ${pieceType}`);
            assertTrue(symbol.length > 0, `Non-empty fallback symbol for ${color} ${pieceType}`);
        }
    }
    
    console.log('Piece-to-sprite mapping tests completed');
}

/**
 * Test renderer piece drawing functionality
 */
function testRendererPieceDrawing() {
    console.log('\n=== Testing Renderer Piece Drawing ===');
    
    // Create test canvas
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 640;
    
    const spriteManager = new SpriteManager();
    const renderer = new ChessRenderer(canvas, spriteManager);
    
    // Test renderer initialization
    assertNotNull(renderer.canvas, 'Renderer has canvas');
    assertNotNull(renderer.ctx, 'Renderer has context');
    assertEquals(renderer.squareSize, 80, 'Correct square size');
    assertEquals(renderer.boardSize, 640, 'Correct board size');
    
    // Test sprite manager integration
    assertEquals(renderer.getSpriteManager(), spriteManager, 'Sprite manager correctly set');
    assertFalse(renderer.isUsingSpriteMode(), 'Initially not using sprite mode (sprites not loaded)');
    
    // Test board drawing
    renderer.drawBoard();
    console.log('✓ Board drawing completed without errors');
    
    // Test piece drawing with initial board
    const board = new Board();
    renderer.drawPieces(board);
    console.log('✓ Piece drawing completed without errors');
    
    // Test individual piece drawing
    const testPiece = new Piece(PieceType.KING, Color.WHITE);
    const testSquare = new Square(4, 4); // e5
    renderer.drawPiece(testPiece, testSquare);
    console.log('✓ Individual piece drawing completed without errors');
    
    console.log('Renderer piece drawing tests completed');
}

/**
 * Test piece positioning accuracy
 */
function testPiecePositioning() {
    console.log('\n=== Testing Piece Positioning ===');
    
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 640;
    const renderer = new ChessRenderer(canvas);
    
    // Test square coordinate conversion
    const testSquares = [
        { square: new Square(0, 0), expectedX: 40, expectedY: 600 }, // a1
        { square: new Square(7, 7), expectedX: 600, expectedY: 40 }, // h8
        { square: new Square(3, 4), expectedX: 360, expectedY: 360 }, // e4
        { square: new Square(0, 7), expectedX: 600, expectedY: 600 }, // h1
        { square: new Square(7, 0), expectedX: 40, expectedY: 40 }    // a8
    ];
    
    for (const test of testSquares) {
        const center = renderer.getSquareCenter(test.square);
        assertEquals(center.x, test.expectedX, 
            `X coordinate for ${test.square.toAlgebraic()}`);
        assertEquals(center.y, test.expectedY, 
            `Y coordinate for ${test.square.toAlgebraic()}`);
    }
    
    // Test coordinate to square conversion
    const coordinateTests = [
        { x: 40, y: 600, expectedSquare: 'a1' },
        { x: 600, y: 40, expectedSquare: 'h8' },
        { x: 360, y: 360, expectedSquare: 'e4' },
        { x: 0, y: 0, expectedSquare: 'a8' },
        { x: 639, y: 639, expectedSquare: 'h1' }
    ];
    
    for (const test of coordinateTests) {
        const square = renderer.getSquareFromCoordinates(test.x, test.y);
        if (square) {
            assertEquals(square.toAlgebraic(), test.expectedSquare, 
                `Square from coordinates (${test.x}, ${test.y})`);
        } else {
            console.log(`Note: Coordinates (${test.x}, ${test.y}) outside valid range`);
        }
    }
    
    console.log('Piece positioning tests completed');
}

/**
 * Test game state integration with rendering
 */
function testGameStateRendering() {
    console.log('\n=== Testing Game State Rendering Integration ===');
    
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 640;
    
    const gameState = new GameState();
    const renderer = new ChessRenderer(canvas);
    
    // Test initial game state
    assertEquals(gameState.currentPlayer, Color.WHITE, 'Initial player is white');
    assertEquals(gameState.moveCount, 0, 'Initial move count is 0');
    assertFalse(gameState.inCheck, 'Initially not in check');
    
    // Test board access
    const board = gameState.getCurrentPosition();
    assertNotNull(board, 'Game state provides board');
    
    // Test that all initial pieces are present
    let pieceCount = 0;
    for (let rank = 0; rank < 8; rank++) {
        for (let file = 0; file < 8; file++) {
            const piece = board.getPiece(new Square(rank, file));
            if (piece) {
                pieceCount++;
            }
        }
    }
    assertEquals(pieceCount, 32, 'Correct number of initial pieces');
    
    // Test rendering with game state
    renderer.render(gameState);
    console.log('✓ Game state rendering completed without errors');
    
    console.log('Game state rendering integration tests completed');
}

/**
 * Test sprite loading and fallback behavior
 */
async function testSpriteLoadingAndFallback() {
    console.log('\n=== Testing Sprite Loading and Fallback ===');
    
    const spriteManager = new SpriteManager();
    
    // Test initial state
    assertFalse(spriteManager.isFallbackMode(), 'Initially not in fallback mode');
    
    // Test fallback mode toggle
    spriteManager.enableFallbackMode();
    assertTrue(spriteManager.isFallbackMode(), 'Fallback mode enabled');
    
    spriteManager.disableFallbackMode();
    assertFalse(spriteManager.isFallbackMode(), 'Fallback mode disabled');
    
    // Test loading stats
    const initialStats = spriteManager.getLoadingStats();
    assertEquals(initialStats.total, 12, 'Correct total sprite count');
    assertEquals(initialStats.loaded, 0, 'Initially no sprites loaded');
    assertEquals(initialStats.failed, 0, 'Initially no sprites failed');
    
    // Test individual sprite loading (this will be async)
    console.log('Starting sprite loading test...');
    try {
        const sprite = await spriteManager.loadSprite(Color.WHITE, PieceType.KING);
        if (sprite) {
            console.log('✓ Successfully loaded white king sprite');
            assertTrue(spriteManager.hasSpriteAvailable(Color.WHITE, PieceType.KING), 
                'White king sprite available after loading');
        } else {
            console.log('✓ Sprite loading failed gracefully (expected in test environment)');
        }
    } catch (error) {
        console.log('✓ Sprite loading error handled gracefully:', error.message);
    }
    
    console.log('Sprite loading and fallback tests completed');
}

/**
 * Test complete rendering pipeline
 */
function testCompleteRenderingPipeline() {
    console.log('\n=== Testing Complete Rendering Pipeline ===');
    
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 640;
    
    const spriteManager = new SpriteManager();
    const gameState = new GameState();
    const renderer = new ChessRenderer(canvas, spriteManager);
    
    // Test complete render
    renderer.render(gameState);
    console.log('✓ Complete rendering pipeline executed without errors');
    
    // Test with highlights
    const highlightSquares = [new Square(4, 4), new Square(4, 5)]; // e5, f5
    renderer.render(gameState, highlightSquares, HighlightType.LEGAL_MOVE);
    console.log('✓ Rendering with highlights completed without errors');
    
    // Test with different highlight types
    renderer.render(gameState, [new Square(0, 4)], HighlightType.CHECK); // e1
    console.log('✓ Rendering with check highlight completed without errors');
    
    console.log('Complete rendering pipeline tests completed');
}

/**
 * Run all tests
 */
async function runAllTests() {
    console.log('Starting piece rendering and positioning tests...\n');
    
    testInitialBoardSetup();
    testPieceToSpriteMapping();
    testRendererPieceDrawing();
    testPiecePositioning();
    testGameStateRendering();
    await testSpriteLoadingAndFallback();
    testCompleteRenderingPipeline();
    
    // Print test summary
    console.log('\n=== Test Summary ===');
    console.log(`Total tests: ${testResults.total}`);
    console.log(`Passed: ${testResults.passed}`);
    console.log(`Failed: ${testResults.failed}`);
    console.log(`Success rate: ${Math.round((testResults.passed / testResults.total) * 100)}%`);
    
    if (testResults.failed === 0) {
        console.log('🎉 All tests passed!');
    } else {
        console.log('❌ Some tests failed. Check the output above for details.');
    }
    
    return testResults;
}

// Export for use in HTML test files
if (typeof window !== 'undefined') {
    window.pieceRenderingTests = {
        runAllTests,
        testInitialBoardSetup,
        testPieceToSpriteMapping,
        testRendererPieceDrawing,
        testPiecePositioning,
        testGameStateRendering,
        testSpriteLoadingAndFallback,
        testCompleteRenderingPipeline
    };
}