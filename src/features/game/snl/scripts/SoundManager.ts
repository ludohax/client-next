import type Level from '../scenes/Level';
import assets from './assets';

export default class SoundManager {
  declare btn_sound:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;
  declare beep_sound:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;
  declare dice_sound:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;
  declare pawn_sound:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;
  declare game_start_sound:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;
  declare ladder_sound:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;
  declare snake_sound:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;

  declare oScene: Level;
  declare audioContext: AudioContext | null;
  declare isSoundOn: boolean;

  constructor(oScene: Level) {
    this.oScene = oScene;
    this.audioContext = null;
    this.initAudioContext();
    this.isSoundOn = true;

    this.btn_sound = this.oScene.sound.add(assets.btn_sound);
    this.beep_sound = this.oScene.sound.add(assets.beep_sound);
    this.dice_sound = this.oScene.sound.add(assets.dice_sound);
    this.pawn_sound = this.oScene.sound.add(assets.pawn_sound);
    this.game_start_sound = this.oScene.sound.add(assets.game_start_sound);
    this.ladder_sound = this.oScene.sound.add(assets.ladder_sound);
    this.snake_sound = this.oScene.sound.add(assets.snake_sound);
  }
  initAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext ||
        window.webkitAudioContext)();
      this.audioContext.suspend(); // Suspend the context initially
    }
  }
  resumeAudioContext() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }
  playSound(
    key:
      | Phaser.Sound.NoAudioSound
      | Phaser.Sound.HTML5AudioSound
      | Phaser.Sound.WebAudioSound,
    loop: boolean,
  ) {
    this.resumeAudioContext();
    if (this.isSoundOn && key) {
      key.play();
      key.loop = loop;
    }
  }
  stopSound(
    key:
      | Phaser.Sound.NoAudioSound
      | Phaser.Sound.HTML5AudioSound
      | Phaser.Sound.WebAudioSound,
    loop: boolean,
  ) {
    key.loop = loop;
    key.stop();
  }
}
