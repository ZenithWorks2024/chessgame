/**
 * Unit tests for board rendering functionality
 * This can be run with Node.js using a DOM simulation
 */

// Simple test framework
class TestFramework {
    constructor() {
        this.tests = [];
        this.passed = 0;
        this.failed = 0;
    }

    test(name, testFunction) {
        this.tests.push({ name, testFunction });
    }

    async runTests() {
        console.log('🧪 Running Board Rendering Tests...\n');
        
        for (const test of this.tests) {
            try {
                await test.testFunction();
                console.log(`✅ ${test.name}`);
                this.passed++;
            } catch (error) {
                console.log(`❌ ${test.name}`);
                console.log(`   Error: ${error.message}\n`);
                this.failed++;
            }
        }

        console.log(`\n📊 Test Summary:`);
        console.log(`   Total: ${this.passed + this.failed}`);
        console.log(`   Passed: ${this.passed}`);
        console.log(`   Failed: ${this.failed}`);
        
        if (this.failed === 0) {
            console.log('\n🎉 All tests passed!');
        } else {
            console.log('\n⚠️  Some tests failed.');
        }
    }

    assert(condition, message) {
        if (!condition) {
            throw new Error(message || 'Assertion failed');
        }
    }

    assertEqual(actual, expected, message) {
        if (actual !== expected) {
            throw new Error(message || `Expected ${expected}, but got ${actual}`);
        }
    }

    assertNotNull(value, message) {
        if (value === null || value === undefined) {
            throw new Error(message || 'Expected value to not be null/undefined');
        }
    }
}

// Mock Canvas API for Node.js testing
class MockCanvas {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.context = new MockCanvasContext();
    }

    getContext(type) {
        return this.context;
    }
}

class MockCanvasContext {
    constructor() {
        this.fillStyle = '#000000';
        this.strokeStyle = '#000000';
        this.font = '12px Arial';
        this.textAlign = 'left';
        this.textBaseline = 'top';
        this.lineWidth = 1;
        this.globalAlpha = 1;
        this.operations = []; // Track drawing operations for testing
    }

    clearRect(x, y, width, height) {
        this.operations.push({ type: 'clearRect', x, y, width, height });
    }

    fillRect(x, y, width, height) {
        this.operations.push({ 
            type: 'fillRect', 
            x, y, width, height, 
            fillStyle: this.fillStyle 
        });
    }

    fillText(text, x, y) {
        this.operations.push({ 
            type: 'fillText', 
            text, x, y, 
            fillStyle: this.fillStyle,
            font: this.font 
        });
    }

    strokeText(text, x, y) {
        this.operations.push({ 
            type: 'strokeText', 
            text, x, y, 
            strokeStyle: this.strokeStyle,
            font: this.font 
        });
    }

    getImageData(x, y, width, height) {
        // Mock image data
        const data = new Uint8ClampedArray(width * height * 4);
        // Fill with some mock data to simulate drawn content
        for (let i = 0; i < data.length; i += 4) {
            data[i] = 128;     // R
            data[i + 1] = 128; // G
            data[i + 2] = 128; // B
            data[i + 3] = 255; // A
        }
        return { data };
    }
}

// Load the chess game modules (simplified for testing)
const PieceType = {
    PAWN: 'pawn',
    ROOK: 'rook',
    KNIGHT: 'knight',
    BISHOP: 'bishop',
    QUEEN: 'queen',
    KING: 'king'
};

const Color = {
    WHITE: 'white',
    BLACK: 'black'
};

const HighlightType = {
    SELECTED: 'selected',
    LEGAL_MOVE: 'legal_move',
    CHECK: 'check',
    LAST_MOVE: 'last_move'
};

class Square {
    constructor(rank, file) {
        this.rank = rank;
        this.file = file;
    }

    equals(other) {
        return this.rank === other.rank && this.file === other.file;
    }

    isValid() {
        return this.rank >= 0 && this.rank <= 7 && this.file >= 0 && this.file <= 7;
    }

    toAlgebraic() {
        const files = 'abcdefgh';
        return files[this.file] + (this.rank + 1);
    }
}

// Simplified ChessRenderer for testing
class ChessRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.squareSize = 80;
        this.boardSize = 640;
        
        this.lightSquareColor = '#F0D9B5';
        this.darkSquareColor = '#B58863';
        this.highlightColor = '#FFFF00';
        this.selectedColor = '#00FF00';
        this.checkColor = '#FF0000';
        
        this.ctx.font = '48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
    }

    drawBoard() {
        this.ctx.clearRect(0, 0, this.boardSize, this.boardSize);
        
        for (let rank = 0; rank < 8; rank++) {
            for (let file = 0; file < 8; file++) {
                const isLight = (rank + file) % 2 === 0;
                const color = isLight ? this.lightSquareColor : this.darkSquareColor;
                
                this.ctx.fillStyle = color;
                this.ctx.fillRect(
                    file * this.squareSize,
                    (7 - rank) * this.squareSize,
                    this.squareSize,
                    this.squareSize
                );
            }
        }
        
        this.drawCoordinates();
    }

    drawCoordinates() {
        this.ctx.fillStyle = '#000000';
        this.ctx.font = '12px Arial';
        
        const files = 'abcdefgh';
        for (let file = 0; file < 8; file++) {
            this.ctx.fillText(
                files[file],
                file * this.squareSize + this.squareSize / 2,
                this.boardSize - 5
            );
        }
        
        for (let rank = 0; rank < 8; rank++) {
            this.ctx.fillText(
                (rank + 1).toString(),
                5,
                (7 - rank) * this.squareSize + this.squareSize / 2
            );
        }
    }

    getSquareFromCoordinates(x, y) {
        const file = Math.floor(x / this.squareSize);
        const rank = 7 - Math.floor(y / this.squareSize);
        
        const square = new Square(rank, file);
        return square.isValid() ? square : null;
    }

    getSquareCenter(square) {
        return {
            x: square.file * this.squareSize + this.squareSize / 2,
            y: (7 - square.rank) * this.squareSize + this.squareSize / 2
        };
    }
}

// Run the tests
async function runTests() {
    const testFramework = new TestFramework();
    
    // Create mock canvas and renderer
    const canvas = new MockCanvas(640, 640);
    const renderer = new ChessRenderer(canvas);

    // Test 1: Constructor
    testFramework.test('ChessRenderer constructor initializes correctly', () => {
        testFramework.assertNotNull(renderer, 'Renderer should be created');
        testFramework.assertNotNull(renderer.canvas, 'Canvas should be set');
        testFramework.assertNotNull(renderer.ctx, 'Context should be set');
        testFramework.assertEqual(renderer.squareSize, 80, 'Square size should be 80');
        testFramework.assertEqual(renderer.boardSize, 640, 'Board size should be 640');
    });

    // Test 2: drawBoard method
    testFramework.test('drawBoard method executes without errors', () => {
        testFramework.assert(typeof renderer.drawBoard === 'function', 'drawBoard should be a function');
        
        // Clear operations log
        renderer.ctx.operations = [];
        
        // This should not throw an error
        renderer.drawBoard();
        
        // Verify that drawing operations were performed
        const operations = renderer.ctx.operations;
        testFramework.assert(operations.length > 0, 'Should have performed drawing operations');
        
        // Should have cleared the canvas
        const clearOps = operations.filter(op => op.type === 'clearRect');
        testFramework.assert(clearOps.length > 0, 'Should have cleared the canvas');
        
        // Should have drawn squares
        const fillRectOps = operations.filter(op => op.type === 'fillRect');
        testFramework.assert(fillRectOps.length >= 64, 'Should have drawn at least 64 squares');
    });

    // Test 3: Alternating colors
    testFramework.test('Board uses alternating square colors', () => {
        renderer.ctx.operations = [];
        renderer.drawBoard();
        
        const fillRectOps = renderer.ctx.operations.filter(op => op.type === 'fillRect');
        
        // Check that we have both light and dark colors
        const lightSquares = fillRectOps.filter(op => op.fillStyle === renderer.lightSquareColor);
        const darkSquares = fillRectOps.filter(op => op.fillStyle === renderer.darkSquareColor);
        
        testFramework.assert(lightSquares.length > 0, 'Should have light squares');
        testFramework.assert(darkSquares.length > 0, 'Should have dark squares');
        testFramework.assertEqual(lightSquares.length, 32, 'Should have 32 light squares');
        testFramework.assertEqual(darkSquares.length, 32, 'Should have 32 dark squares');
    });

    // Test 4: Coordinate labels
    testFramework.test('Coordinate labels are drawn', () => {
        renderer.ctx.operations = [];
        renderer.drawBoard();
        
        const textOps = renderer.ctx.operations.filter(op => op.type === 'fillText');
        
        // Should have file labels (a-h) and rank labels (1-8)
        testFramework.assert(textOps.length >= 16, 'Should have at least 16 text labels');
        
        // Check for file labels
        const fileLabels = textOps.filter(op => 'abcdefgh'.includes(op.text));
        testFramework.assertEqual(fileLabels.length, 8, 'Should have 8 file labels');
        
        // Check for rank labels
        const rankLabels = textOps.filter(op => '12345678'.includes(op.text));
        testFramework.assertEqual(rankLabels.length, 8, 'Should have 8 rank labels');
    });

    // Test 5: getSquareFromCoordinates
    testFramework.test('getSquareFromCoordinates works correctly', () => {
        // Test valid coordinates
        const a1 = renderer.getSquareFromCoordinates(40, 600);
        testFramework.assertNotNull(a1, 'Should return square for valid coordinates');
        testFramework.assertEqual(a1.rank, 0, 'a1 should have rank 0');
        testFramework.assertEqual(a1.file, 0, 'a1 should have file 0');
        
        const h8 = renderer.getSquareFromCoordinates(600, 40);
        testFramework.assertNotNull(h8, 'Should return square for valid coordinates');
        testFramework.assertEqual(h8.rank, 7, 'h8 should have rank 7');
        testFramework.assertEqual(h8.file, 7, 'h8 should have file 7');
        
        // Test invalid coordinates
        const invalid = renderer.getSquareFromCoordinates(-10, -10);
        testFramework.assertEqual(invalid, null, 'Should return null for invalid coordinates');
    });

    // Test 6: getSquareCenter
    testFramework.test('getSquareCenter returns correct coordinates', () => {
        const a1Square = new Square(0, 0);
        const a1Center = renderer.getSquareCenter(a1Square);
        
        testFramework.assertEqual(a1Center.x, 40, 'a1 center x should be 40');
        testFramework.assertEqual(a1Center.y, 600, 'a1 center y should be 600');
        
        const h8Square = new Square(7, 7);
        const h8Center = renderer.getSquareCenter(h8Square);
        
        testFramework.assertEqual(h8Center.x, 600, 'h8 center x should be 600');
        testFramework.assertEqual(h8Center.y, 40, 'h8 center y should be 40');
    });

    // Test 7: Color constants
    testFramework.test('Color constants are properly defined', () => {
        testFramework.assertNotNull(renderer.lightSquareColor, 'Light square color should be defined');
        testFramework.assertNotNull(renderer.darkSquareColor, 'Dark square color should be defined');
        testFramework.assertNotNull(renderer.highlightColor, 'Highlight color should be defined');
        testFramework.assertNotNull(renderer.selectedColor, 'Selected color should be defined');
        testFramework.assertNotNull(renderer.checkColor, 'Check color should be defined');
        
        testFramework.assert(renderer.lightSquareColor.startsWith('#'), 'Light square color should be hex');
        testFramework.assert(renderer.darkSquareColor.startsWith('#'), 'Dark square color should be hex');
    });

    await testFramework.runTests();
    
    return testFramework.failed === 0;
}

// Run tests if this file is executed directly
if (require.main === module) {
    runTests().then(success => {
        process.exit(success ? 0 : 1);
    });
}

module.exports = { runTests };