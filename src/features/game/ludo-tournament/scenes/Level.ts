import type { BoardState } from '@/lib/models';
import type { GameSettings, GameParticipant } from '@/lib/models';
import Phaser from 'phaser';
import config from '../scripts/config';
import _ from '../scripts/helper';
import assets from '../scripts/assets';
import SocketManager from '../scripts/SocketManager';
import GameManager from '../scripts/GameManager';
import SoundManager from '../scripts/SoundManager';
import mapBoard from '../scripts/mapBoard';
import mapPath from '../scripts/path';
import MatchMaking from '../prefabs/MatchMaking';
import PopupGameLeave from '../prefabs/PopupGameLeave';
import TournamentPlayerProfile from '../prefabs/TournamentPlayerProfile';
import Wifi from '../prefabs/Wifi';
import ScoreMoves from '../prefabs/ScoreMoves';
import Victory from '../prefabs/Victory';
import PrizePoolPopup from '../prefabs/PrizePoolPopup';

export default class Level extends Phaser.Scene {
    declare oMatchMakingProfile: ReturnType<MatchMaking['setProfileData']>;
    declare oBoard:BoardState;
    aColor:number[] = [];
    declare aPawns: Phaser.GameObjects.Image[][];
    declare aPawnRings: Phaser.GameObjects.Image[][];

    declare diceRollDuration: number;
    declare txt_global_room_id: Phaser.GameObjects.Text;
    declare txt_ping: Phaser.GameObjects.Text;
    declare txt_game_type: Phaser.GameObjects.Text;
    declare wifi: Wifi;
    declare txt_prize_pool: Phaser.GameObjects.Text;
    declare txt_game_version: Phaser.GameObjects.Text;
    declare btn_sound_on: Phaser.GameObjects.Image;
    declare back_timer: Phaser.GameObjects.Image;
    declare btn_exit: Phaser.GameObjects.Image;
    declare txt_game_timer: Phaser.GameObjects.Text;
    declare matchMaking: { txt_room_code: any; txt_message: any; txt_game_type: any; };
    declare hideAllRings: () => void;
    declare showRing: (n: any, x: any, y: any) => void;
    declare disableInteractiveMyPawns: () => void;
    declare aExits: Phaser.GameObjects.Image[][];
    declare aHighlighters: Phaser.GameObjects.Image[][];
    declare aAllPawns: Phaser.GameObjects.Image[][][];
    declare aAllPawnRings: Phaser.GameObjects.Image[][][];
    declare oTournamentPlayerProfile: TournamentPlayerProfile;
    declare container_network: Phaser.GameObjects.Container;
    declare container_message: Phaser.GameObjects.Container;
    declare oMessage: { message: Phaser.GameObjects.Text; onConfirm: () => void; };
    declare nCurrentDiceColor: number;
    declare container_path: Phaser.GameObjects.Container;
    declare container_game: Phaser.GameObjects.Container;
    declare board: Phaser.GameObjects.Image;
    declare container_player_profiles: Phaser.GameObjects.Container;
    declare container_moveable_ring: Phaser.GameObjects.Container;
    declare container_particles: Phaser.GameObjects.Container;
    declare container_game_timer: Phaser.GameObjects.Container;
    declare container_pawn_rings: Phaser.GameObjects.Container;
    declare container_pawns: Phaser.GameObjects.Container;
    declare container_highligher: Phaser.GameObjects.Container;
    declare container_exits: Phaser.GameObjects.Container;
    declare container_score: Phaser.GameObjects.Container;
    declare container_match_making: Phaser.GameObjects.Container;
    declare container_exit_prompt: Phaser.GameObjects.Container;
    declare oScoreMoves: ScoreMoves;
    declare popup_game_leave: PopupGameLeave;
    declare container_victory: Victory;
    declare oPrizePoolPopup: PrizePoolPopup;
    declare sGameId: string;
    declare sUserToken: string;
    declare sRootUrl: string;
    declare nOpponentIndex: number;
    declare nPingCounter: number;
    declare players: Map<any, any>;
    declare iUserId: string;
    declare nLastTurn: number;
    declare iGameId: string;
    declare sHashToken: string;
    declare tournamentId: string | null;
    declare oGameManager: GameManager;
    declare oSoundManager: SoundManager;
    declare oSocketManager: SocketManager;
    declare visibilityChangeHandler: () => void;
    declare boardWaitingInterval: NodeJS.Timeout;
    declare gameInterval: NodeJS.Timeout;

    constructor() {
        super("Level");
    }
    reqRollDice = () => this.oSocketManager.emit("reqRollDice", { sHashToken: this.sHashToken });
    reqMovePawn = (nPawnNumber: number) => this.oSocketManager.emit("reqMovePawn", { nIndex: nPawnNumber, sHashToken: this.sHashToken });
    reqLeave = () => this.oSocketManager.emit("reqLeave", {});
    makeSpriteAnims() {
        for (let i = 0; i < 4; i++) {
            const anim = this.anims.create({
                key: `diceRoll${i}`,
                frames: this.anims.generateFrameNumbers(`dice_sprite_${i}`, { start: 0, end: 10 }),
                frameRate: 22,
                repeat: -1,
                skipMissedFrames: true,
            });
            if (anim) this.diceRollDuration = anim.duration;
        }
    }
    globalValues() {
        const style = { fontSize: '30px', fontFamily: config.fontFamily1, color: '#f5bf00aa' };

        this.txt_global_room_id = this.add.text(20, 30, 'Room Code : ', { ...style, align: 'left' });
        this.txt_global_room_id.setOrigin(0, 0.5);

        this.txt_ping = this.add.text(config.centerX, 30, '', { ...style, align: 'center' });
        this.txt_ping.setOrigin(0.5, 0.5);

        this.txt_game_type = this.add.text(config.centerX, 75, '', { ...style, align: 'center' });
        this.txt_game_type.setOrigin(0.5, 0.5);

        this.wifi = new Wifi(this, 110, 145).setScale(0.9);
        this.container_game.add(this.wifi);

        const container_prize_pool = this.add.container(config.centerX, 150);
        this.container_game.add(container_prize_pool);

        const prize_pool = this.add.image(0, 0, assets.prize_pool)
        container_prize_pool.add(prize_pool);
        prize_pool.setInteractive().on('pointerdown', () => {
            this.oPrizePoolPopup.open();
        });

        const trophy = this.add.image(-135, 0, assets.trophy);
        container_prize_pool.add(trophy);

        const prize_pool_text = this.add.text(-90, 0, 'Prize Pool: ', { fontSize: '34px', fontFamily: config.fontFamily1, color: '#ffffff' });
        prize_pool_text.setOrigin(0, 0.5);
        prize_pool_text.setAlpha(0.8);
        container_prize_pool.add(prize_pool_text);

        this.txt_prize_pool = this.add.text(prize_pool_text.x + prize_pool_text.width, 0, '', { fontSize: '34px', fontFamily: config.fontFamily1, color: '#ffffff' });
        this.txt_prize_pool.setOrigin(0, 0.5);
        container_prize_pool.add(this.txt_prize_pool);

        this.txt_game_version = this.add.text(config.width - 20, 30, `v${config.version}`, { ...style, align: 'right' });
        this.txt_game_version.setOrigin(1, 0.5);

        this.btn_sound_on = this.add.image(config.width - 130, 145, assets.btn_sound_on).setVisible(false).setScale(0.65);
        this.btn_sound_on.setInteractive().on('pointerdown', () => {
            this.oSoundManager.playSound(this.oSoundManager.btn_sound, false);
            if (this.oSoundManager.isSoundOn) {
                this.oSoundManager.isSoundOn = false;
                this.btn_sound_on.setTexture(assets.btn_sound_off);
            } else {
                this.oSoundManager.isSoundOn = true;
                this.btn_sound_on.setTexture(assets.btn_sound_on);
            }
        });

        this.back_timer = this.add.image(112, 241, assets.back_timer).setScale(0.53).setVisible(false);
        this.btn_exit = this.add.image(110, 240, assets.btn_exit_disabled).setScale(0.53).setVisible(false);
        this.btn_exit.on('pointerdown', () => {
            this.oSoundManager?.playSound(this.oSoundManager.btn_sound, false);
            this.popup_game_leave.openLeavePopup();
        });

        const btn_back = this.add.image(120, 100, assets.btn_back).setScale(0.53);
        btn_back.setInteractive().on('pointerdown', () => {
            this.throwBack();
        })
        btn_back.setVisible(false);
        this.container_game.add(btn_back);

        const game_timer_bg = this.add.image(config.centerX, 50, assets.game_timer_bg);
        this.container_game_timer.add(game_timer_bg);
        this.txt_game_timer = this.add.text(game_timer_bg.x, game_timer_bg.y, '00:00', { ...style, color: '#ffffff', fontSize: '42px', align: 'center' }).setOrigin(0.5, 0.5);
        this.container_game_timer.add(this.txt_game_timer);
    }
    exitPrompt() {
        const exit_prompt = this.add.image(240, 130, assets.prompt_info).setScale(1);
        this.container_exit_prompt.add(exit_prompt);
        const txt_exit = this.add.text(exit_prompt.x - 5, exit_prompt.y - 15, 'You can exit the game by clicking\non this button if another player\ndoes not join within 30 seconds.', {
            fontSize: '22px', fontFamily: config.fontFamily4, color: '#ffffff', align: 'center'
        }).setOrigin(0.5);
        this.container_exit_prompt.add(txt_exit);
        this.container_exit_prompt.setVisible(false);
        this.container_match_making.add(this.container_exit_prompt);
    }
    enableExit() {
        this.btn_exit.setVisible(true);
        this.btn_exit.setInteractive();
        this.btn_exit.setTexture(assets.btn_exit);
    }
    disableExitButton() {
        this.container_exit_prompt.setVisible(false);
        this.back_timer.setVisible(false);
        this.btn_exit.setVisible(false);
        this.btn_exit.disableInteractive();
        this.btn_exit.setTexture(assets.btn_exit_disabled);
    }
    matchMakingScreen(nMaxPlayer: number, iRoomId, eGameType, nBoardFee:number) {
        const matchMaking = new MatchMaking(this, config.centerX, config.centerY);
        this.container_match_making.add(matchMaking);
        this.matchMaking = matchMaking.setMatchMakingData(iRoomId, eGameType, nBoardFee);
        this.oMatchMakingProfile = matchMaking.setProfileData(nMaxPlayer);
        this.exitPrompt();
    }
    makeBoard() {
        const pawn_0_0 = this.add.image(147, 1354, "pawn_1").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_0_0);

        const pawn_0_1 = this.add.image(147, 1211, "pawn_1").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_0_1);

        const pawn_0_2 = this.add.image(290, 1210, "pawn_1").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_0_2);

        const pawn_0_3 = this.add.image(290, 1354, "pawn_1").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_0_3);

        const pawn_1_0 = this.add.image(147, 709, "pawn_2").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_1_0);

        const pawn_1_1 = this.add.image(147, 565, "pawn_2").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_1_1);

        const pawn_1_2 = this.add.image(290, 565, "pawn_2").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_1_2);

        const pawn_1_3 = this.add.image(290, 709, "pawn_2").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_1_3);

        const pawn_2_0 = this.add.image(790, 709, "pawn_3").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_2_0);

        const pawn_2_1 = this.add.image(790, 565, "pawn_3").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_2_1);

        const pawn_2_2 = this.add.image(934, 565, "pawn_3").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_2_2);

        const pawn_2_3 = this.add.image(934, 709, "pawn_3").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_2_3);

        const pawn_3_0 = this.add.image(790, 1354, "pawn_0").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_3_0);

        const pawn_3_1 = this.add.image(790, 1210, "pawn_0").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_3_1);

        const pawn_3_2 = this.add.image(934, 1210, "pawn_0").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_3_2);

        const pawn_3_3 = this.add.image(934, 1354, "pawn_0").setOrigin(0.465, 0.93).setVisible(false).setScale(0.65);
        this.container_pawns.add(pawn_3_3);

        const pawn_ring_0_0 = this.add.image(pawn_0_0.x, pawn_0_0.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_0_0);

        const pawn_ring_0_1 = this.add.image(pawn_0_1.x, pawn_0_1.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_0_1);

        const pawn_ring_0_2 = this.add.image(pawn_0_2.x, pawn_0_2.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_0_2);

        const pawn_ring_0_3 = this.add.image(pawn_0_3.x, pawn_0_3.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_0_3);

        const pawn_ring_1_0 = this.add.image(pawn_1_0.x, pawn_1_0.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_1_0);

        const pawn_ring_1_1 = this.add.image(pawn_1_1.x, pawn_1_1.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_1_1);

        const pawn_ring_1_2 = this.add.image(pawn_1_2.x, pawn_1_2.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_1_2);

        const pawn_ring_1_3 = this.add.image(pawn_1_3.x, pawn_1_3.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_1_3);

        const pawn_ring_2_0 = this.add.image(pawn_2_0.x, pawn_2_0.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_2_0);

        const pawn_ring_2_1 = this.add.image(pawn_2_1.x, pawn_2_1.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_2_1);

        const pawn_ring_2_2 = this.add.image(pawn_2_2.x, pawn_2_2.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_2_2);

        const pawn_ring_2_3 = this.add.image(pawn_2_3.x, pawn_2_3.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_2_3);

        const pawn_ring_3_0 = this.add.image(pawn_3_0.x, pawn_3_0.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_3_0);

        const pawn_ring_3_1 = this.add.image(pawn_3_1.x, pawn_3_1.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_3_1);

        const pawn_ring_3_2 = this.add.image(pawn_3_2.x, pawn_3_2.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_3_2);

        const pawn_ring_3_3 = this.add.image(pawn_3_3.x, pawn_3_3.y, assets.pawn_ring).setVisible(false).setScale(0.65);
        this.container_pawn_rings.add(pawn_ring_3_3);

        const moveable_ring_0 = this.add.sprite(pawn_0_0.x, pawn_0_0.y, assets.moveable_ring, 0).setVisible(false).setScale(0.7);
        this.container_moveable_ring.add(moveable_ring_0);

        const moveable_ring_1 = this.add.sprite(pawn_0_1.x, pawn_0_1.y, assets.moveable_ring, 0).setVisible(false).setScale(0.7);
        this.container_moveable_ring.add(moveable_ring_1);

        const moveable_ring_2 = this.add.sprite(pawn_0_2.x, pawn_0_2.y, assets.moveable_ring, 0).setVisible(false).setScale(0.7);
        this.container_moveable_ring.add(moveable_ring_2);

        const moveable_ring_3 = this.add.sprite(pawn_0_3.x, pawn_0_3.y, assets.moveable_ring, 0).setVisible(false).setScale(0.7);
        this.container_moveable_ring.add(moveable_ring_3);

        const highlighter_0 = this.add.image(217, 1283, assets.highlighter_0).setVisible(false).setScale(1.05);
        this.container_highligher.add(highlighter_0);
        const highlighter_1 = this.add.image(217, 639, assets.highlighter_1).setVisible(false).setScale(1.05);
        this.container_highligher.add(highlighter_1);
        const highlighter_2 = this.add.image(863, 639, assets.highlighter_2).setVisible(false).setScale(1.05);
        this.container_highligher.add(highlighter_2);
        const highlighter_3 = this.add.image(863, 1283, assets.highlighter_3).setVisible(false).setScale(1.05);
        this.container_highligher.add(highlighter_3);

        const exit_0 = this.add.image(217, 1283, assets.exit_0).setVisible(false).setScale(1.05);
        this.container_exits.add(exit_0);
        const exit_1 = this.add.image(217, 639, assets.exit_1).setVisible(false).setScale(1.05);
        this.container_exits.add(exit_1);
        const exit_2 = this.add.image(863, 639, assets.exit_2).setVisible(false).setScale(1.05);
        this.container_exits.add(exit_2);
        const exit_3 = this.add.image(863, 1283, assets.exit_3).setVisible(false).setScale(1.05);
        this.container_exits.add(exit_3);

        const myRings = [moveable_ring_0, moveable_ring_1, moveable_ring_2, moveable_ring_3];
        const myPawnRings = [pawn_ring_0_0, pawn_ring_0_1, pawn_ring_0_2, pawn_ring_0_3];
        this.tweens.add({
            targets: myRings,
            rotation: -360,
            duration: 48000,
            repeat: -1,
        })
        this.hideAllRings = () => {
            myRings.forEach((ring) => ring.setVisible(false));
        };
        this.showRing = (n, x, y) => {
            myRings[n].setVisible(true);
            myRings[n].setPosition(x, y);
            myPawnRings[n].setScale(0.8);
        };

        const myPawns = [pawn_0_0, pawn_0_1, pawn_0_2, pawn_0_3];

        this.disableInteractiveMyPawns = () => {
            myPawns.forEach((pawn, i) => {
                pawn.disableInteractive()
                const nPosition = this.oGameManager.getGlobalPosition(0, i);
                nPosition < 76 && this.checkSamePosition(nPosition);
            });
        };
        myPawns.forEach((pawn, i) => {
            pawn.on('pointerdown', () => {
                this.reqMovePawn(i);
                console.log('reqMovePawn', i);
                this.hideAllRings();
                this.disableInteractiveMyPawns();
            });
        })

        this.aExits = [
            [], [],
            [exit_0, exit_2],
            [exit_0, exit_1, exit_2],
            [exit_0, exit_1, exit_2, exit_3]
        ]
        const aHighlighters = [highlighter_0, highlighter_1, highlighter_2, highlighter_3];
        this.aHighlighters = [
            [], [],
            [highlighter_0, highlighter_2],
            [highlighter_0, highlighter_1, highlighter_2],
            [highlighter_0, highlighter_1, highlighter_2, highlighter_3],
        ]
        this.tweens.add({ targets: aHighlighters, alpha: {   from: 1, to: 0 }, duration: 200, repeat: -1, ease: 'linear', yoyo: true, });

        this.aAllPawns = [
            [], [],
            [
                [pawn_0_0, pawn_0_1, pawn_0_2, pawn_0_3],
                [pawn_2_0, pawn_2_1, pawn_2_2, pawn_2_3],
            ],
            [
                [pawn_0_0, pawn_0_1, pawn_0_2, pawn_0_3],
                [pawn_1_0, pawn_1_1, pawn_1_2, pawn_1_3],
                [pawn_2_0, pawn_2_1, pawn_2_2, pawn_2_3],
            ],
            [
                [pawn_0_0, pawn_0_1, pawn_0_2, pawn_0_3],
                [pawn_1_0, pawn_1_1, pawn_1_2, pawn_1_3],
                [pawn_2_0, pawn_2_1, pawn_2_2, pawn_2_3],
                [pawn_3_0, pawn_3_1, pawn_3_2, pawn_3_3],
            ]
        ]
        this.aAllPawnRings = [
            [], [],
            [
                [pawn_ring_0_0, pawn_ring_0_1, pawn_ring_0_2, pawn_ring_0_3],
                [pawn_ring_2_0, pawn_ring_2_1, pawn_ring_2_2, pawn_ring_2_3],
            ],
            [
                [pawn_ring_0_0, pawn_ring_0_1, pawn_ring_0_2, pawn_ring_0_3],
                [pawn_ring_1_0, pawn_ring_1_1, pawn_ring_1_2, pawn_ring_1_3],
                [pawn_ring_2_0, pawn_ring_2_1, pawn_ring_2_2, pawn_ring_2_3],
            ],
            [
                [pawn_ring_0_0, pawn_ring_0_1, pawn_ring_0_2, pawn_ring_0_3],
                [pawn_ring_1_0, pawn_ring_1_1, pawn_ring_1_2, pawn_ring_1_3],
                [pawn_ring_2_0, pawn_ring_2_1, pawn_ring_2_2, pawn_ring_2_3],
                [pawn_ring_3_0, pawn_ring_3_1, pawn_ring_3_2, pawn_ring_3_3],
            ]
        ]
        mapBoard(this, this.container_path);
    }
    playerProfile() {
        const { x, y } = this.oGameManager.getPlayerProfileSpecs(0);
        this.oTournamentPlayerProfile = new TournamentPlayerProfile(this, x, y);
        this.container_player_profiles.add(this.oTournamentPlayerProfile);
    }
    networkLost() {
        this.container_network = this.add.container(0, 0);
        this.container_network.setVisible(false);
        const bg = this.add.rectangle(config.centerX, config.centerY, config.width, config.height, 0x000000, 0.5);
        bg.setInteractive().on('pointerdown', () => { });
        this.container_network.add(bg);
        const loader = this.add.image(config.centerX, config.centerY, assets.network_loader);
        this.container_network.add(loader);
        const wifi = this.add.image(config.centerX, config.centerY, assets.wifi_icon).setScale(0.9);
        this.container_network.add(wifi);
        this.tweens.add({
            targets: loader,
            angle: 360,
            duration: 800,
            repeat: -1,
        })
        this.tweens.add({
            targets: wifi,
            alpha: 0,
            yoyo: true,
            duration: 400,
            repeat: -1,
        })
    }
    messagePopup() {
        this.container_message = this.add.container(config.centerX, config.centerY).setVisible(false).setScale(0);

        const bg = this.add.rectangle(0, 0, config.width, config.height, 0x000000, 0.5);
        bg.setInteractive().on('pointerdown', () => { });
        this.container_message.add(bg);

        const popup_message = this.add.image(0, 0, assets.popup_bg);
        this.container_message.add(popup_message);

        const message = this.add.text(0, -50, 'Oops!', {
            fontSize: '42px', fontFamily: config.fontFamily1, color: '#ffffff', align: 'center'
        });
        message.setOrigin(0.5, 0.5);
        message.setWordWrapWidth(800, true);
        this.container_message.add(message);

        const btn_okay = this.add.image(0, 150, assets.btn_okay);
        this.container_message.add(btn_okay);
        btn_okay.setInteractive().on('pointerdown', () => this.oMessage.onConfirm());

        this.oMessage = { message: message, onConfirm: () => { } }
    }
    showPrompt({ message = '' }: { message?: string }) {
        const promptMessage = _.appendSuffix(message, 40)
        const length = promptMessage.length * 23;
        const container_prompt = this.add.container(540, 660);
        container_prompt.setScale(0);
        const popup_message = this.add.image(0, 0, assets.prompt_bg).setDisplaySize(length, 68 * 2);
        container_prompt.add(popup_message);
        const messageText = this.add.text(0, 0, promptMessage, {
            fontSize: 40, fontFamily: config.fontFamily1, color: '#ffffff', align: 'center'
        });
        messageText.setOrigin(0.5, 0.5);
        container_prompt.add(messageText);
        this.tweens.add({
            targets: container_prompt,
            scaleX: 1,
            scaleY: 1,
            duration: 300,
            ease: 'Elastic.easeOut',
            easeParams: [1.1, 0.9],
        })
        setTimeout(() => {
            container_prompt.destroy();
        }, 2000);
    }
    showMessage({ message, onConfirm = () => { } }: { message: string; onConfirm?: () => void }) {
        this.oMessage.message.setText(message);
        this.oMessage.onConfirm = onConfirm;
        this.container_message.setVisible(true);
        this.tweens.add({
            targets: this.container_message,
            scaleX: 1,
            scaleY: 1,
            duration: 300,
            ease: 'Elastic.easeOut',
            easeParams: [1.1, 0.9],
        })
    }
    hideMessage() {
        this.tweens.add({
            targets: this.container_message,
            scaleX: 0,
            scaleY: 0,
            duration: 150,
            ease: 'Power3',
            onComplete: () => {
                this.container_message.setVisible(false);
            }
        })
    }
    popScore(x: number, y: number, score = 0) {
        const scoreText = this.add.text(x, y, `+${score}`, {
            fontSize: '48px', fontFamily: config.fontFamily1, color: '#753d32', align: 'center'
        });
        scoreText.setOrigin(0.5, 0.5);
        const targetY = scoreText.y - 250;
        this.tweens.add({
            targets: scoreText,
            y: targetY,
            duration: 1500,
            alpha: 0.5,
            onComplete: () => {
                scoreText.destroy();
            }
        })
    }
    editorCreate() {
        this.nCurrentDiceColor = 0;

        this.container_path = this.add.container(0, 0);
        this.container_path.setVisible(false);
        this.container_game = this.add.container(0, 0);

        const game_bg = this.add.image(config.centerX, config.centerY, assets.game_bg);
        this.container_game.add(game_bg);
        this.board = this.add.image(config.centerX, config.centerY, assets.board).setScale(1.05);
        this.container_game.add(this.board);
        const lp_logo = this.add.image(this.board.x, this.board.y, 'lp_logo').setDisplaySize(85, 85);
        this.container_game.add(lp_logo);
        const start_1 = this.add.image(182, 1032, assets.star);
        this.container_game.add(start_1);
        const start_2 = this.add.image(468, 602, assets.star);
        this.container_game.add(start_2);
        const start_3 = this.add.image(898, 888, assets.star);
        this.container_game.add(start_3);
        const start_4 = this.add.image(612, 1319, assets.star);
        this.container_game.add(start_4);

        this.container_player_profiles = this.add.container(0, 0);
        this.container_moveable_ring = this.add.container(0, 0);
        this.container_particles = this.add.container(0, 0);
        this.container_game_timer = this.add.container(0, 0);
        this.container_game_timer.setVisible(false);
        this.container_pawn_rings = this.add.container(0, 0);
        this.container_pawns = this.add.container(0, 0);
        this.container_highligher = this.add.container(0, 0);
        this.container_exits = this.add.container(0, 0);
        this.container_score = this.add.container(0, 0);
        this.container_game.add(this.container_highligher);
        this.container_game.add(this.container_moveable_ring);
        this.container_game.add(this.container_particles);
        this.container_game.add(this.container_game_timer);
        this.container_game.add(this.container_pawn_rings);
        this.container_game.add(this.container_pawns);
        this.container_game.add(this.container_exits);
        this.container_game.add(this.container_score);
        this.container_match_making = this.add.container(0, 0);
        this.container_exit_prompt = this.add.container(0, 0);
        this.oScoreMoves = new ScoreMoves(this, config.centerX, 300);
        this.container_game.add(this.oScoreMoves);
        this.popup_game_leave = new PopupGameLeave(this, config.centerX, config.centerY);

        this.container_match_making.setVisible(false);
        this.container_game.setVisible(false);
        this.container_player_profiles.setVisible(false);


        this.globalValues();
        this.makeBoard();
        this.networkLost();
        this.messagePopup();

        this.container_victory = new Victory(this, config.centerX, config.centerY);
        this.oPrizePoolPopup = new PrizePoolPopup(this, config.centerX, config.centerY + 455);
    }
    getPawnScore(nPlayerIndex:number, nIndex:number) {
        return this.oGameManager.getPawnPosition(nPlayerIndex, nIndex);
    }
    getPawnPosition(nPlayer: number, nPawn: number, nPosition: number) {
        if (nPosition > 57) {
            nPosition = 57;
            console.log('%c POSITION OUT OF PATH', 'color: #CE375C', nPosition);
        }
        const nPath = mapPath[this.oGameManager.nMaxPlayer][nPlayer][nPawn][nPosition];
        const { x, y } = this.container_path?.getAt<Phaser.GameObjects.Image>(nPath);
        return { nPosition, x, y, nGlobalPosition: nPath };
    }
    getGlobalCoordinates(nPosition: number) {
        const { x, y } = this.container_path?.getAt<Phaser.GameObjects.Image>(nPosition);
        return { nPosition, x, y };
    }
    init({ sGameId, sUserToken, sRootUrl }: { sGameId: string; sUserToken: string; sRootUrl: string }) {
        this.sGameId = sGameId;
        this.sUserToken = sUserToken;
        this.sRootUrl = sRootUrl;
    }
    create() {
        this.add.image(config.centerX, config.centerY, 'logo');
        this.nOpponentIndex = 1;
        this.nPingCounter = 0;
        this.players = new Map();
        this.iUserId = '';
        this.nLastTurn = 0;
        this.oBoard = {eGameType:"",nDice:0,nBoardColor:0,aPlayer:[]};
        this.aColor = [];
        this.iGameId = this.sGameId;
        this.sHashToken = '';
        this.aPawns = [];
        this.aPawnRings = [];
        this.aHighlighters = [];
        this.tournamentId = localStorage.getItem('tournamentId');

        this.oGameManager = new GameManager(this);
        this.oSoundManager = new SoundManager(this);
        this.oSocketManager = new SocketManager(this, this.sGameId, this.sUserToken, this.sRootUrl);
        this.makeSpriteAnims();
        this.editorCreate();
        this.visibilityChangeHandler = () => this.throwBack();
        window.addEventListener('visibilitychange', this.visibilityChangeHandler);
        window.addEventListener('popstate', (event) => {
            this.throwBack();
        });
    }
    showAllPawnScore() {
        for (let i = 1; i < this.aPawns.length; i++) {
            const aPawn = this.aPawns[i];
            for (let j = 0; j < aPawn.length; j++) {
                const pawn = aPawn[j];
                this.showPawnScore(i, j, pawn);
            }
        }
    }
    showPawnScore(nPlayerIndex: number, nIndex: number, pawn: Phaser.GameObjects.Image) {
        const score = this.getPawnScore(nPlayerIndex, nIndex);
        pawn.disableInteractive();
        if (score > 1) {
            const colorCode = this.oGameManager.aColorCode[this.aColor[nPlayerIndex]];
            const colorCodeNumber = this.oGameManager.aColorCodeNumber[this.aColor[nPlayerIndex]];
            const container = this.add.container(pawn.x, pawn.y);
            container.setScale(0);
            const ellipse = this.add.ellipse(0, 0, 72, 72, 0xffffff, 1, 1).setStrokeStyle(5, colorCodeNumber);
            container.add(ellipse);
            const text = this.add.text(0, 0, `${score}`, {
                fontSize: 40, fontFamily: config.fontFamily1, color: colorCode, align: 'center', stroke: '#000000', strokeThickness: 4, fontStyle: 'bold'
            }).setOrigin(0.5, 0.5);
            container.add(text);
            this.container_score.add(container);
            this.tweens.add({ targets: container, scaleX: 1, scaleY: 1, y: pawn.y - 40, ease: 'Power1', duration: 150, })
            setTimeout(() => {
                if (this.game && this.scene) {
                    container.destroy();
                    pawn.setInteractive();
                }
            }, 2000);
        }
    }
    setPawns() {
        this.aPawns = this.aAllPawns[this.oGameManager.nMaxPlayer];
        this.aPawnRings = this.aAllPawnRings[this.oGameManager.nMaxPlayer];
        for (let i = 0; i < this.aPawns.length; i++) {
            const aPawn = this.aPawns[i];
            const aRing = this.aPawnRings[i];
            for (let j = 0; j < aPawn.length; j++) {
                const pawn = aPawn[j];
                const ring = aRing[j];
                pawn.setTexture(`pawn_${this.aColor[i]}`);
                pawn.setVisible(true);
                ring.setVisible(true);
                if (i != 0) {
                    pawn.setInteractive().on('pointerdown', () => this.showAllPawnScore());
                }
            }
        }
        for (let i = 0; i < this.aHighlighters[this.oGameManager.nMaxPlayer].length; i++) {
            const highlighter = this.aHighlighters[this.oGameManager.nMaxPlayer][i];
            highlighter.setTexture(`highlighter_${this.aColor[i]}`);
        }
    }
    setIsLoaded() {
        document.getElementById('snl-loader-sec')?.style.setProperty('display','none');
    }
    throwBack(goToLeaderBoard = false) {
        this.cleanup();
        if (this.tournamentId) {
            if (goToLeaderBoard) {
                this.game.registry.get('navigate')(`/ludo-tournament/${this.tournamentId}`, { leaderBoard: true });
            } else {
                this.game.registry.get('navigate')(`/ludo-tournament/${this.tournamentId}`);
            }
        } else {
            this.game.registry.get('navigate')('/ludo-tournament');
        }
        window.removeEventListener('visibilitychange', this.visibilityChangeHandler);
    }
    movePawn(nPlayerIndex: number, nIndex: number, nMove: number, nDestination: number) {
        const pawn = this.aPawns[nPlayerIndex][nIndex];
        const ring = this.aPawnRings[nPlayerIndex][nIndex];
        pawn.setScale(0.65);
        ring.setScale(0.65);
        const nStart = nDestination - nMove + 1;
        const nPrevious = this.oGameManager.getGlobalPosition(nPlayerIndex, nIndex);
        let delay = 0;
        for (let i = nStart; i <= nDestination; i++) {
            const path = this.getPawnPosition(nPlayerIndex, nIndex, i);
            this.tweens.add({
                targets: [pawn, ring],
                x: path.x,
                y: path.y,
                scaleX: {   from: 0.75, to: 0.65 },
                scaleY: {   from: 0.75, to: 0.65 },
                ease: i == 1 ? 'Linear' : 'Power1',
                duration: i == 1 ? 420 : (this.oGameManager.oSetting.nPawnMoveDelay - 155 || 180),
                delay: delay,
                onComplete: () => {
                    this.oGameManager.setPawnPosition(nPlayerIndex, nIndex, i);
                    this.oGameManager.setGlobalPosition(nPlayerIndex, nIndex, path.nGlobalPosition);
                    this.pawnParticles(path.x, path.y, nPlayerIndex);
                    this.oSoundManager.playSound(this.oSoundManager.pawn_sound, false);
                    if (i == nStart) {
                        this.checkSamePosition(nPrevious);
                    }
                    if (i == nDestination) {
                        this.oGameManager.setGlobalPosition(nPlayerIndex, nIndex, path.nGlobalPosition);
                        this.oGameManager.setPawnPosition(nPlayerIndex, nIndex, nDestination);
                        this.checkSamePosition(path.nGlobalPosition);
                        this.oGameManager.checkSafeHouse(nDestination);
                        if (nDestination == 57) {
                            this.oSoundManager.playSound(this.oSoundManager.win_pawn_sound, false)
                            this.showPrompt({ message: `You got an extra move & 10 Bonus Score!` });
                        };
                    } else {
                        this.container_pawns.bringToTop(pawn);
                    }
                }
            })
            delay += this.oGameManager.oSetting.nPawnMoveDelay - 155 || 180;
        }
    }
    pawnParticles(x: number|undefined, y: number|undefined, nPlayerIndex: number) {
        const nColor = this.aColor[nPlayerIndex];
        const particles = this.add.particles(x, y, `particle_${nColor}`, {
            scale: { start: 0.2, end: 1 },
            maxVelocityX: 0,
            maxVelocityY: 0,
            quantity: 1,
            lifespan: 250,
        });
        this.container_particles.add(particles);
        particles.explode();
    }
    sendToHome(nPlayerIndex: number, nIndex: number) {
        const pawn = this.aPawns[nPlayerIndex][nIndex];
        const ring = this.aPawnRings[nPlayerIndex][nIndex];
        pawn.setScale(0.65);
        pawn.disableInteractive();
        ring.setScale(0.65);
        const nStart = this.oGameManager.getPawnPosition(nPlayerIndex, nIndex) - 1;
        let delay = 0;
        this.oSoundManager.playSound(this.oSoundManager.kill_sound, false);
        const nPrevious = this.oGameManager.getGlobalPosition(nPlayerIndex, nIndex);
        this.popScore(pawn.x, pawn.y, this.getPawnScore(nPlayerIndex, nIndex));
        for (let i = nStart; i >= 1; i--) {
            const path = this.getPawnPosition(nPlayerIndex, nIndex, i);
            this.tweens.add({
                targets: [pawn, ring],
                x: path.x,
                y: path.y,
                duration: i === 0 ? 420 : 50,
                delay: delay,
                onComplete: () => {
                    this.container_pawns.bringToTop(pawn);
                    this.oGameManager.setPawnPosition(nPlayerIndex, nIndex, 1);
                    this.oGameManager.setGlobalPosition(nPlayerIndex, nIndex, path.nGlobalPosition);
                    this.checkSamePosition(nPrevious);
                    pawn.setScale(0.65);
                    ring.setScale(0.65);
                    if (i === 1) {
                        this.checkSamePosition(path.nGlobalPosition);
                    }
                }
            })
            delay += 50;
        }
    }
    checkSamePosition(position: number) {
        const aPawns = [];
        const aPlayerPawns = this.oGameManager.aGlobalPawns[this.oGameManager.nMaxPlayer];
        for (let i = 0; i < aPlayerPawns.length; i++) {
            const playerPawns = aPlayerPawns[i];
            for (let j = 0; j < playerPawns.length; j++) {
                const pawnPosition = playerPawns[j];
                if (pawnPosition === position) {
                    aPawns.push({ nPlayerIndex: i, nPawn: j, nPosition: position });
                }
            }
        }
        this.arrangePositions(aPawns);
    }
    arrangePositions(aPawns:{nPlayerIndex:number;nPawn:number;nPosition:number}[]) {
        const pawnCount = aPawns.length;
        for (let i = 0; i < pawnCount; i++) {
            const { nPlayerIndex, nPawn, nPosition } = aPawns[i];
            const isVertical = this.oGameManager.getAlignment(nPosition);
            const pawn = this.aPawns[nPlayerIndex][nPawn];
            const ring = this.aPawnRings[nPlayerIndex][nPawn];

            const { x, y } = this.getGlobalCoordinates(nPosition);
            const { x: offsetX, y: offsetY, scale } = this.oGameManager.getArrangeOffsets(pawnCount, i);
            let newX, newY;
            if (pawnCount <= 6) {
                newX = isVertical ? x + offsetX : x;
                newY = isVertical ? y : y + offsetY;
            } else {
                newX = isVertical ? x + offsetX : x + offsetY;
                newY = isVertical ? y + offsetY : y + offsetX;
            }
            const aFinalHome = [57, 63, 69, 75];
            const isHome = aFinalHome.includes(nPosition);
            pawn.setPosition(newX, newY);
            pawn.setScale(isHome ? 0.5 : scale);
            ring.setPosition(newX, newY);
            ring.setScale(isHome ? 0.5 : scale);
        }
        this.arrangeDepths();
    }
    arrangeDepths() {
        const pawnsOnBoard: Phaser.GameObjects.Image[] = [];
        this.aPawns.forEach((aPawns, nPlayerIndex) => {
            aPawns.forEach((pawn, nPawn) => {
                const nPosition = this.oGameManager.getPawnPosition(nPlayerIndex, nPawn);
                nPosition > 0 && pawnsOnBoard.push(pawn);
            })
        })
        pawnsOnBoard.sort((a, b) => (a.y === b.y) ? a.x - b.x : a.y - b.y);
        pawnsOnBoard.forEach((pawn, i) => this.container_pawns.moveTo(pawn, i));

        const ringsOnBoard: Phaser.GameObjects.Image[] = [];
        this.aPawnRings.forEach((aRings, nPlayerIndex) => {
            aRings.forEach((ring, nRing) => {
                const nPosition = this.oGameManager.getPawnPosition(nPlayerIndex, nRing);
                nPosition > 0 && ringsOnBoard.push(ring);
            })
        })
        ringsOnBoard.sort((a, b) => (a.y === b.y) ? a.x - b.x : a.y - b.y);
        ringsOnBoard.forEach((pawn, i) => this.container_pawn_rings.moveTo(pawn, i));
    }
    setGameData({ _id, aSafePosition, oSocketId, eBoardType, eGameType, iProtoId, iUserTurn, iRoomId, nDice, nBoardFee, nMaxPlayer = 4, nPrizePool = 0, oPrizePoolDistribution, oSetting, nAmountIn, nAmountOut, eState, nRepeatSix, nBoardColor, aParticipant, isExit, isValidLeave }: { _id: string; aSafePosition: number[]; oSocketId: string; eBoardType: string; eGameType: string; iProtoId: string; iUserTurn: string; iRoomId: string; nDice: number; nBoardFee: number; nMaxPlayer?: number; nPrizePool?: number; oPrizePoolDistribution: Record<string, number>; oSetting: GameSettings; nAmountIn: number; nAmountOut: number; eState: string; nRepeatSix: number; nBoardColor: number; aParticipant: GameParticipant[]; isExit: boolean; isValidLeave: boolean }) {
        console.log('%c eGameType nBoardColor', 'color: #E3B34C', eGameType, nBoardColor);
        window.parent.postMessage('Hello from iframe!', '*');
        this.setIsLoaded();
        this.oGameManager.nMaxPlayer = 4;
        this.oGameManager.nBoardFee = nBoardFee;
        this.oGameManager.oSetting = oSetting;
        this.txt_global_room_id.setText(`Room Code : ${iRoomId}`);
        const sGameMode = eGameType[0].toUpperCase() + eGameType.slice(1);
        // this.txt_game_type.setText(sGameMode);
        this.txt_prize_pool.setText(`${_.formatCurrency(nPrizePool)}`);
        this.oPrizePoolPopup.setPrizePool({ nPrizePool, nBoardFee, oPrizePoolDistribution });
        this.matchMakingScreen(this.oGameManager.nMaxPlayer, iRoomId, eGameType, nBoardFee);
        this.playerProfile();
        this.setMatchMakingContainer(eState, isExit);
        this.setParticipantData(aParticipant);
        if (aParticipant.length === this.oGameManager.nMaxPlayer) {
            this.setUserData();
            this.popup_game_leave.setVisible(false);
            eState !== 'playing' && this.setInitializeTimer(oSetting);
        } else {
            this.setBoardWaitingCounter(oSetting);
        }
    }
    setBoardWaitingCounter({ nMaxWaitingTime }: { nMaxWaitingTime: number }) {
        const shape = this.make.graphics();
        const mask = shape.createGeometryMask();
        this.back_timer.setMask(mask);
        const totalTime = nMaxWaitingTime || 30000;
        let remainingTime = totalTime;
        this.btn_exit.setVisible(true);
        this.back_timer.setVisible(true);

        const drawSlice = () => {
            const elapsedTime = totalTime - remainingTime;
            const progress = elapsedTime / totalTime;
            const startAngle = 270;
            const endAngle = startAngle - progress * 360;

            shape.clear();
            shape.slice(this.back_timer.x, this.back_timer.y, 110, Phaser.Math.DegToRad(startAngle), Phaser.Math.DegToRad(endAngle), false);
            shape.fillPath();
        };
        drawSlice();
        this.boardWaitingInterval = setInterval(() => {
            if (!this.game && !this.scene) {
                clearInterval(this.boardWaitingInterval);
                return;
            }
            remainingTime -= 100;
            if (remainingTime <= 0) {
                this.back_timer.setVisible(false);
                this.container_exit_prompt.setVisible(true);
                this.enableExit();
                clearInterval(this.boardWaitingInterval);
            } else {
                drawSlice();
            }
        }, 100);
    }
    setInitializeTimer({ nInitializeTimer }: { nInitializeTimer: number }) {
        this.boardWaitingInterval && clearInterval(this.boardWaitingInterval);
        let time = nInitializeTimer / 1000;
        const initializInterbal = setInterval(() => {
            if (this.game && this.scene) {
                this?.matchMaking?.txt_message?.setText(`Game will Start in ${time}s...`)
                time--;
                time < 0 && clearInterval(initializInterbal);
            }
        }, 1000);
    }
    setMatchMakingContainer(eState: string, isExit:boolean) {
        if (eState === 'waiting' || eState === 'initialized') {
            this.container_match_making.setVisible(true);
        }
        else if (eState === 'playing') {
            this.startGamePlay(isExit);
        }
        else if (eState === "finished") {
            console.log('%c GAME FINISHED', 'color: #64C3EB');
            this.throwBack();
        }
    }
    setBoardState({ eState, aParticipant, isExit }: { eState: string; aParticipant: GameParticipant[]; isExit: boolean }) {
        this.setMatchMakingContainer(eState, isExit);
        aParticipant?.forEach((participant) => {
            const { iUserId, sRootSocket } = participant;
            if (!this.players.has(iUserId)) {
                if (sRootSocket === this.oSocketManager.sRootSocket) {
                    this.mapUserData(iUserId, { ...participant, nPlayerIndex: 0 });
                    this.iUserId = iUserId;
                } else {
                    this.mapUserData(iUserId, { ...participant, nPlayerIndex: this.nOpponentIndex });
                    this.nOpponentIndex++;
                }
            }
        });
        this.setUserData();
        this.startGamePlay(isExit);
        this.btn_exit.setPosition(280, 100);
        this.oSoundManager.playSound(this.oSoundManager.game_start_sound, false);
    }
    setParticipantData(aParticipant:GameParticipant[]) {
        aParticipant?.forEach((participant) => {
            const { iUserId, sRootSocket } = participant;
            if (!this.players.has(iUserId)) {
                if (sRootSocket === this.oSocketManager.sRootSocket) {
                    this.mapUserData(iUserId, { ...participant, nPlayerIndex: 0 });
                    this.aColor = this.oGameManager.getColor(this.oBoard.nBoardColor);
                    this.board.setAngle(this.oGameManager.aBoardAngle[this.oBoard.nBoardColor]);
                    this.iUserId = iUserId;
                } else {
                    this.mapUserData(iUserId, { ...participant, nPlayerIndex: this.nOpponentIndex });
                    this.nOpponentIndex++;
                }
            }
            this.setMatchmakingScreen();
        });
    }
    mapUserData(iUserId:string, userData:GameParticipant) {
        this.players.set(iUserId, userData);
    };
    setMatchmakingScreen() {
        this.players.forEach((userData) => {
            const { nPlayerIndex, sUserName, sImage, eUserType } = userData;
            if (nPlayerIndex == 0) {
                this.oMatchMakingProfile.setProfile(nPlayerIndex, sUserName, sImage, eUserType);
            }
        })
    }
    setGameTimer({ nRemainingTime }: { nRemainingTime: number }) {
        if (nRemainingTime) {
            let totalSeconds = Math.round(nRemainingTime / 1000);
            let minutes = Math.floor(totalSeconds / 60);
            let seconds = totalSeconds % 60;
            const formatTime = (minutes: number, seconds: number) => {
                return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            };
            this.txt_game_timer.setText(formatTime(minutes, seconds));
            this.gameInterval && clearInterval(this.gameInterval);
            this.gameInterval = setInterval(() => {
                if (!this.game && !this.scene) {
                    clearInterval(this.gameInterval);
                    return;
                }
                seconds--;
                if (seconds < 0) {
                    minutes--;
                    seconds = 59;
                }
                this.txt_game_timer.setText(formatTime(minutes, seconds));
                if (minutes <= 0 && seconds <= 0) {
                    clearInterval(this.gameInterval);
                }
            }, 1000);
            this.container_game_timer.setVisible(true);
        }
    }
    setTieGameTimer({ nRemainingTime, message }: { nRemainingTime: number; message: string }) {
        // this.setGameTimer({ nRemainingTime });
        this.showMessage({
            message: message.message, onConfirm: () => {
                this.container_message.setVisible(false);
            }
        });
    }
    setUserJoined(oData: { iUserId: string; sRootSocket: string; eState: string; }) {
        if (!this.players.has(oData.iUserId)) {
            this.mapUserData(oData.iUserId, { ...oData, nPlayerIndex: this.nOpponentIndex })
            this.setMatchmakingScreen();
            this.nOpponentIndex++;
        }
        if (oData.sRootSocket == this.oSocketManager.sRootSocket) {
            this.iUserId = oData.iUserId;
        }
        if (this.players.size === this.oGameManager.nMaxPlayer) {
            if (oData.eState !== 'playing') {
                this.disableExitButton()
                this.setInitializeTimer(this.oGameManager.oSetting);
            };
        }
    }
    startGamePlay(isExit:boolean) {
        this.container_match_making.setVisible(false);
        this.container_game.setVisible(true);
        this.container_player_profiles.setVisible(true);
        this.btn_sound_on.setVisible(true);
        this.btn_exit.setPosition(280, 100)
        this.btn_exit.setTexture(assets.btn_exit_disabled);
        this.btn_exit.disableInteractive();
        this.btn_exit.setVisible(false);
        isExit ? this.enableExit() : this.disableExitButton();
    }
    setUserData() {
        this.setPawns();
        const playersArray = Array.from(this.players.values());
        playersArray.sort((a, b) => a.nSeat - b.nSeat);
        const myPlayerIndex = playersArray.findIndex(userData => userData.sRootSocket === this.oSocketManager.sRootSocket);
        const reorderedPlayers = [...playersArray.slice(myPlayerIndex), ...playersArray.slice(0, myPlayerIndex)];
        let playerIndex = 0;
        reorderedPlayers.forEach(userData => {
            const { iUserId, eState, aPawn, sUserName, nTurnMissed, nChips, aAutoMovePawn, sImage, nRank, nScore, nMoves, eUserType } = userData;
            if (userData.sRootSocket === this.oSocketManager.sRootSocket) {
                this.iUserId = iUserId;
            }
            userData.nPlayerIndex = playerIndex++;
            if (userData.nPlayerIndex == 0) {
                this.oTournamentPlayerProfile.setProfile(sUserName, sImage, nTurnMissed, nChips, this.aColor[userData.nPlayerIndex], nScore, nMoves, eUserType);
                this.oScoreMoves.setScore(nScore);
                this.oScoreMoves.setMoves(nMoves);
            }
            const aUserPawns = this.aPawns[userData.nPlayerIndex];
            const aUserRings = this.aPawnRings[userData.nPlayerIndex];
            if (eState === "left") {
                if (userData.nPlayerIndex == 0) {
                    this.oTournamentPlayerProfile.setVisible(false);
                }
                aUserPawns.forEach(pawn => pawn.setVisible(false));
                aUserRings.forEach(ring => ring.setVisible(false));
                const nColor = this.aColor[userData.nPlayerIndex];
                const exit = this.aExits[this.oGameManager.nMaxPlayer][userData.nPlayerIndex];
                exit.setTexture(`exit_${nColor}`);
                exit.setVisible(true);
            } else {
                if (eState === 'winner') {
                    this.setWinner({ iUserId, nRank })
                }
                aPawn.forEach((nPawn: number, index: number) => {
                    const path = this.getPawnPosition(userData.nPlayerIndex, index, nPawn);
                    this.oGameManager.setGlobalPosition(userData.nPlayerIndex, index, path.nGlobalPosition);
                    this.oGameManager.setPawnPosition(userData.nPlayerIndex, index, path.nPosition);
                    aUserPawns[index].setPosition(path.x, path.y);
                    aUserPawns[index].setScale(0.65);
                    aUserRings[index].setPosition(path.x, path.y);
                    aUserRings[index].setScale(0.65);
                    nPawn > 0 && this.checkSamePosition(path.nGlobalPosition);
                    userData.nPlayerIndex != 0 && this.showPawnScore(userData.nPlayerIndex, index, aUserPawns[index]);
                });
            }
            this.players.set(iUserId, userData);
        });
    }
    setMoveablePawns(nPlayerIndex: number, aMovablePawns:number[]) {
        console.log('aMovablePawns', aMovablePawns);
        const aPawns = this.aPawns[nPlayerIndex];
        aMovablePawns.forEach((nPawn:number) => {
            const pawn = aPawns[nPawn];
            pawn.setInteractive();
            pawn.setScale(0.65);
            // this.container_pawns.bringToTop(pawn);
            this.showRing(nPawn, pawn.x, pawn.y);
        });
    }
    setRollDice({ iUserTurn, nDice, aMovablePawns, bTurnMissed, bAutoMove, sHashToken, nMoves }: { iUserTurn: string; nDice: number; aMovablePawns: number[]; bTurnMissed: boolean; bAutoMove: boolean; sHashToken: string; nMoves: number }) {
        this.sHashToken = sHashToken;
        const userData = this.players.get(iUserTurn);
        const { nPlayerIndex } = userData;
        if (nPlayerIndex == 0) {
            this.oTournamentPlayerProfile.rollDice(nDice, nPlayerIndex, bTurnMissed);
            this.oScoreMoves.setMoves(nMoves);
        }
        this.oSoundManager.playSound(this.oSoundManager.dice_sound, false);
        if (!bAutoMove && iUserTurn === this.iUserId && !bTurnMissed) {
            setTimeout(() => this.setMoveablePawns(nPlayerIndex, aMovablePawns), 400);
        }
    }
    resetTurnTimer() {
        if (this.nLastTurn == 0) {
            this.oTournamentPlayerProfile.resetTurnTimer();
        }
        this.aHighlighters[this.oGameManager.nMaxPlayer][this.nLastTurn].setVisible(false);
    }
    setPlayerTurn({ aMovablePawns, iUserId, ttl, nTotalTurnTime, bDiceRolled, sHashToken }: { aMovablePawns: number[]; iUserId: string; ttl: number; nTotalTurnTime: number; bDiceRolled: boolean; sHashToken: string }, { aParticipant }: { aParticipant: GameParticipant[] }) {
        setTimeout(() => { this.syncPawns(aParticipant); }, 100);
        this.sHashToken = sHashToken;
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        this.resetTurnTimer();
        this.nLastTurn = nPlayerIndex;
        this.aHighlighters[this.oGameManager.nMaxPlayer][nPlayerIndex].setVisible(true);
        if (nPlayerIndex == 0) {
            this.oTournamentPlayerProfile.resTurnTimer(ttl, nTotalTurnTime, nPlayerIndex);
        }
        if (iUserId == this.iUserId && !bDiceRolled) {
            if (nPlayerIndex == 0) {
                this.oTournamentPlayerProfile.setInteractiveDice();
            }
        }
        if (bDiceRolled && aMovablePawns) {
            setTimeout(() => this.setMoveablePawns(nPlayerIndex, aMovablePawns), 110);
        }
        if (this.oBoard.nDice && iUserId === this.iUserId && bDiceRolled) {
            if (nPlayerIndex == 0) {
                this.oTournamentPlayerProfile.setDiceValue(this.oBoard.nDice);
            }
        }
    }
    setTurnMissed({ nTurnMissed, iUserId, nMaxTurnMissAllowed }: { nTurnMissed: number; iUserId: string; nMaxTurnMissAllowed: number }) {
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        if (nPlayerIndex == 0) {
            this.oTournamentPlayerProfile.setTurnMissed(nTurnMissed, nMaxTurnMissAllowed);
        }
    }
    setMovePawn({ iUserId, isExit, nIndex, nMove, nDestination, nScore, nMoves }: { iUserId: string; isExit: boolean; nIndex: number; nMove: number; nDestination: number; nScore: number; nMoves: number }) {
        this.resetTurnTimer();
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        this.hideAllRings();
        this.disableInteractiveMyPawns();
        this.movePawn(nPlayerIndex, nIndex, nMove, nDestination);
        if (nPlayerIndex == 0) {
            this.oScoreMoves.setScore(nScore);
            this.oScoreMoves.setMoves(nMoves);
        }
        isExit ? this.enableExit() : this.disableExitButton();
    }
    setSendToHome({ iUserId, nIndex, nScore, nScoreInc, nKillerScore, iKillerId }: { iUserId: string; nIndex: number; nScore: number; nScoreInc: number; nKillerScore: number; iKillerId: string }) {
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        const killerData = this.players.get(iKillerId);
        const { nPlayerIndex: nKillerIndex } = killerData;
        this.sendToHome(nPlayerIndex, nIndex);
        this.showPrompt({ message: `You got an extra move!` });
        if (nKillerIndex == 0) {
            this.oScoreMoves.setScore(nKillerScore);
        }
    }
    syncPawns(aParticipant:GameParticipant[]) {
        console.log('%csync paws', 'color: #64C3EB');
        aParticipant?.forEach((participant) => {
            const { iUserId, aPawn, eState } = participant;
            if (eState != 'left') {
                const userData = this.players.get(iUserId);
                const { nPlayerIndex } = userData;
                const aUserPawns = this.aPawns[nPlayerIndex];
                const aUserRings = this.aPawnRings[nPlayerIndex];
                aPawn.forEach((nPawn: number, index: number) => {
                    const path = this.getPawnPosition(nPlayerIndex, index, nPawn);
                    this.oGameManager.setGlobalPosition(nPlayerIndex, index, path.nGlobalPosition);
                    this.oGameManager.setPawnPosition(nPlayerIndex, index, path.nPosition);
                    aUserPawns[index].setPosition(path.x, path.y);
                    aUserPawns[index].setScale(0.65);
                    aUserRings[index].setPosition(path.x, path.y);
                    aUserRings[index].setScale(0.65);
                    nPawn > 0 && this.checkSamePosition(path.nGlobalPosition);
                });
            }
        });
    }
    async setVictoryScreen({ aParticipant }: { aParticipant: GameParticipant[] }) {
        const myUserData = await aParticipant.find((participant) => participant.iUserId === this.iUserId);
        this.syncPawns(aParticipant);
        this.hideAllRings();
        this.disableInteractiveMyPawns();
        this.resetTurnTimer();
        this.container_victory.set(myUserData);
        setTimeout(() => {
            this.popup_game_leave.closeLeavePopup();
            this.oPrizePoolPopup.close();
            this.container_victory.open();
            this.btn_exit.setVisible(false);
        }, 500);
    }
    setWinner({ iUserId, nRank }: { iUserId: string; nRank: number }) {
        setTimeout(() => {
            const userData = this.players.get(iUserId);
            const { nPlayerIndex } = userData;
            const { x, y } = this.aExits[this.oGameManager.nMaxPlayer][nPlayerIndex];
            const crown = this.add.image(x, y, assets.crown_1).setScale(0.6);
            const txt_rank = this.add.text(x, y + 50, String(nRank), { fontSize: 120, fontFamily: config.fontFamily4, color: '#000000', align: 'center', fontStyle: 'bold' }).setOrigin(0.5);
            this.container_game.add(crown);
            this.container_game.add(txt_rank);
        }, 800);
    }
    setPlayerLeft({ iUserId, sReason }: { iUserId: string; sReason: string }) {
        iUserId == this.iUserId && this.throwBack();
        if (this.players) {
            const { nPlayerIndex } = this.players.get(iUserId);
            const aUserPawns = this.aPawns[nPlayerIndex];
            const aUserRings = this.aPawnRings[nPlayerIndex];
            if (nPlayerIndex == 0) {
                this.oTournamentPlayerProfile.setVisible(false);
            }
            aUserPawns?.forEach((pawn, i) => {
                const ring = aUserRings[i];
                this.oGameManager.setPawnPosition(nPlayerIndex, i, 0);
                const nHome = this.oGameManager.getHome(nPlayerIndex, i);
                this.oGameManager.setGlobalPosition(nPlayerIndex, i, nHome);
                const { x, y } = this.getGlobalCoordinates(nHome);
                pawn.setPosition(x, y);
                pawn.setVisible(false);
                ring.setPosition(x, y);
                ring.setVisible(false);
            });
            const exit = this.aExits[this.oGameManager.nMaxPlayer][nPlayerIndex];
            const nColor = this.aColor[nPlayerIndex];
            exit.setTexture(`exit_${nColor}`);
            exit.setVisible(true);
        }
    }
    setKickOut({ message }: { message: string }) {
        this.showMessage({ message: message.message, onConfirm: () => this.throwBack() });
    }
    setPing(pingTime: number) {
        this.wifi.set(pingTime);
        pingTime >= 300 ? this.nPingCounter++ : this.nPingCounter = 0;
        if (this.nPingCounter >= 3) {
            console.log('%c Ping Counter Out of Range', 'color: #E3B34C', this.nPingCounter);
            this.showNetworkLost();
            setTimeout(() => window.location.reload(), 2000);
        }
    }
    showNetworkLost() {
        this.container_network.setVisible(true);
    }
    cleanup() {
        const highestTimeoutId = setTimeout(";");
        for (let i = 0; i < highestTimeoutId; i++) {
            clearTimeout(i);
        }
        const highestIntervalId = setInterval(";");
        for (let i = 0; i < highestIntervalId; i++) {
            clearInterval(i);
        }

        this.oSocketManager?.socket?.disconnect();
        // Destroy all children in all groups
        this.children.each((child) => {
            if (child && child.destroy) {
                child.destroy();
            }
        });
        // Remove all timers
        this.time.removeAllEvents();
        // Remove all tweens
        this.tweens.killAll();
        console.log('%cCLEANUP', 'font-weight: bold; font-size: 12px');
    }
}