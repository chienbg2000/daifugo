/**
 * 大富豪 (Daifugō) - Card Ranking and Validation
 */

// ===================================
// CARD RANKING
// ===================================
function getDaifugoRank(card) {
	// Jokers highest
	if (card.suit === 'bj' || card.suit === 'rj') return 15;
	
	// Daifugō: 3 < 4 < ... < K < A < 2
	var rank;
	if (card.rank === 2) {
		rank = 14;  // 2 is second highest
	} else if (card.rank === 1) {
		rank = 13;  // Ace
	} else {
		rank = card.rank;
	}
	
	// Revolution reverses order
	if (GameState.isRevolution && rank < 15) {
		return 16 - rank;
	}
	
	return rank;
}

function compareCards(cards1, cards2) {
	if (!cards1.length || !cards2.length) return 0;
	return getDaifugoRank(cards1[0]) - getDaifugoRank(cards2[0]);
}

// ===================================
// PLAY VALIDATION
// ===================================
function getPlayType(cardsArray) {
	if (!cardsArray || cardsArray.length === 0) return null;
	
	var len = cardsArray.length;
	
	// Filter non-jokers
	var nonJokers = [];
	for (var i = 0; i < cardsArray.length; i++) {
		if (cardsArray[i].suit !== 'bj' && cardsArray[i].suit !== 'rj') {
			nonJokers.push(cardsArray[i]);
		}
	}
	
	if (len === 1) return 'single';
	
	// Check all same rank
	if (nonJokers.length > 0) {
		var firstRank = nonJokers[0].rank;
		var allSame = true;
		for (var i = 1; i < nonJokers.length; i++) {
			if (nonJokers[i].rank !== firstRank) {
				allSame = false;
				break;
			}
		}
		
		if (allSame) {
			if (len === 2) return 'pair';
			if (len === 3) return 'triple';
			if (len === 4) return 'quad';
		}
	}
	
	return null;
}

function isValidPlay(cardsArray) {
	if (!cardsArray || cardsArray.length === 0) return false;
	
	var playType = getPlayType(cardsArray);
	if (!playType) return false;
	
	// First play - anything valid
	if (GameState.lastPlayedCards.length === 0) {
		return true;
	}
	
	// Must match type and count
	if (playType !== GameState.playType) return false;
	if (cardsArray.length !== GameState.lastPlayedCards.length) return false;
	
	// Must be higher
	if (compareCards(cardsArray, GameState.lastPlayedCards) <= 0) return false;
	
	// Check suit lock
	if (GameState.lockedSuit) {
		for (var i = 0; i < cardsArray.length; i++) {
			if (cardsArray[i].suit !== 'bj' && cardsArray[i].suit !== 'rj') {
				if (cardsArray[i].suit !== GameState.lockedSuit) {
					return false;
				}
			}
		}
	}
	
	return true;
}

