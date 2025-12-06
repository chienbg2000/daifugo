/**
 * 大富豪 (Daifugō) - Constants and Game State
 */

// ===================================
// GAME CONSTANTS
// ===================================
var TABLE_WIDTH, TABLE_HEIGHT;
var POSITIONS;

var ROTATIONS = {
	bottom: 0,    // Người chơi dưới - không xoay
	right: -90,   // Người chơi phải - xoay dọc (ngược chiều kim đồng hồ)
	top: 180,     // Người chơi trên - xoay 180 độ
	left: 90      // Người chơi trái - xoay dọc (cùng chiều kim đồng hồ)
};

var RANK_NAMES = {
	'daifugo': '大富豪',
	'fugo': '富豪',
	'heimin': '平民',
	'hinmin': '貧民',
	'daihinmin': '大貧民'
};

// ===================================
// GAME STATE
// ===================================
var GameState = {
	players: [],
	currentPlayerIndex: 0,
	pile: null,
	deck: null,
	lastPlayedCards: [],
	lastPlayedBy: null,
	passCount: 0,
	isRevolution: false,
	lockedSuit: null,
	gamePhase: 'waiting',
	rankings: [],
	playType: null,
	selectedCards: [],
	isDealing: false  // Flag to prevent playing during deal
};

