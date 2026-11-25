import type Level from '../scenes/Level';
import Phaser from 'phaser';
import assets from '../scripts/assets';
import config from '../scripts/config';
import _ from '../scripts/helper';

export default class TwoPlayerProfile extends Phaser.GameObjects.Container {
    declare nColor: number;
    declare nDice: number | null;
    declare diceTween: Phaser.Tweens.Tween | null;
    declare dice: Phaser.GameObjects.Sprite;
    declare profile_pawn_border: Phaser.GameObjects.Image;
    declare arrow: Phaser.GameObjects.Image;
    declare aPlayerProfiles: { name: Phaser.GameObjects.Text; profilePawn: Phaser.GameObjects.Image; lifeContainer: Phaser.GameObjects.Container; coin: Phaser.GameObjects.Text; avatar: Phaser.GameObjects.Image; turn_timer: Phaser.GameObjects.Image; }[];
    declare turnInterval: NodeJS.Timeout;

    declare scene: Level;
    constructor(scene: Level, x: number, y: number) {
        super(scene, x, y);
        scene.add.existing(this);
        this.scene = scene;
        this.nColor = 0;
        this.nDice = null;
        this.diceTween = null;
        this.setVisible(false);

        // Player profiles
        const boxBottom = scene.add.image(0, 0, assets.two_player_profile);
        this.add(boxBottom);
        this.dice = scene.add.sprite(0, 0, `dice_${0}`, 0).setScale(0.8);
        this.add(this.dice);
        this.dice.on('pointerdown', () => {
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

        const style = { fontSize: 32, fontFamily: config.fontFamily1, color: '#ffffff', fontStyle: 'bold', stroke: '#000000', strokeThickness: 1, };

        // Profile 1
        const txt_user_1 = scene.add.text(-370, -22, 'Guest3415', style).setOrigin(0, 0.5);
        this.add(txt_user_1);

        const coin_1 = scene.add.image(txt_user_1.x, txt_user_1.y + 50, assets.coin).setScale(0.45).setOrigin(0, 0.5);
        this.add(coin_1);

        const txt_coin_1 = scene.add.text(coin_1.x + coin_1.width / 1.8, coin_1.y, '7193', style).setOrigin(0, 0.5);
        this.add(txt_coin_1);

        this.profile_pawn_border = scene.add.image(-450, -20, assets.pawn_border).setScale(1.10);
        this.add(this.profile_pawn_border);

        const profile_pawn_1 = scene.add.image(-450, -20, 'pawn_0').setScale(0.75);
        this.add(profile_pawn_1);

        const container_lifes_1 = scene.add.container(0, 0);
        this.add(container_lifes_1);
        for (let i = 0; i < 5; i++) {
            const life = scene.add.image((profile_pawn_1.x + 40) - (i * 22), 50, 'life_0');
            life.setScale(0.3);
            container_lifes_1.add(life);
        }

        const turn_timer_1 = scene.add.image(-420, -180, assets.turn_timer).setVisible(false).setDisplaySize(190, 190);
        this.add(turn_timer_1);

        const avatar_1 = scene.add.image(turn_timer_1.x, turn_timer_1.y, assets.avatar_f_1);
        avatar_1.setDisplaySize(170, 170);
        this.add(avatar_1);

        const earth_1 = scene.add.image(avatar_1.x + (avatar_1.width / 1.6), avatar_1.y + 45, assets.earth).setScale(0.3);
        this.add(earth_1);

        // Profile 2
        const txt_user_2 = scene.add.text(370, -22, 'Guest5842', style);
        txt_user_2.setOrigin(1, 0.5);
        this.add(txt_user_2);

        const coin_2 = scene.add.image(txt_user_2.x, txt_user_2.y + 50, assets.coin).setScale(0.45).setOrigin(1, 0.5);
        this.add(coin_2);

        const txt_coin_2 = scene.add.text(coin_2.x - coin_2.width / 1.8, coin_2.y, '5120', style);
        txt_coin_2.setOrigin(1, 0.5);
        this.add(txt_coin_2);

        const profile_pawn_2 = scene.add.image(460, -20, 'pawn_1').setScale(0.75);
        this.add(profile_pawn_2);

        const container_lifes_2 = scene.add.container(0, 0);
        this.add(container_lifes_2);
        for (let i = 0; i < 5; i++) {
            const life = scene.add.image((profile_pawn_2.x + 40) - (i * 22), 50, assets.life_0);
            life.setScale(0.3);
            container_lifes_2.add(life);
        }

        const turn_timer_2 = scene.add.image(420, -180, assets.turn_timer).setVisible(false).setDisplaySize(190, 190);
        this.add(turn_timer_2);

        const avatar_2 = scene.add.image(420, -180, assets.avatar_f_1);
        avatar_2.setDisplaySize(170, 170);
        this.add(avatar_2);

        const earth_2 = scene.add.image(avatar_2.x - avatar_2.width / 1.6, avatar_2.y + 45, assets.earth).setScale(0.3);
        this.add(earth_2);

        this.arrow = scene.add.image(0, -140, assets.arrow).setAngle(-90).setScale(0.75, 1).setVisible(false);
        this.add(this.arrow);
        scene.tweens.add({ targets: this.arrow, y: -200, duration: 250, yoyo: true, repeat: -1, });

        this.aPlayerProfiles = [
            {
                name: txt_user_1,
                profilePawn: profile_pawn_1,
                lifeContainer: container_lifes_1,
                coin: txt_coin_1,
                avatar: avatar_1,
                turn_timer: turn_timer_1,

            },
            {
                name: txt_user_2,
                profilePawn: profile_pawn_2,
                lifeContainer: container_lifes_2,
                coin: txt_coin_2,
                avatar: avatar_2,
                turn_timer: turn_timer_2,

            },
        ]

        this.deactiveTurn();
    }
    setProfile({ sUserName, sImage, nTurnMissed, nChips, nColor, nPlayerIndex }: { sUserName: string; sImage: string; nTurnMissed: number; nChips: number; nColor: number; nPlayerIndex: number }) {
        this.setVisible(true);
        this.aPlayerProfiles[nPlayerIndex]?.name.setText(_.appendSuffix(sUserName, 9));
        this.aPlayerProfiles[nPlayerIndex]?.avatar.setTexture(this.scene.textures.exists(sImage) ? sImage : assets.avatar_m_1);
        this.aPlayerProfiles[nPlayerIndex]?.coin.setText(String(nChips));
        this.aPlayerProfiles[nPlayerIndex]?.profilePawn.setTexture(`pawn_${nColor}`);
        for (let i = 0; i < nTurnMissed; i++) {
            this.aPlayerProfiles[nPlayerIndex].lifeContainer.list[i].setTexture(`life_1`);
        }
    }
    setInteractiveDice() {
        this.dice.setInteractive(new Phaser.Geom.Rectangle(-58, -37, 250, 201), Phaser.Geom.Rectangle.Contains);
    }
    disableInteractiveDice() {
        this.dice?.disableInteractive();
    }
    setTurnMissed(nTurnMissed: number, nMaxTurnMissAllowed:number, nPlayerIndex: number) {
        const life = this.aPlayerProfiles[nPlayerIndex].lifeContainer.list[nTurnMissed - 1];
        if (life) {
            this.scene.tweens.add({
                targets: life,
                scale: 0.7,
                duration: 150,
                yoyo: true,
                repeat: 2,
                onComplete: () => {
                    life.setTexture(`life_1`);
                    life.setScale(0.3);
                }
            })
        }
    }
    setDiceColor(nColor = 0) {
        this.nColor = nColor;
        this.dice.setTexture(`dice_${nColor}`, 0);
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
        this.dice.setY(0);
        this.dice.setScale(0.8);
    }
    movePawnRing(nPlayerIndex: number) {
        this.scene.tweens.add({
            targets: this.profile_pawn_border,
            x: this.aPlayerProfiles[nPlayerIndex].profilePawn.x,
            duration: 250,
        });
    }
    resTurnTimer = (ttl:number, nTotalTurnTime:number, nPlayerIndex: number) => {
        const nColor = this.scene.aColor[nPlayerIndex];
        this.setDiceColor(nColor);
        const turn_timer = this.aPlayerProfiles[nPlayerIndex].turn_timer;
        this.movePawnRing(nPlayerIndex);
        this.resetTurnTimer();
        this.activeTurn(nPlayerIndex);
        const shape = this.scene.make.graphics();
        const mask = shape.createGeometryMask();
        turn_timer.setMask(mask);
        turn_timer.setVisible(true);

        const totalTime = nTotalTurnTime;
        let remainingTime = ttl;
        const interval = 100;
        let lastBeepTime = 0;

        const drawSlice = () => {
            const elapsedTime = totalTime - remainingTime;
            const progress = elapsedTime / totalTime;
            let start = 270 - progress * 360;
            let end = -90;
            if (nPlayerIndex == 0) {
                start = 270 - progress * 360;
                end = -90;
            } else {
                start = -90;
                end = -90 + progress * 360;
            }
            shape.clear();
            shape.slice(this.x + turn_timer.x, this.y + turn_timer.y, 200, Phaser.Math.DegToRad(start), Phaser.Math.DegToRad(end), true);
            shape.fillPath();
        };
        drawSlice();
        this.turnInterval = setInterval(() => {
            if (remainingTime < 150) {
                this.resetTurnTimer();
                this.scene?.disableInteractiveMyPawns();
                this.scene?.hideAllRings();
            } else {
                remainingTime -= interval;
                drawSlice();
                if (remainingTime <= totalTime / 6) {
                    turn_timer.tintFill = true;
                    turn_timer.tintBottomLeft = 0xFF0000;
                    turn_timer.tintBottomRight = 0xFF0000;
                    turn_timer.tintTopLeft = 0xFF0000;
                    turn_timer.tintTopRight = 0xFF0000;

                    const currentTime = Date.now();
                    if (currentTime - lastBeepTime >= 1000) {
                        this.scene?.oSoundManager?.playSound(this.scene?.oSoundManager?.beep_sound, false);
                        lastBeepTime = currentTime;
                    }
                } else {
                    turn_timer.clearTint();
                }
            }
        }, interval);
    };
    resetTurnTimer() {
        clearInterval(this.turnInterval);
        this.aPlayerProfiles.forEach(({ turn_timer }: { turn_timer: Phaser.GameObjects.Image }) => {
            turn_timer.clearTint();
            turn_timer.setVisible(false);
        })
        this.deactiveTurn();
    }
    activeTurn(nPlayerIndex: number) {
        this.arrow.setVisible(nPlayerIndex === 0);
    }
    deactiveTurn() {
        this.disableInteractiveDice();
        this.disablearrow();
    }
    disablearrow() {
        this.arrow.setVisible(false);
    }
}