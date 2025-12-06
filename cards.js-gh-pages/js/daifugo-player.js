/**
 * 大富豪 (Daifugō) - Player and VerticalHand Classes
 */

// ===================================
// VERTICAL HAND (for left/right players)
// ===================================
function VerticalHand(options) {
	this.init(options);
}
VerticalHand.prototype = new cards.Container();
VerticalHand.prototype.extend({
	calcPosition: function(options) {
		options = options || {};
		// Stack cards vertically (from top to bottom)
		var height = cards.SIZE.height + (this.length - 1) * cards.SIZE.padding;
		var top = Math.round(this.y - height / 2);
		var left = Math.round(this.x - cards.SIZE.width / 2);
		for (var i = 0; i < this.length; i++) {
			this[i].targetTop = top + i * cards.SIZE.padding;
			this[i].targetLeft = left;
		}
	},
	toString: function() {
		return 'VerticalHand';
	}
});

// ===================================
// PLAYER CLASS
// ===================================
function Player(id, name, isHuman, positionKey) {
	this.id = id;
	this.name = name;
	this.isHuman = isHuman;
	this.positionKey = positionKey;
	this.hand = null;
	this.passed = false;
	this.finished = false;
	this.rank = null;
}

Player.prototype.createHand = function() {
	var pos = POSITIONS[this.positionKey];
	
	// Create custom hand for left/right players to stack vertically
	if (this.positionKey === 'left' || this.positionKey === 'right') {
		this.hand = new VerticalHand({
			faceUp: this.isHuman,
			x: pos.x,
			y: pos.y
		});
	} else {
		this.hand = new cards.Hand({
			faceUp: this.isHuman,
			x: pos.x,
			y: pos.y
		});
	}
};

Player.prototype.getCardCount = function() {
	return this.hand ? this.hand.length : 0;
};

