import Phaser from "phaser";
const logo = '/media/game/snl/assets/images/splash/logo.png';
class Boot extends Phaser.Scene {
    constructor() {
        super({ key: 'Boot' });
    }
    init(data: Phaser.Data.DataManager) {
        this.data = data
    }
    preload() {
        this.load.image('logo', logo);
        this.load.on(Phaser.Loader.Events.COMPLETE, () => this.scene.start("Preload", this.data));
    }
}

export default Boot;