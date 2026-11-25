import type Level from '../scenes/Level';
import Phaser from 'phaser';
import assets from '../scripts/assets';
import config from '../scripts/config';

export default class Popup extends Phaser.GameObjects.Container {
    declare onConfirm: (() => void) | null;
    declare onCancel: (() => void) | null;
    declare bg: Phaser.GameObjects.Rectangle;
    declare title: Phaser.GameObjects.Text;
    declare message: Phaser.GameObjects.Text;
    declare container_confirm: Phaser.GameObjects.Container;
    declare container_prpmpt: Phaser.GameObjects.Container;

    declare scene: Level;
    constructor(scene: Level, x: number = 0, y: number = 0, configuration = { title: '', message: '' }, onConfirm: (() => void) | null = () => { }, onCancel: (() => void) | null = () => { }) {
        super(scene, x, y);
        scene.add.existing(this);
        this.scene = scene;
        this.setScale(0);
        this.setVisible(false);
        this.onConfirm = onConfirm;
        this.onCancel = onCancel;

        this.bg = scene.add.rectangle(0, 0, config.width, config.height, 0x000000, 0.5).setVisible(false);
        this.bg.setInteractive().on('pointerdown', () => { });
        this.add(this.bg);

        const popup = scene.add.image(0, 0, assets.popup_bg).setScale(1.18, 1.1);
        popup.setInteractive().on('pointerdown', () => { });
        popup.setInteractive().on('pointerup', () => { });
        this.add(popup);

        this.title = scene.add.text(0, -180, configuration.title, {
            fontSize: 56, fontFamily: config.fontFamily2, color: '#f5bf00', align: 'center', fontStyle: 'bold'
        });
        this.title.setWordWrapWidth(popup.displayWidth - 150, true);
        this.title.setOrigin(0.5, 0.5);
        this.add(this.title);

        this.message = scene.add.text(0, -25, configuration.message, {
            fontSize: 46, fontFamily: config.fontFamily4, color: '#ffffff', align: 'center',
        });
        this.message.setOrigin(0.5, 0.5);
        this.message.setWordWrapWidth(popup.displayWidth - 190, true);
        this.add(this.message);

        this.container_confirm = scene.add.container(0, 0);
        this.add(this.container_confirm);
        this.container_prpmpt = scene.add.container(0, 0);
        this.add(this.container_prpmpt);

        const btn_yes = scene.add.image(-150, 150, assets.btn_yes);
        btn_yes.setInteractive().on('pointerdown', () => {
            this.scene?.oSoundManager?.playSound(this.scene?.oSoundManager?.btn_sound, false);
            this.onConfirm();
            this.close();
        }).setScale(0.8);
        this.container_confirm.add(btn_yes);

        const btn_no = scene.add.image(150, 150, assets.btn_no);
        btn_no.setInteractive().on('pointerdown', () => {
            this.scene?.oSoundManager?.playSound(this.scene?.oSoundManager?.btn_sound, false);
            this.onCancel();
            this.close();
        }).setScale(0.8);
        this.container_confirm.add(btn_no);

        const btn_okay = scene.add.image(0, 150, assets.btn_okay);
        btn_okay.setInteractive().on('pointerdown', () => {
            this.scene?.oSoundManager?.playSound(this.scene?.oSoundManager?.btn_sound, false);
            this.onConfirm();
            this.close();
        }).setScale(0.8);
        this.container_prpmpt.add(btn_okay);
    }
    open({ confirm = false, title = '', message = '', onConfirm = () => { }, onCancel = () => { } }: { confirm?: boolean; title?: string; message?: string; onConfirm?: () => void; onCancel?: ()=>void }) {
        this.onConfirm = onConfirm;
        this.onCancel = onCancel;
        if (confirm) {
            this.container_confirm.setVisible(true);
            this.container_prpmpt.setVisible(false);
        } else {
            this.container_confirm.setVisible(false);
            this.container_prpmpt.setVisible(true);
        }
        this.title.setText(title);
        this.message.setText(message);

        this.setVisible(true);
        this.scene.tweens.add({
            targets: this,
            scaleX: 1,
            scaleY: 1,
            duration: 300,
            ease: 'Elastic.easeOut',
            easeParams: [1.1, 0.9],
            onComplete: () => {
                this.bg.setVisible(true);
            }
        })
    }
    close() {
        this.setVisible(false);
        this.setScale(0);
        this.bg.setVisible(false);
    }
}