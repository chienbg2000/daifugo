/**
 * 大富豪 (Daifugō) - UI Updates
 */

// ===================================
// UI UPDATES
// ===================================
function updateUI() {
	updateCurrentTurn();
	updateCardCounts();
	updateRevolutionStatus();
	updateLockStatus();
	highlightCurrentPlayer();
}

function updateCurrentTurn() {
	var player = GameState.players[GameState.currentPlayerIndex];
	var text = GameState.gamePhase === 'playing' 
		? player.name + "'s turn" 
		: 'Waiting...';
	$('#current-turn').text(text);
}

function updateCardCounts() {
	for (var i = 0; i < GameState.players.length; i++) {
		$('#count-player' + GameState.players[i].id).text('🃏 ' + GameState.players[i].getCardCount());
	}
}

function updateRevolutionStatus() {
	var status = $('#revolution-status');
	if (GameState.isRevolution) {
		status.addClass('active').text('革命: ON');
	} else {
		status.removeClass('active').text('革命: OFF');
	}
}

function updateLockStatus() {
	var status = $('#lock-status');
	if (GameState.lockedSuit) {
		var suitNames = { 'h': '♥', 's': '♠', 'd': '♦', 'c': '♣' };
		status.addClass('active').text('縛り: ' + suitNames[GameState.lockedSuit]);
	} else {
		status.removeClass('active').text('縛り: なし');
	}
}

function highlightCurrentPlayer() {
	$('.player-label').removeClass('current-player');
	if (GameState.gamePhase === 'playing') {
		var player = GameState.players[GameState.currentPlayerIndex];
		$('#label-player' + player.id).addClass('current-player');
	}
}

function updateRankingList() {
	var list = $('#ranking-list');
	list.empty();
	
	if (GameState.rankings.length === 0) {
		list.append('<li class="rank-empty">Waiting for game...</li>');
		return;
	}
	
	var emojis = ['👑', '🥈', '🥉', '💀'];
	for (var i = 0; i < GameState.rankings.length; i++) {
		var player = GameState.rankings[i];
		list.append(
			'<li class="rank-item">' +
			'<span><span class="rank-badge rank-' + (i+1) + '">' + (i+1) + '</span>' + player.name + '</span>' +
			'<span>' + RANK_NAMES[player.rank] + ' ' + emojis[i] + '</span>' +
			'</li>'
		);
	}
}

function showResults() {
	var list = $('#results-list');
	list.empty();
	
	var emojis = ['👑', '🥈', '🥉', '💀'];
	for (var i = 0; i < GameState.rankings.length; i++) {
		var player = GameState.rankings[i];
		list.append(
			'<div class="result-item">' +
			'<span class="result-rank">' + emojis[i] + '</span>' +
			'<span class="result-name">' + player.name + '</span>' +
			'<span class="result-title">' + RANK_NAMES[player.rank] + '</span>' +
			'</div>'
		);
	}
	
	$('#results-modal').addClass('show');
}

function showMessage(text, duration) {
	duration = duration || 1500;
	var msg = $('#game-message');
	msg.text(text).addClass('show');
	setTimeout(function() { msg.removeClass('show'); }, duration);
}

function updatePlayButton() {
	var isValid = isValidPlay(GameState.selectedCards);
	// Disable if dealing or not valid
	$('#btn-play').prop('disabled', GameState.isDealing || !isValid);
}

function disableGameButtons() {
	$('#btn-play').prop('disabled', true);
	$('#btn-pass').prop('disabled', true);
	$('#btn-sort').prop('disabled', true);
	$('#btn-new-game').prop('disabled', true);
}

function enableGameButtons() {
	$('#btn-new-game').prop('disabled', false);
	// Enable sort button if game is playing
	if (GameState.gamePhase === 'playing') {
		$('#btn-sort').prop('disabled', false);
	}
	// Play and Pass buttons will be enabled by game logic
}

