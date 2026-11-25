import type Level from '../scenes/Level';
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
  declare win_pawn_sound:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;
  declare kill_sound:
    | Phaser.Sound.NoAudioSound
    | Phaser.Sound.HTML5AudioSound
    | Phaser.Sound.WebAudioSound;
  declare safe_house_sound:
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

    this.btn_sound = this.oScene.sound.add('btn_sound');
    this.beep_sound = this.oScene.sound.add('beep_sound');
    this.dice_sound = this.oScene.sound.add('dice_sound');
    this.pawn_sound = this.oScene.sound.add('pawn_sound');
    this.game_start_sound = this.oScene.sound.add('game_start_sound');
    this.win_pawn_sound = this.oScene.sound.add('end_sound');
    this.kill_sound = this.oScene.sound.add('home_sound');
    this.safe_house_sound = this.oScene.sound.add('safe_house_sound');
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
    loop = false,
  ) {
    this.resumeAudioContext();
    if (this.isSoundOn && key) {
      key.play();
      key.loop = loop;
    }
  }
  stopSound(key: { loop: boolean; stop: () => void }, loop = false) {
    key.loop = loop;
    key.stop();
  }
}
