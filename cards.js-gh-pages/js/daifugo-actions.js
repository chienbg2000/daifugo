/**
 * 大富豪 (Daifugō) - Game Actions
 */

// ===================================
// CARD SELECTION
// ===================================
function setupCardSelection() {
	var humanPlayer = GameState.players[0];
	
	humanPlayer.hand.click(function(card) {
		if (GameState.isDealing) return;  // Prevent selection during deal
		if (GameState.gamePhase !== 'playing') return;
		if (GameState.currentPlayerIndex !== 0) return;
		
		toggleCardSelection(card);
	});
}

function toggleCardSelection(card) {
	var idx = -1;
	for (var i = 0; i < GameState.selectedCards.length; i++) {
		if (GameState.selectedCards[i] === card) {
			idx = i;
			break;
		}
	}
	
	if (idx >= 0) {
		GameState.selectedCards.splice(idx, 1);
		$(card.el).removeClass('selected');
	} else {
		GameState.selectedCards.push(card);
		$(card.el).addClass('selected');
	}
	
	updatePlayButton();
}

function clearSelection() {
	for (var i = 0; i < GameState.selectedCards.length; i++) {
		$(GameState.selectedCards[i].el).removeClass('selected');
	}
	GameState.selectedCards = [];
	updatePlayButton();
}

// ===================================
// DEAL CARDS
// ===================================
function dealCards() {
	// Set dealing flag to disable buttons
	GameState.isDealing = true;
	disableGameButtons();
	
	showMessage('Dealing...');
	
	var cardsPerPlayer = Math.floor(cards.all.length / 4); // 13 lá mỗi người
	
	// Sort all cards in deck by Daifugō rank BEFORE dealing
	var sortedDeck = [];
	for (var i = 0; i < GameState.deck.length; i++) {
		sortedDeck.push(GameState.deck[i]);
	}
	sortedDeck.sort(function(a, b) {
		return getDaifugoRank(a) - getDaifugoRank(b);
	});
	
	// Clear deck and add sorted cards
	GameState.deck.length = 0;
	for (var i = 0; i < sortedDeck.length; i++) {
		GameState.deck.push(sortedDeck[i]);
	}
	
	var hands = [];
	var playerHands = [];
	for (var i = 0; i < GameState.players.length; i++) {
		hands.push(GameState.players[i].hand);
		playerHands.push(GameState.players[i]);
	}
	
	// Custom deal function that calculates exact positions
	customDealSorted(cardsPerPlayer, hands, playerHands, 30, function() {
		// Deal finished - enable buttons
		GameState.isDealing = false;
		
		// Auto-sort human player's hand
		var humanPlayer = GameState.players[0];
		sortHand(humanPlayer);
		
		// Setup selection
		setupCardSelection();
		
		// Find starting player
		findStartingPlayer();
		
		// Start game
		GameState.gamePhase = 'playing';
		startTurn();
		
		showMessage('Game Start!', 1500);
	});
}

// Custom deal function that calculates exact positions for sorted cards
function customDealSorted(count, hands, playerHands, speed, callback) {
	var me = GameState.deck;
	var i = 0;
	var totalCount = count * hands.length;
	
	// Pre-calculate all positions for each player's hand
	var handPositions = [];
	for (var p = 0; p < playerHands.length; p++) {
		var player = playerHands[p];
		var hand = hands[p];
		var positions = [];
		var rotation = ROTATIONS[player.positionKey];
		
		// Calculate positions based on hand type (horizontal or vertical)
		if (player.positionKey === 'left' || player.positionKey === 'right') {
			// Vertical stacking
			var height = cards.SIZE.height + (count - 1) * cards.SIZE.padding;
			var top = Math.round(hand.y - height / 2);
			var left = Math.round(hand.x - cards.SIZE.width / 2);
			for (var j = 0; j < count; j++) {
				positions.push({
					top: top + j * cards.SIZE.padding,
					left: left,
					rotation: rotation
				});
			}
		} else {
			// Horizontal stacking
			var width = cards.SIZE.width + (count - 1) * cards.SIZE.padding;
			var left = Math.round(hand.x - width / 2);
			var top = Math.round(hand.y - cards.SIZE.height / 2);
			for (var j = 0; j < count; j++) {
				positions.push({
					top: top,
					left: left + j * cards.SIZE.padding,
					rotation: rotation
				});
			}
		}
		handPositions.push(positions);
	}

	function dealOne() {
		if (me.length == 0 || i == totalCount) {
			if (callback) {
				callback();
			}
			return;
		}
		
		var handIndex = i % hands.length;
		var cardIndex = Math.floor(i / hands.length); // Which card in this hand (0-12)
		var hand = hands[handIndex];
		var player = playerHands[handIndex];
		var card = me.topCard();
		var pos = handPositions[handIndex][cardIndex];
		
		// Rotate card FIRST, before adding to hand
		card.rotate(pos.rotation);
		
		// Add card to hand
		hand.addCard(card);
		
		// Show card face for human player, hide for CPU
		if (player.isHuman) {
			card.showCard();
		} else {
			card.hideCard();
		}
		
		// Move card directly to calculated position with rotation maintained
		var props = {
			top: pos.top,
			left: pos.left
		};
		
		// Use step callback to maintain rotation during animation
		$(card.el).animate(props, {
			duration: speed,
			step: function(now, fx) {
				// Maintain rotation during every step of animation
				$(this).css({
					'-webkit-transform': 'rotate(' + pos.rotation + 'deg)',
					'-moz-transform': 'rotate(' + pos.rotation + 'deg)',
					'-ms-transform': 'rotate(' + pos.rotation + 'deg)',
					'transform': 'rotate(' + pos.rotation + 'deg)',
					'-o-transform': 'rotate(' + pos.rotation + 'deg)'
				});
			},
			complete: function() {
				// Ensure rotation is maintained after animation
				card.rotate(pos.rotation);
				dealOne();
			}
		});
		
		card.moveToFront();
		
		i++;
	}
	
	dealOne();
}

// ===================================
// HAND MANAGEMENT
// ===================================
function sortHand(player) {
	player.hand.sort(function(a, b) {
		return getDaifugoRank(a) - getDaifugoRank(b);
	});
	
	// Re-apply rotation after sort - force immediate update
	var rotation = ROTATIONS[player.positionKey];
	for (var i = 0; i < player.hand.length; i++) {
		var card = player.hand[i];
		card.rotate(rotation);
		// Force immediate CSS update
		$(card.el).css({
			'-webkit-transform': 'rotate(' + rotation + 'deg)',
			'-moz-transform': 'rotate(' + rotation + 'deg)',
			'-ms-transform': 'rotate(' + rotation + 'deg)',
			'transform': 'rotate(' + rotation + 'deg)',
			'-o-transform': 'rotate(' + rotation + 'deg)'
		});
	}
	
	player.hand.render({
		callback: function() {
			// Ensure rotation is maintained after render
			for (var i = 0; i < player.hand.length; i++) {
				player.hand[i].rotate(rotation);
			}
		}
	});
}

function rotatePlayerCards(player) {
	var rotation = ROTATIONS[player.positionKey];
	
	for (var i = 0; i < player.hand.length; i++) {
		player.hand[i].rotate(rotation);
	}
}

function rotateAllHands() {
	for (var i = 0; i < GameState.players.length; i++) {
		rotatePlayerCards(GameState.players[i]);
	}
}

// ===================================
// TURN MANAGEMENT
// ===================================
function findStartingPlayer() {
	// Find 3 of spades
	for (var i = 0; i < GameState.players.length; i++) {
		var hand = GameState.players[i].hand;
		for (var j = 0; j < hand.length; j++) {
			if (hand[j].suit === 's' && hand[j].rank === 3) {
				GameState.currentPlayerIndex = i;
				return;
			}
		}
	}
	GameState.currentPlayerIndex = 0;
}

function startTurn() {
	var player = GameState.players[GameState.currentPlayerIndex];
	
	// Skip finished players
	if (player.finished) {
		nextPlayer();
		return;
	}
	
	// Reset pass status
	if (GameState.passCount === 0) {
		for (var i = 0; i < GameState.players.length; i++) {
			GameState.players[i].passed = false;
		}
	}
	
	updateUI();
	
	// Enable buttons if not dealing
	if (!GameState.isDealing) {
		enableGameButtons();
	}
	
	if (player.isHuman) {
		$('#btn-pass').prop('disabled', false);
		$('#btn-sort').prop('disabled', false);
		updatePlayButton();
	} else {
		// Disable sort button when it's CPU's turn
		$('#btn-sort').prop('disabled', true);
		setTimeout(function() { aiTurn(player); }, 1000);
	}
}

function nextPlayer() {
	do {
		GameState.currentPlayerIndex = (GameState.currentPlayerIndex + 1) % GameState.players.length;
	} while (GameState.players[GameState.currentPlayerIndex].finished);
	
	startTurn();
}

// ===================================
// PLAY CARDS
// ===================================
function playCards(player, cardsToPlay) {
	if (!isValidPlay(cardsToPlay)) return false;
	
	var playType = getPlayType(cardsToPlay);
	
	// Check Revolution
	if (playType === 'quad') {
		GameState.isRevolution = !GameState.isRevolution;
		showMessage('革命! Revolution!', 2000);
		updateRevolutionStatus();
	}
	
	// Check 8-cut
	var hasEight = false;
	for (var i = 0; i < cardsToPlay.length; i++) {
		if (cardsToPlay[i].rank === 8) {
			hasEight = true;
			break;
		}
	}
	
	// Move cards to pile
	var pileX = TABLE_WIDTH / 2;
	var pileY = TABLE_HEIGHT / 2;
	
	for (var i = 0; i < cardsToPlay.length; i++) {
		var card = cardsToPlay[i];
		player.hand.removeCard(card);
		GameState.pile.addCard(card);
		card.showCard();
		card.rotate(0); // Reset rotation when playing to pile
		
		var offsetX = (i - (cardsToPlay.length - 1) / 2) * 25;
		card.moveTo(pileX + offsetX, pileY, 200);
		card.moveToFront();
	}
	
	// Update state
	GameState.lastPlayedCards = cardsToPlay;
	GameState.lastPlayedBy = player;
	GameState.playType = playType;
	GameState.passCount = 0;
	
	// Check suit lock
	checkSuitLock(cardsToPlay);
	
	// Apply rotation immediately before render
	var rotation = ROTATIONS[player.positionKey];
	for (var j = 0; j < player.hand.length; j++) {
		var card = player.hand[j];
		card.rotate(rotation);
		// Force immediate CSS update
		$(card.el).css({
			'-webkit-transform': 'rotate(' + rotation + 'deg)',
			'-moz-transform': 'rotate(' + rotation + 'deg)',
			'-ms-transform': 'rotate(' + rotation + 'deg)',
			'transform': 'rotate(' + rotation + 'deg)',
			'-o-transform': 'rotate(' + rotation + 'deg)'
		});
	}
	
	// Render hand and ensure rotation is maintained
	player.hand.render({
		callback: function() {
			// Re-apply rotation after render animation
			rotatePlayerCards(player);
		}
	});
	updateCardCounts();
	
	// Check finished
	if (player.hand.length === 0) {
		playerFinished(player);
	}
	
	// Clear selection
	if (player.isHuman) {
		clearSelection();
	}
	
	// 8-cut
	if (hasEight) {
		showMessage('8切り! 8-Cut!', 1500);
		setTimeout(function() { clearRound(player); }, 1500);
		return true;
	}
	
	setTimeout(nextPlayer, 500);
	return true;
}

// ===================================
// PASS
// ===================================
function passPlay(player) {
	player.passed = true;
	GameState.passCount++;
	
	showMessage(player.name + ' Pass', 800);
	
	// Count active players
	var activePlayers = [];
	for (var i = 0; i < GameState.players.length; i++) {
		if (!GameState.players[i].finished && !GameState.players[i].passed) {
			activePlayers.push(GameState.players[i]);
		}
	}
	
	if (activePlayers.length <= 1 || GameState.passCount >= 3) {
		setTimeout(function() {
			if (GameState.lastPlayedBy && !GameState.lastPlayedBy.finished) {
				clearRound(GameState.lastPlayedBy);
			} else {
				clearRound(activePlayers[0] || player);
			}
		}, 800);
	} else {
		setTimeout(nextPlayer, 800);
	}
}

// ===================================
// ROUND MANAGEMENT
// ===================================
function clearRound(nextToPlay) {
	// Clear pile - fade out cards gently instead of moving them off screen
	var cardsToRemove = [];
	while (GameState.pile.length > 0) {
		cardsToRemove.push(GameState.pile.topCard());
		GameState.pile.removeCard(GameState.pile.topCard());
	}
	
	// Fade out all cards smoothly
	for (var i = 0; i < cardsToRemove.length; i++) {
		$(cardsToRemove[i].el).fadeOut(300, function() {
			// Cards are now hidden
		});
	}
	
	// Reset state
	GameState.lastPlayedCards = [];
	GameState.lastPlayedBy = null;
	GameState.playType = null;
	GameState.passCount = 0;
	GameState.lockedSuit = null;
	
	for (var i = 0; i < GameState.players.length; i++) {
		GameState.players[i].passed = false;
	}
	
	updateLockStatus();
	
	// Set next player
	var idx = -1;
	for (var i = 0; i < GameState.players.length; i++) {
		if (GameState.players[i] === nextToPlay) {
			idx = i;
			break;
		}
	}
	if (idx >= 0) {
		GameState.currentPlayerIndex = idx;
	}
	
	showMessage('Pile cleared', 1000);
	setTimeout(startTurn, 1000);
}

function checkSuitLock(playedCards) {
	if (playedCards.length < 2) {
		GameState.lockedSuit = null;
		updateLockStatus();
		return;
	}
	
	// Get suits of played cards
	var suit = null;
	var allSame = true;
	for (var i = 0; i < playedCards.length; i++) {
		if (playedCards[i].suit !== 'bj' && playedCards[i].suit !== 'rj') {
			if (suit === null) {
				suit = playedCards[i].suit;
			} else if (playedCards[i].suit !== suit) {
				allSame = false;
				break;
			}
		}
	}
	
	if (allSame && suit && GameState.lastPlayedCards.length >= 2) {
		var lastSuit = null;
		var lastAllSame = true;
		for (var i = 0; i < GameState.lastPlayedCards.length; i++) {
			var c = GameState.lastPlayedCards[i];
			if (c.suit !== 'bj' && c.suit !== 'rj') {
				if (lastSuit === null) {
					lastSuit = c.suit;
				} else if (c.suit !== lastSuit) {
					lastAllSame = false;
					break;
				}
			}
		}
		
		if (lastAllSame && lastSuit === suit) {
			GameState.lockedSuit = suit;
		}
	}
	
	updateLockStatus();
}

// ===================================
// WIN/RANKING
// ===================================
function playerFinished(player) {
	player.finished = true;
	var ranking = GameState.rankings.length + 1;
	player.rank = getRankTitle(ranking);
	GameState.rankings.push(player);
	
	showMessage(player.name + ' Finished! ' + RANK_NAMES[player.rank], 2000);
	
	$('#label-player' + player.id).addClass('finished');
	updateRankingList();
	
	// Check game over
	var remaining = [];
	for (var i = 0; i < GameState.players.length; i++) {
		if (!GameState.players[i].finished) {
			remaining.push(GameState.players[i]);
		}
	}
	
	if (remaining.length <= 1) {
		if (remaining.length === 1) {
			remaining[0].finished = true;
			remaining[0].rank = 'daihinmin';
			GameState.rankings.push(remaining[0]);
		}
		setTimeout(endGame, 2000);
	}
}

function getRankTitle(position) {
	switch(position) {
		case 1: return 'daifugo';
		case 2: return 'fugo';
		case 3: return 'hinmin';
		case 4: return 'daihinmin';
		default: return 'heimin';
	}
}

function endGame() {
	GameState.gamePhase = 'finished';
	$('#btn-play').prop('disabled', true);
	$('#btn-pass').prop('disabled', true);
	$('#btn-sort').prop('disabled', true);
	showResults();
}

