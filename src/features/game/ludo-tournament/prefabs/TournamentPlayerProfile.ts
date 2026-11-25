import type Level from '../scenes/Level';
import Phaser from 'phaser';
import assets from '../scripts/assets';
import config from '../scripts/config';
import _ from '../scripts/helper';

export default class TournamentPlayerProfile extends Phaser.GameObjects.Container {
    declare nColor: number;
    declare nDice: number | null;
    declare diceTween: Phaser.Tweens.Tween | null;
    declare turn_timer: Phaser.GameObjects.Image;
    declare profile: Phaser.GameObjects.Image;
    declare dice_box: Phaser.GameObjects.Image;
    declare container_life: Phaser.GameObjects.Container;
    declare dice: Phaser.GameObjects.Sprite;
    declare arrow: Phaser.GameObjects.Sprite;
    declare txt_name: Phaser.GameObjects.Text;
    declare turnInterval: NodeJS.Timeout;

    declare scene: Level;
    constructor(scene: Level, x: number, y: number) {
        super(scene, x, y);
        scene.add.existing(this);
        this.scene = scene;
        this.nColor = 0;
        this.nDice = null;
        this.diceTween = null;

        const profile_box = scene.add.image(0, 0, assets.player_profile).setScale(1.35);
        this.add(profile_box);

        const timerSize = 160;
        const profileSize = timerSize - 15;

        this.turn_timer = scene.add.image(-100, 0, assets.turn_timer).setDisplaySize(timerSize, timerSize);
        this.turn_timer.setVisible(false);
        this.add(this.turn_timer);

        this.profile = scene.add.image(-100, 0, assets.avatar_f_1).setDisplaySize(profileSize, profileSize);
        this.add(this.profile);

        const mask = scene.make.graphics();
        mask.fillStyle(0xffffff);
        mask.fillRoundedRect(x - (profileSize / 2) + -100, y - (profileSize / 2), profileSize, profileSize, 0);
        this.profile.setMask(mask.createGeometryMask());

        this.dice_box = scene.add.image(90, -3, assets.dice_box).setScale(1.35);
        this.add(this.dice_box);
        this.dice_box.on('pointerdown', () => {
            scene.reqRollDice();
            this.rollDice(null, 0);
            this.dice.play(`diceRoll${this.nColor}`, true);
            if (!this.diceTween) {
                this.diceTween = this.scene.tweens.add({
                    targets: this.dice,
                    scaleX: 1.12,
                    scaleY: 1.12,
                    duration: 240,
                    y: this.dice.y - 30,
                    yoyo: true,
                    onComplete: () => {
                        this.diceTween.stop();
                        this.diceTween.destroy();
                        this.diceTween = null;
                    }
                });
            }
        });

        this.container_life = scene.add.container(0, 0);
        this.add(this.container_life);

        this.dice = scene.add.sprite(this.dice_box.x, this.dice_box.y, `dice_0`, 0).setScale(0.8);
        this.add(this.dice);

        this.arrow = scene.add.sprite(profile_box.x + 200, this.dice_box.y, assets.arrow).setScale(0.65);
        this.add(this.arrow);

        scene.tweens.add({
            targets: this.arrow,
            x: this.arrow.x - 30,
            yoyo: true,
            repeat: -1,
            duration: 200,
        })

        this.txt_name = scene.add.text(-100, 140, '', {
            fontSize: '38px', fontFamily: config.fontFamily1, color: '#ffffff', aligh: 'center', stroke: '#000000', strokeThickness: 2, fontStyle: 'bold'
        });
        this.txt_name.setOrigin(0.5, 0.5);
        this.add(this.txt_name);

        for (let i = 0; i < 5; i++) {
            const life = scene.add.image(155 - (30 * i), this.txt_name.y - 2, assets.life_0).setScale(0.4);
            this.container_life.add(life);
        }
        this.deactiveTurn();
    }
    setProfile(name, profile: string, nTurnMissed: number, nChips:number, nColor: number, nScore:number, nMoves:number, eUserType: string) {
        if (eUserType !== 'user') {
            this.setVisible(false);
        }
        this.nColor = nColor;
        this.dice.setTexture(`dice_${nColor}`, 0);
        this.txt_name.setText(_.appendSuffix(name, 9));
        // this.txt_chips.setText(String(nChips));
        // this.txt_chips.setVisible(false);
        this.profile.setTexture(this.scene.textures.exists(profile) ? profile : assets.avatar_m_1);
        for (let i = 0; i < nTurnMissed; i++) {
            this.container_life.list[i]?.setTexture(assets.life_1);
        }
        return { name: this.txt_name, profile: this.profile, turn_timer: this.turn_timer }
    }
    setInteractiveDice() {
        this.dice_box.setInteractive();
    }
    disableInteractiveDice() {
        this.dice_box.disableInteractive();
    }
    setTurnMissed(nTurnMissed: number, nMaxTurnMissAllowed: number) {
        if (nTurnMissed >= nMaxTurnMissAllowed) console.log('%c ALL TURN MISSED', 'color: #CE375C');
        const life = this.container_life.list[nTurnMissed - 1];
        if (life) {
            this.scene.tweens.add({
                targets: life,
                scale: 0.8,
                duration: 150,
                yoyo: true,
                repeat: 2,
                onComplete: () => {
                    life.setTexture(assets.life_1);
                }
            })
        }
    }
    rollDice(nDice: number|null, nPlayerIndex: number, bTurnMissed?:boolean) {
        this.disableInteractiveDice();
        this.disablearrow();
        this.nDice = nDice;
        if (this.nDice && nPlayerIndex === 0 && !bTurnMissed) {
            this.setDiceValue(this.nDice);
        } else {
            this.dice.play(`diceRoll${this.nColor}`, true);
            if (!this.diceTween) {
                this.diceTween = this.scene.tweens.add({
                    targets: this.dice,
                    scaleX: 1.12,
                    scaleY: 1.12,
                    duration: 240,
                    y: this.dice.y - 30,
                    yoyo: true,
                });
            }
            setTimeout(() => {
                this.dice.anims.stop();
                this.diceTween?.stop();
                this.diceTween?.destroy();
                this.diceTween = null;
                const nDice = this.nDice ?? 1;
                this.setDiceValue(nDice);
            }, 240);
        }
    }
    setDiceValue(nDice: number|null) {
        if (nDice != null) {
            this.disablearrow();
            this.dice.setTexture(`dice_${this.nColor}`, nDice - 1);
        } else {
            this.dice.setTexture(`dice_${this.nColor}`, 0);
        }
        this.dice.setY(this.dice_box.y);
        this.dice.setScale(0.8);
    }
    resTurnTimer = (ttl:number, nTotalTurnTime:number, nPlayerIndex:number) => {
        this.resetTurnTimer();
        this.activeTurn(nPlayerIndex);
        const shape = this.scene.make.graphics();
        const mask = shape.createGeometryMask();
        this.turn_timer.setMask(mask);
        this.turn_timer.setVisible(true);

        const totalTime = nTotalTurnTime;
        let remainingTime = ttl;
        const interval = 100;
        let lastBeepTime = 0;

        const drawSlice = () => {
            const elapsedTime = totalTime - remainingTime;
            const progress = elapsedTime / totalTime;
            const start = 270 - progress * 360;
            const end = -90;
            shape.clear();
            shape.slice(this.x + this.profile.x, this.y, 110, Phaser.Math.DegToRad(start), Phaser.Math.DegToRad(end), true);
            shape.fillPath();
        };
        drawSlice();
        this.turnInterval = setInterval(() => {
            if (!this?.scene?.scene && !this?.scene?.game) {
                clearInterval(this.turnInterval);
                return;
            }
            if (remainingTime < 200) {
                this.resetTurnTimer(true);
                this.scene.disableInteractiveMyPawns();
                this.scene.hideAllRings();
                this.dice.disableInteractive();
                this.disableInteractiveDice();
            } else {
                remainingTime -= interval;
                drawSlice();
                if (remainingTime <= totalTime / 6) {
                    this.turn_timer.tintFill = true;
                    this.turn_timer.tintBottomLeft = 0xFF0000;
                    this.turn_timer.tintBottomRight = 0xFF0000;
                    this.turn_timer.tintTopLeft = 0xFF0000;
                    this.turn_timer.tintTopRight = 0xFF0000;

                    const currentTime = Date.now();
                    if (currentTime - lastBeepTime >= 1000) {
                        this.scene.oSoundManager.playSound(this.scene.oSoundManager.beep_sound, false);
                        lastBeepTime = currentTime;
                    }
                } else {
                    this.turn_timer.clearTint();
                }
            }
        }, interval);
    };
    resetTurnTimer(isMissed = false) {
        clearInterval(this.turnInterval);
        this.turn_timer.clearTint();
        this.turn_timer.setVisible(false);
        this.deactiveTurn(isMissed);
    }
    activeTurn(nPlayerIndex: number) {
        this.dice.setVisible(true);
        nPlayerIndex == 0 && this.arrow.setVisible(true);
    }
    deactiveTurn(isMissed: boolean|undefined) {
        !isMissed && this.dice.setVisible(false);
        this.arrow.setVisible(false);
    }
    disablearrow() {
        this.arrow.setVisible(false);
    }
}