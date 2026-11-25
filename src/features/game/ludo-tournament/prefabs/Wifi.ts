import type Level from '../scenes/Level';
import Phaser from 'phaser';
import assets from '../scripts/assets';

export default class Wifi extends Phaser.GameObjects.Container {
    aWifi:Phaser.GameObjects.Image[] = [];
    declare scene: Level;
    constructor(scene: Level, x: number, y: number) {
        super(scene, x, y);
        scene.add.existing(this);
        this.scene = scene;

        const wifi_bg = scene.add.image(0, 0, assets.wifi_bg);
        this.add(wifi_bg);

        const container = scene.add.container(0, 0);
        this.add(container);

        const gap = -11;
        this.aWifi = [];

        for (let i = 0; i < 4; i++) {
            const wifi = scene.add.image(0, 20 + (gap * i), `wifi_${i}`).setScale(0.9);
            container.add(wifi);
            this.aWifi.push(wifi);
        }
    }

    set(nValue: number) {
        let activeSignals = 0;
        const greenTint = 0x00ff00;  // Green color
        const yellowTint = 0xffff00; // Yellow color
        const redTint = 0xE02453;    // Red color
        let tint = greenTint;
        const signal = [50, 100, 200];

        if (nValue <= signal[0]) {
            tint = greenTint;
            activeSignals = 4;
        } else if (nValue <= signal[1]) {
            tint = greenTint;
            activeSignals = 3;
        } else if (nValue <= signal[2]) {
            tint = yellowTint;
            activeSignals = 2;
        } else {
            tint = redTint;
            activeSignals = 1;
        }
        this.aWifi.forEach((wifi: { setAlpha: (arg0: number) => void; setTint: (arg0: number) => void; }, index: number) => {
            wifi.setAlpha(index < activeSignals ? 1 : 0.7);
            wifi.setTint(tint);
        });
    }
}