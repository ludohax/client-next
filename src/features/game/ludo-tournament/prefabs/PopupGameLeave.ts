import type Level from '../scenes/Level';
import Phaser from 'phaser';
import assets from '../scripts/assets';
import config from '../scripts/config';

export default class PopupGameLeave extends Phaser.GameObjects.Container {
    declare scene: Level;
    constructor(scene: Level, x: number, y: number) {
        super(scene, x, y);
        scene.add.existing(this);
        this.scene = scene;
        this.setScale(0);
        this.setVisible(false);

        const bg = scene.add.rectangle(0, 0, config.width, config.height, 0x000000, 0.7);
        bg.setInteractive().on('pointerdown', () => { });
        this.add(bg);

        const popup = scene.add.image(0, 0, assets.popup_bg);
        this.add(popup);

        const heading = scene.add.text(0, -150, 'Quit Game?', {
            fontSize: '66px', fontFamily: config.fontFamily1, color: '#f5bf00', align: 'center', fontStyle: 'bold'
        });
        heading.setOrigin(0.5, 0.5);
        this.add(heading);

        const message = scene.add.text(0, -40, 'Are you sure you want to exit the game?', {
            fontSize: '48px', fontFamily: config.fontFamily1, color: '#ffffff', align: 'center',
        });
        message.setOrigin(0.5, 0.5);
        this.add(message);

        const btn_yes = scene.add.image(-200, 120, assets.btn_yes);
        btn_yes.setInteractive().on('pointerdown', () => {
            scene.reqLeave();
            this.closeLeavePopup();
            scene.oSoundManager?.playSound(scene.oSoundManager.btn_sound, false);
        });
        this.add(btn_yes);

        const btn_no = scene.add.image(200, 120, assets.btn_no);
        btn_no.setInteractive().on('pointerdown', () => {
            scene.oSoundManager?.playSound(scene.oSoundManager.btn_sound, false);
            this.closeLeavePopup();
        });
        this.add(btn_no);
    }
    openLeavePopup(message: undefined, callback: undefined) {
        this.setVisible(true);
        this.scene.tweens.add({
            targets: this,
            scaleX: 1,
            scaleY: 1,
            duration: 300,
            ease: 'Elastic.easeOut',
            easeParams: [1.1, 0.9],
        })
    }
    closeLeavePopup() {
        this.setVisible(false);
        this.setScale(0);
    }
}