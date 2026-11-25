import type Level from '../scenes/Level';
import Phaser from 'phaser';
import assets from '../scripts/assets';
import config from '../scripts/config';

export default class InfoPopup extends Phaser.GameObjects.Container {
    declare bg: Phaser.GameObjects.Rectangle;

    declare scene: Level;
    constructor(scene: Level, x: number, y: number) {
        super(scene, x, y);
        scene.add.existing(this);
        this.scene = scene;
        this.setVisible(false);

        this.bg = scene.add.rectangle(0, 0, config.width, config.height, 0x000000, 0.5);
        this.bg.setInteractive().on('pointerdown', () => { }).on('pointerup', () => { });
        this.add(this.bg);

        const popup = scene.add.image(0, 0, assets.single_token_info).setScale(2);
        this.add(popup);

        const btn_close = scene.add.image(420, -370, assets.btn_close).setScale(2);
        btn_close.setInteractive().on('pointerdown', () => {
            this.close();
        });
        this.add(btn_close);
    }
    open() {
        this.setVisible(true);
        setTimeout(() => {
            this.close();
        }, 2000);
    }
    close() {
        this.setVisible(false);
    }
}