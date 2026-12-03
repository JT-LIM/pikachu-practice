/**

 * This is the main script which executes the game.

 * General explanations for the all source code files of the game are following.

 *

 ********************************************************************************************************************

 * This web version of the Pikachu Volleyball is made by

 * reverse engineering the core part of the original Pikachu Volleyball game

 * which is developed by "1997 (C) SACHI SOFT / SAWAYAKAN Programmers" & "1997 (C) Satoshi Takenouchi".

 *

 * "physics.js", "cloud_and_wave.js", and some codes in "view.js" are the results of this reverse engineering.

 * Refer to the comments in each file for the machine code addresses of the original functions.

 ********************************************************************************************************************

 *

 * This web version game is mainly composed of three parts which follows MVC pattern.

 *  1) "physics.js" (Model): The physics engine which takes charge of the dynamics of the ball and the players (Pikachus).

 *                           It is gained by reverse engineering the machine code of the original game.

 *  2) "view.js" (View): The rendering part of the game which depends on pixi.js (https://www.pixijs.com/, https://github.com/pixijs/pixi.js) library.

 *                       Some codes in this part is gained by reverse engineering the original machine code.

 *  3) "pikavolley.js" (Controller): Make the game work by controlling the Model and the View according to the user input.

 *

 * And explanations for other source files are below.

 *  - "cloud_and_wave.js": This is also a Model part which takes charge of the clouds and wave motion in the game. Of course, it is also rendered by "view.js".

 *                         It is also gained by reverse engineering the original machine code.

 *  - "keyboard.js": Support the Controller("pikavolley.js") to get a user input via keyboard.

 *  - "audio.js": The game audio or sounds. It depends on pixi-sound (https://github.com/pixijs/pixi-sound) library.

 *  - "rand.js": For the random function used in the Models ("physics.js", "cloud_and_wave.js").

 *  - "assets_path.js": For the assets (image files, sound files) locations.

 *  - "ui.js": For the user interface (menu bar, buttons etc.) of the html page.

 */

'use strict';

import { settings } from '@pixi/settings';

import { SCALE_MODES } from '@pixi/constants';

import { Renderer, BatchRenderer, autoDetectRenderer } from '@pixi/core';

import { Prepare } from '@pixi/prepare';

import { Container } from '@pixi/display';

import { Loader } from '@pixi/loaders';

import { SpritesheetLoader } from '@pixi/spritesheet';

import { Ticker } from '@pixi/ticker';

import { CanvasRenderer } from '@pixi/canvas-renderer';

import { CanvasSpriteRenderer } from '@pixi/canvas-sprite';

import { CanvasPrepare } from '@pixi/canvas-prepare';

import '@pixi/canvas-display';

import { PikachuVolleyball } from './pikavolley.js';

import { ASSETS_PATH } from './assets_path.js';

import '../../ko/ko.js';
import { PikaKeyboard } from './keyboard.js';



// Reference for how to use Renderer.registerPlugin:

// https://github.com/pixijs/pixijs/blob/af3c0c6bb15aeb1049178c972e4a14bb4cabfce4/bundles/pixi.js/src/index.ts#L27-L34

Renderer.registerPlugin('prepare', Prepare);

Renderer.registerPlugin('batch', BatchRenderer);

// Reference for how to use CanvasRenderer.registerPlugin:

// https://github.com/pixijs/pixijs/blob/af3c0c6bb15aeb1049178c972e4a14bb4cabfce4/bundles/pixi.js-legacy/src/index.ts#L13-L19

CanvasRenderer.registerPlugin('prepare', CanvasPrepare);

CanvasRenderer.registerPlugin('sprite', CanvasSpriteRenderer);

Loader.registerPlugin(SpritesheetLoader);



// Set settings.RESOLUTION to 2 instead of 1 to make the game screen do not look

// much blurry in case of the image rendering mode of 'image-rendering: auto',

// which is like bilinear interpolation, which is used in "soft" game graphic option.

settings.RESOLUTION = 2;

settings.SCALE_MODE = SCALE_MODES.NEAREST;

settings.ROUND_PIXELS = true;



const renderer = autoDetectRenderer({

  width: 432,

  height: 304,

  antialias: false,

  backgroundColor: 0x000000,

  backgroundAlpha: 1,

  // Decided to use only Canvas for compatibility reason. One player had reported that

  // on their browser, where pixi chooses to use WebGL renderer, the graphics are not fine.

  // And the issue had been fixed by using Canvas renderer. And also for the sake of testing,

  // it is more comfortable just to stick with Canvas renderer so that it is unnecessary to switch

  // between WebGL renderer and Canvas renderer.

  forceCanvas: true,

});



const stage = new Container();

const ticker = new Ticker();

const loader = new Loader();



renderer.view.setAttribute('id', 'game-canvas');

renderer.view.tabIndex = 0;

renderer.view.setAttribute('aria-label', '피카츄 배구 연습 코트');

document.getElementById('game-canvas-container').appendChild(renderer.view);

renderer.render(stage); // To make the initial canvas painting stable in the Firefox browser.



loader.add(ASSETS_PATH.SPRITE_SHEET);

for (const prop in ASSETS_PATH.SOUNDS) {

  loader.add(ASSETS_PATH.SOUNDS[prop]);

}



const startButton = document.getElementById('start');

const status = document.getElementById('status');

loader.onError.add(() => { status.textContent = '불러오지 못했습니다. 페이지를 새로고침해 주세요.'; });

loader.onProgress.add(() => { status.textContent = `리소스 불러오는 중 ${Math.round(loader.progress)}%`; });

loader.load(() => {

  const game = new PikachuVolleyball(stage, loader.resources);

  game.keyboardArray.forEach(keyboard => keyboard.unsubscribe());

  game.keyboardArray[0] = new PikaKeyboard('ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ');

  game.physics.player1.isComputer = false;

  game.physics.player2.isComputer = true;

  game.isPracticeMode = false;
  game.winningScore = 15;

  game.audio.muteAll();

  let started = false;

  let muted = true;

  const pauseButton = document.getElementById('pause');

  const clearKeys = () => {

    for (const keyboard of game.keyboardArray) {

      for (const key of ['leftKey','rightKey','upKey','downKey','powerHitKey','downRightKey']) {

        keyboard[key].isDown = false; keyboard[key].isUp = true;

      }

      keyboard.powerHitKeyIsDownPrevious = false;

    }

  };

  const pause = (value) => {

    game.paused = value; clearKeys();

    pauseButton.textContent = value ? '계속하기' : '일시정지';

    pauseButton.setAttribute('aria-pressed', String(value));

    status.textContent = value ? '잠시 쉬는 중' : '나 · 왼쪽 코트 / 컴퓨터 · 오른쪽 코트';

  };

  const reset = () => {

    clearKeys(); game.audio.sounds.bgm.stop(); game.restart();

    game.gameEnded = false;
    game.state = game.startOfNewGame;
    document.getElementById('match-message').hidden = true;
    game.view.game.messages.gameEnd.visible = false;

    game.view.intro.visible = false;

    game.view.fadeInOut.visible = true;

    game.view.game.drawReadyMessage(false);

    pauseButton.disabled = false;
    pause(false);

  };

  ticker.maxFPS = 25;

  ticker.add(() => {
    if (game.gameEnded) return;
    game.gameLoop();
    const messages = game.view.game.messages;
    const label = document.getElementById('match-message');
    const ready = messages.ready.visible;
    messages.gameStart.visible = false;
    messages.ready.visible = false;
    messages.gameEnd.visible = false;
    document.getElementById('my-score').textContent = game.scores[0];
    document.getElementById('cpu-score').textContent = game.scores[1];
    label.hidden = false;
    if (game.gameEnded) {
      label.textContent = game.scores[0] >= game.winningScore ? '승리! 잘했어요' : '컴퓨터 승리 · 다시 도전해요';
      status.textContent = '경기 종료 · 다시 시작을 누르면 새 경기가 시작됩니다';
      pauseButton.disabled = true;
      game.audio.sounds.bgm.stop();
      clearKeys();
    } else if (game.state === game.startOfNewGame) label.textContent = '경기 시작!';
    else if (game.state === game.beforeStartOfNextRound) label.textContent = '준비!';
    else label.hidden = true;
    renderer.render(stage);
    messages.ready.visible = ready;
  });

  startButton.disabled = false;

  startButton.textContent = '연습 시작';

  status.textContent = '준비 완료 · 혼자서 가볍게 한 판';

  startButton.onclick = () => {

    started = true; reset(); ticker.start();

    document.getElementById('welcome').hidden = true;

    document.querySelectorAll('[data-game-control]').forEach(el => el.disabled = false);

    renderer.view.focus();

  };

  pauseButton.onclick = () => { pause(!game.paused); pauseButton.blur(); };

  document.getElementById('restart').onclick = () => { reset(); renderer.view.focus(); };

  document.getElementById('speed').onchange = (event) => {

    ticker.maxFPS = Number(event.target.value); renderer.view.focus();

  };

  document.getElementById('sound').onclick = (event) => {

    muted = !muted;

    muted ? game.audio.muteAll() : game.audio.unmuteAll();

    event.target.textContent = muted ? '소리 꺼짐' : '소리 켜짐';

    event.target.setAttribute('aria-pressed', String(!muted));

  };

  window.addEventListener('keydown', event => {

    if (started && !game.gameEnded && event.code === 'Escape' && !event.repeat) pause(!game.paused);

  });

  window.addEventListener('blur', () => { if (started && !game.gameEnded) pause(true); });

  document.addEventListener('visibilitychange', () => { if (started && !game.gameEnded && document.hidden) pause(true); });

  document.querySelectorAll('[data-key]').forEach(button => {

    const key = game.keyboardArray[0][button.dataset.key];

    button.onpointerdown = event => {

      event.preventDefault(); button.setPointerCapture(event.pointerId);

      if (started && !game.paused) { key.isDown = true; key.isUp = false; }

    };

    const release = () => { key.isDown = false; key.isUp = true; };

    button.onpointerup = release; button.onpointercancel = release; button.onlostpointercapture = release;

  });

});

