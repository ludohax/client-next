import type Level from '../scenes/Level';
import Phaser from 'phaser';
import assets from '../scripts/assets';
import config from '../scripts/config';
import _ from '../scripts/helper';

export default class ScoreMoves extends Phaser.GameObjects.Container {
    declare txt_score: Phaser.GameObjects.Text;
    declare txt_moves: Phaser.GameObjects.Text;

    declare scene: Level;
    constructor(scene: Level, x: number, y: number) {
        super(scene, x, y);
        scene.add.existing(this);
        this.scene = scene;

        const base_ui = scene.add.image(0, 0, assets.base_ui).setScale(0.9);
        this.add(base_ui);

        const score_text = scene.add.text(90, 35, `Score`, {
            fontSize: '32px', fontFamily: config.fontFamily3, color: '#ffffff', align: 'center',
        });
        score_text.setOrigin(0.5, 0.5);
        this.add(score_text);

        const moves_text = scene.add.text(-95, 35, `Moves`, {
            fontSize: '32px', fontFamily: config.fontFamily3, color: '#ffffff', align: 'center',
        });
        moves_text.setOrigin(0.5, 0.5);
        // moves_text.setAlpha(0.8);
        this.add(moves_text);

        this.txt_score = scene.add.text(90, -20, `0`, {
            fontSize: '55px', fontFamily: config.fontFamily1, color: '#eed000', align: 'center', fontStyle: 'bold',
        });
        this.txt_score.setOrigin(0.5, 0.5);
        this.add(this.txt_score);

        this.txt_moves = scene.add.text(-95, -20, `0`, {
            fontSize: '55px', fontFamily: config.fontFamily1, color: '#eed000', align: 'center', fontStyle: 'bold',
        });
        this.txt_moves.setOrigin(0.5, 0.5);
        this.add(this.txt_moves);
    }
    setScore(nScore = 0) {
        this.txt_score.setText(`${nScore}`);
    }
    setMoves(nMoves = 0) {
        this.txt_moves.setText(`${nMoves}`);
    }
}