import type { GameConnection } from '@/lib/models';
import Phaser from 'phaser';
const logo = '/media/game/snl/assets/images/splash/logo.png';
class Boot extends Phaser.Scene {
  private connection!: GameConnection;
  constructor() {
    super({ key: 'Boot' });
  }
  init(data: GameConnection) {
    this.connection = data;
  }
  preload() {
    this.load.image('logo', logo);
    this.load.on(Phaser.Loader.Events.COMPLETE, () =>
      this.scene.start('Preload', this.connection),
    );
  }
}

export default Boot;
