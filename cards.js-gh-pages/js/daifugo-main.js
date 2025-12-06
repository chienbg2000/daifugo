/**
 * 大富豪 (Daifugō) - Main Entry Point
 */

// ===================================
// INITIALIZATION
// ===================================
function initGame() {
	// Get table dimensions
	var table = document.getElementById('card-table');
	TABLE_WIDTH = table.offsetWidth || 800;
	TABLE_HEIGHT = table.offsetHeight || 500;
	
	// Set positions based on table size
	POSITIONS = {
		bottom: { x: TABLE_WIDTH / 2, y: TABLE_HEIGHT - 60 },
		right:  { x: TABLE_WIDTH - 80, y: TABLE_HEIGHT / 2 },
		top:    { x: TABLE_WIDTH / 2, y: 60 },
		left:   { x: 80, y: TABLE_HEIGHT / 2 }
	};

	// Initialize cards.js
	cards.init({
		table: '#card-table',
		type: STANDARD,
		blackJoker: true,
		redJoker: true,
		acesHigh: false,
		animationSpeed: 300,
		cardback: 'red'
	});

	// Create deck
	GameState.deck = new cards.Deck({ faceUp: false });
	GameState.deck.addCards(cards.all);
	GameState.deck.x = TABLE_WIDTH / 2;
	GameState.deck.y = TABLE_HEIGHT / 2;

	// Create players
	GameState.players = [
		new Player(0, 'あなた', true, 'bottom'),
		new Player(1, 'CPU 1', false, 'right'),
		new Player(2, 'CPU 2', false, 'top'),
		new Player(3, 'CPU 3', false, 'left')
	];

	// Create hands
	for (var i = 0; i < GameState.players.length; i++) {
		GameState.players[i].createHand();
	}

	// Create pile
	GameState.pile = new cards.Pile({
		faceUp: true,
		x: TABLE_WIDTH / 2,
		y: TABLE_HEIGHT / 2
	});

	// Render deck
	GameState.deck.render({ immediate: true });

	// Setup events
	setupEventHandlers();
	updateUI();
}

// ===================================
// EVENT HANDLERS
// ===================================
function setupEventHandlers() {
	$('#btn-new-game').click(function() {
		if (GameState.isDealing) return;  // Prevent new game during deal
		resetGame();
		dealCards();
	});
	
	$('#btn-play').click(function() {
		if (GameState.isDealing) return;  // Prevent play during deal
		if (GameState.selectedCards.length > 0) {
			var player = GameState.players[0];
			var selected = GameState.selectedCards.slice();
			playCards(player, selected);
		}
	});
	
	$('#btn-pass').click(function() {
		if (GameState.isDealing) return;  // Prevent pass during deal
		var player = GameState.players[0];
		clearSelection();
		$('#btn-pass').prop('disabled', true);
		passPlay(player);
	});
	
	$('#btn-sort').click(function() {
		if (GameState.isDealing) return;  // Prevent sort during deal
		if (GameState.gamePhase !== 'playing') return;
		var humanPlayer = GameState.players[0];
		sortHand(humanPlayer);
		clearSelection();  // Clear selection after sort
		updatePlayButton();
	});
	
	$('#btn-play-again').click(function() {
		if (GameState.isDealing) return;  // Prevent play again during deal
		$('#results-modal').removeClass('show');
		resetGame();
		dealCards();
	});
}

// ===================================
// RESET GAME
// ===================================
function resetGame() {
	GameState.currentPlayerIndex = 0;
	GameState.lastPlayedCards = [];
	GameState.lastPlayedBy = null;
	GameState.passCount = 0;
	GameState.isRevolution = false;
	GameState.lockedSuit = null;
	GameState.gamePhase = 'waiting';
	GameState.rankings = [];
	GameState.playType = null;
	GameState.selectedCards = [];
	GameState.isDealing = false;  // Reset dealing flag
	
	// Collect all cards from all containers first
	var allCardsToCollect = [];
	
	// Collect from pile
	if (GameState.pile) {
		while (GameState.pile.length > 0) {
			allCardsToCollect.push(GameState.pile.topCard());
			GameState.pile.removeCard(GameState.pile.topCard());
		}
	}
	
	// Collect from player hands
	for (var i = 0; i < GameState.players.length; i++) {
		var player = GameState.players[i];
		if (player.hand) {
			while (player.hand.length > 0) {
				allCardsToCollect.push(player.hand.topCard());
				player.hand.removeCard(player.hand.topCard());
			}
		}
		player.passed = false;
		player.finished = false;
		player.rank = null;
		$('#label-player' + player.id).removeClass('finished current-player');
	}
	
	// Collect from deck
	if (GameState.deck) {
		while (GameState.deck.length > 0) {
			allCardsToCollect.push(GameState.deck.topCard());
			GameState.deck.removeCard(GameState.deck.topCard());
		}
	}
	
	// Reset card states
	for (var i = 0; i < cards.all.length; i++) {
		var card = cards.all[i];
		card.hideCard();
		card.rotate(0);
		$(card.el).removeClass('selected');
		// Show card if it was hidden (from fadeOut)
		$(card.el).show();
	}
	
	// Add all cards back to deck (addCards will handle positioning)
	GameState.deck.addCards(cards.all);
	cards.shuffle(cards.all);
	
	// Render deck at center
	GameState.deck.x = TABLE_WIDTH / 2;
	GameState.deck.y = TABLE_HEIGHT / 2;
	GameState.deck.render({ immediate: true });
	
	// Enable buttons after reset
	enableGameButtons();
	
	updateUI();
	updateRankingList();
}

// ===================================
// START
// ===================================
$(document).ready(function() {
	initGame();
});

