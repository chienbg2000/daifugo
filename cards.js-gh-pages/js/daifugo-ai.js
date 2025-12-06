/**
 * 大富豪 (Daifugō) - AI Logic
 */

// ===================================
// AI LOGIC
// ===================================
function aiTurn(player) {
	if (player.finished) {
		nextPlayer();
		return;
	}
	
	var cardsToPlay = aiSelectCards(player);
	
	if (cardsToPlay && cardsToPlay.length > 0) {
		playCards(player, cardsToPlay);
	} else {
		passPlay(player);
	}
}

function aiSelectCards(player) {
	var hand = player.hand;
	if (hand.length === 0) return null;
	
	// Group by rank
	var groups = {};
	for (var i = 0; i < hand.length; i++) {
		var rank = hand[i].rank;
		if (!groups[rank]) groups[rank] = [];
		groups[rank].push(hand[i]);
	}
	
	// First play
	if (GameState.lastPlayedCards.length === 0) {
		// Play pairs if available
		for (var rank in groups) {
			if (groups[rank].length >= 2) {
				return groups[rank].slice(0, 2);
			}
		}
		
		// Play single lowest
		var sorted = [];
		for (var i = 0; i < hand.length; i++) {
			sorted.push(hand[i]);
		}
		sorted.sort(function(a, b) {
			return getDaifugoRank(a) - getDaifugoRank(b);
		});
		return [sorted[0]];
	}
	
	// Beat last play
	var requiredCount = GameState.lastPlayedCards.length;
	var requiredType = GameState.playType;
	var lastRank = getDaifugoRank(GameState.lastPlayedCards[0]);
	
	var validPlays = [];
	
	if (requiredType === 'single') {
		for (var i = 0; i < hand.length; i++) {
			if (getDaifugoRank(hand[i]) > lastRank) {
				if (checkSuitLockForAI([hand[i]])) {
					validPlays.push([hand[i]]);
				}
			}
		}
	} else {
		for (var rank in groups) {
			if (groups[rank].length >= requiredCount) {
				var potential = groups[rank].slice(0, requiredCount);
				if (getDaifugoRank(potential[0]) > lastRank) {
					if (checkSuitLockForAI(potential)) {
						validPlays.push(potential);
					}
				}
			}
		}
	}
	
	if (validPlays.length === 0) return null;
	
	// Sort and pick lowest
	validPlays.sort(function(a, b) {
		return getDaifugoRank(a[0]) - getDaifugoRank(b[0]);
	});
	
	// Random higher play 20% chance
	if (Math.random() < 0.2 && validPlays.length > 1) {
		return validPlays[Math.floor(Math.random() * validPlays.length)];
	}
	
	return validPlays[0];
}

function checkSuitLockForAI(cardsArray) {
	if (!GameState.lockedSuit) return true;
	for (var i = 0; i < cardsArray.length; i++) {
		if (cardsArray[i].suit !== 'bj' && cardsArray[i].suit !== 'rj') {
			if (cardsArray[i].suit !== GameState.lockedSuit) {
				return false;
			}
		}
	}
	return true;
}

