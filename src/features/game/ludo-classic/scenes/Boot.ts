import Phaser from "phaser";
const logo = '/media/game/ludo-assets/images/splash/logo.png';
const lp_logo = '/media/lp_logo.webp';
class Boot extends Phaser.Scene {
    constructor() {
        super({ key: 'Boot' });
    }
    init(data: Phaser.Data.DataManager) {
        this.data = data
    }
    preload() {
        this.load.image('logo', logo);
        this.load.image('lp_logo', lp_logo);
        this.load.on(Phaser.Loader.Events.COMPLETE, () => this.scene.start("Preload", this.data));
    }
}

export default Boot;
