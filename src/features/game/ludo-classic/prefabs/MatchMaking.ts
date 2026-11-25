import type Level from '../scenes/Level';
import Phaser from 'phaser';
import assets from '../scripts/assets';
import _ from '../scripts/helper';
import config from '../scripts/config';
import MatchMakingProfile from './MatchMakingProfile';

export default class MatchMaking extends Phaser.GameObjects.Container {
    declare txt_room_code: Phaser.GameObjects.Text;
    declare gameType: Phaser.GameObjects.Text;
    declare message: Phaser.GameObjects.Text;

    declare scene: Level;
    constructor(scene: Level, x: number, y: number) {
        super(scene, x, y);
        scene.add.existing(this);
        this.scene = scene;

        const bg = scene.add.image(0, 0, assets.matchmaking_bg);
        this.add(bg);

        const multiplayer_bar = scene.add.image(0, -720, assets.multiplayer_bar).setScale(0.9);
        this.add(multiplayer_bar);

        const roomcode_bar = scene.add.image(0, multiplayer_bar.y + 110, assets.room_code_bar).setScale(0.9);
        this.add(roomcode_bar);

        this.txt_room_code = scene.add.text(roomcode_bar.x + 100, roomcode_bar.y, ``, {
            fontSize: '38px', fontFamily: config.fontFamily3, color: '#e6d300', align: 'center', stroke: '#000', strokeThickness: 4,
        });
        this.txt_room_code.setOrigin(0.5, 0.5);
        this.add(this.txt_room_code);

        this.gameType = scene.add.text(0, roomcode_bar.y + 90, `Multiplayer > Entry Amount : 10`, {
            fontSize: '38px', fontFamily: config.fontFamily1, color: '#4ce500', align: 'center', fontStyle: 'bold'
        });
        this.gameType.setOrigin(0.5, 0.5);
        this.add(this.gameType);

        const vs_shine = scene.add.image(0, 30, assets.vs_shine).setScale(1.4);
        scene.tweens.add({
            targets: vs_shine,
            angle: -360,
            duration: 10000,
            repeat: -1
        })
        this.add(vs_shine);

        const vs_base = scene.add.image(0, 30, assets.vs_base).setScale(0.72);
        this.add(vs_base);

        const searching_bar = scene.add.image(0, 700, assets.searching_bar).setScale(0.9);
        this.add(searching_bar);

        this.message = scene.add.text(0, 700, `Searching for player`, {
            fontSize: '48px', fontFamily: config.fontFamily2, color: '#ffffff', align: 'center', stroke: '#000000', strokeThickness: 4,
        });
        this.message.setOrigin(0.5, 0.5);
        this.add(this.message);
    }
    setMatchMakingData(roomCode: string|string[], eGameType: string, nFees:number) {
        this.txt_room_code.setText(roomCode);
        this.message.setText(`Searching for player`);
        this.gameType.setText(`${eGameType} > Entry Amount : ${nFees}`);
        return { txt_room_code: this.txt_room_code, txt_message: this.message, txt_game_type: this.gameType }
    }
    setProfileData(nMaxPlayer: number) {
        const aMatchMakingProfiles = [];
        for (let i = 0; i < nMaxPlayer; i++) {
            const { x, y } = this.getPosition(nMaxPlayer, i);
            const playerProfile = new MatchMakingProfile(this.scene, x, y);
            this.add(playerProfile);
            aMatchMakingProfiles.push(playerProfile);
        }
        return aMatchMakingProfiles;
    }
    getPosition(nMaxPlayer: number, nPlayer: number) {
        const aPlayerProfile = [
            [],
            [],
            [
                { x: -310, y: 0 },
                { x: 310, y: 0 },
            ],
            [
                { x: 0, y: -330 },
                { x: -200, y: 310 },
                { x: 200, y: 310 },
            ],
            [
                { x: 0, y: -330 },
                { x: -300, y: 310 },
                { x: 0, y: 310 },
                { x: 300, y: 310 },
            ],
        ]
        return aPlayerProfile[nMaxPlayer][nPlayer];
    }
}