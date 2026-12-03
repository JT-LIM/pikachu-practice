const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
let source = fs.readFileSync('src/resources/js/pikavolley.js','utf8').replace(/^import .*;$/gm,'').replace('export class PikachuVolleyball','class PikachuVolleyball');
const Controller = vm.runInNewContext(source+'\nPikachuVolleyball;', {GROUND_HALF_WIDTH:216});
function match(scores, x) {
 const game = Object.create(Controller.prototype);
 Object.assign(game, {scores, winningScore:15, _isPracticeMode:false, gameEnded:false, roundEnded:false, frameCounter:0, slowMotionFramesLeft:0, SLOW_MOTION_FRAMES_NUM:6,
 keyboardArray:[{powerHit:0},{powerHit:0}], physics:{player1:{isComputer:false},player2:{isComputer:true},ball:{punchEffectX:x},runEngineForNextFrame:()=>true},
 view:{game:{drawPlayersAndBall(){},drawCloudsAndWave(){},drawScoresToScoreBoards(){}},fadeInOut:{changeBlackAlphaBy(){}}},playSoundEffect(){}});
 return game;
}
let game=match([0,0],300);game.round();assert.deepEqual(game.scores,[1,0]);assert.equal(game.roundEnded,true);assert.equal(game.gameEnded,false);game.round();assert.deepEqual(game.scores,[1,0]);
game=match([0,0],100);game.round();assert.deepEqual(game.scores,[0,1]);
game=match([14,8],300);game.round();assert.equal(game.gameEnded,true);assert.equal(game.physics.player1.isWinner,true);
game=match([8,14],100);game.round();assert.equal(game.gameEnded,true);assert.equal(game.physics.player2.isWinner,true);
const main=fs.readFileSync('src/resources/js/main.js','utf8');assert.match(main,/game\.gameEnded = false;\s+game\.state = game\.startOfNewGame/);
console.log('PASS: scoring on both sides, no duplicate point, 15-point wins, restart reset');
