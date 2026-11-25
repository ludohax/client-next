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
import PlayerProfile from '../prefabs/PlayerProfile';
import ResultScreen from '../prefabs/ResultScreen';
import MatchMaking from '../prefabs/MatchMaking';
import Popup from '../prefabs/Popup';
import TwoPlayerProfile from '../prefabs/TwoPlayerProfile';
import Wifi from '../prefabs/Wifi';
import InfoPopup from '../prefabs/InfoPopup';

export default class Level extends Phaser.Scene {
    declare aPlayerProfiles:PlayerProfile[];
    declare aMatchMakingProfiles: ReturnType<MatchMaking['setProfileData']>;
    declare oBoard:BoardState;
    aColor:number[] = [];
    declare aPawns: Phaser.GameObjects.Image[][];
    declare aPawnRings: Phaser.GameObjects.Image[][];

    declare diceRollDuration: number;
    declare txt_global_room_id: Phaser.GameObjects.Text;
    declare txt_game_type: Phaser.GameObjects.Text;
    declare wifi: Wifi;
    declare txt_game_version: Phaser.GameObjects.Text;
    declare back_timer: Phaser.GameObjects.Image;
    declare btn_exit: Phaser.GameObjects.Image;
    declare txt_game_timer: Phaser.GameObjects.Text;
    declare hideAllRings: () => void;
    declare showRing: (n: any, x: any, y: any) => void;
    declare disableInteractiveMyPawns: () => void;
    declare aExits: Phaser.GameObjects.Image[][];
    declare aHighlighters: Phaser.GameObjects.Image[][];
    declare aCrossPath: Phaser.GameObjects.Image[][];
    declare aAllPawns: Phaser.GameObjects.Image[][][];
    declare aAllPawnRings: Phaser.GameObjects.Image[][][];
    declare twoPlayerProfile: TwoPlayerProfile;
    declare container_network: Phaser.GameObjects.Container;
    declare container_path: Phaser.GameObjects.Container;
    declare container_game: Phaser.GameObjects.Container;
    declare container_board: Phaser.GameObjects.Container;
    declare board: Phaser.GameObjects.Image;
    declare container_player_profiles: Phaser.GameObjects.Container;
    declare container_moveable_ring: Phaser.GameObjects.Container;
    declare container_particles: Phaser.GameObjects.Container;
    declare container_game_timer: Phaser.GameObjects.Container;
    declare container_pawn_rings: Phaser.GameObjects.Container;
    declare container_pawns: Phaser.GameObjects.Container;
    declare container_highligher: Phaser.GameObjects.Container;
    declare container_exits: Phaser.GameObjects.Container;
    declare container_cross_path: Phaser.GameObjects.Container;
    declare matchMaking: MatchMaking;
    declare container_exit_prompt: Phaser.GameObjects.Container;
    declare popup: Popup;
    declare result: ResultScreen;
    declare infoPopup: InfoPopup;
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

        this.txt_game_type = this.add.text(config.centerX, 30, '', { ...style, align: 'center' });
        this.txt_game_type.setOrigin(0.5, 0.5);

        this.wifi = new Wifi(this, config.centerX, 120);
        this.container_game.add(this.wifi);

        this.txt_game_version = this.add.text(config.width - 20, 30, `v${config.version}`, { ...style, align: 'right' });
        this.txt_game_version.setOrigin(1, 0.5);

        const btn_sound = this.add.image(config.width - 120, 120, assets.btn_sound_on).setScale(0.86);
        this.container_game.add(btn_sound);
        btn_sound.setInteractive().on('pointerdown', () => {
            this.oSoundManager.playSound(this.oSoundManager.btn_sound, false);
            if (this.oSoundManager.isSoundOn) {
                this.oSoundManager.isSoundOn = false;
                btn_sound.setTexture(assets.btn_sound_off);
            } else {
                this.oSoundManager.isSoundOn = true;
                btn_sound.setTexture(assets.btn_sound_on);
            }
        });

        this.back_timer = this.add.image(112, 241, assets.back_timer).setScale(0.6).setVisible(false);
        this.btn_exit = this.add.image(110, 240, assets.btn_exit_disabled).setScale(0.6).setVisible(false);
        this.btn_exit.on('pointerdown', () => {
            this.oSoundManager?.playSound(this.oSoundManager.btn_sound, false);
            this.popup.open({
                confirm: true,
                title: 'QUIT GAME?',
                message: 'Your opponent will win if you quit!',
                onConfirm: () => {
                    this.reqLeave();
                }
            });
        });

        const btn_back = this.add.image(120, 120, assets.btn_back).setScale(0.6);
        btn_back.setInteractive().on('pointerdown', () => {
            this.throwBack();
        })
        this.container_game.add(btn_back);

        const game_timer_bg = this.add.image(config.centerX, 135, assets.game_timer_bg);
        this.container_game_timer.add(game_timer_bg);
        this.txt_game_timer = this.add.text(game_timer_bg.x, game_timer_bg.y, '00:00', { ...style, color: '#ffffff', fontSize: '42px', align: 'center' }).setOrigin(0.5, 0.5);
        this.container_game_timer.add(this.txt_game_timer);
    }
    exitPrompt() {
        const exit_prompt = this.add.image(240 - config.centerX, 130 - config.centerY, assets.prompt_info).setScale(1);
        this.container_exit_prompt.add(exit_prompt);
        const txt_exit = this.add.text(exit_prompt.x - 5, exit_prompt.y - 15, 'You can exit the game by clicking\non this button if another player\ndoes not join within 30 seconds.', {
            fontSize: '22px', fontFamily: config.fontFamily4, color: '#ffffff', align: 'center'
        }).setOrigin(0.5);
        this.container_exit_prompt.add(txt_exit);
        this.container_exit_prompt.setVisible(false);
        this.matchMaking.add(this.container_exit_prompt);
    }
    enableExit() {
        this.btn_exit.setVisible(true);
        this.btn_exit.setInteractive();
        this.btn_exit.setTexture(assets.btn_exit);
    }
    disableExit() {
        this.container_exit_prompt.setVisible(false);
        this.back_timer.setVisible(false);
        this.btn_exit.setVisible(false);
        this.btn_exit.disableInteractive();
        this.btn_exit.setTexture(assets.btn_exit_disabled);
    }
    makeBoard() {
        const pawn_0_0 = this.add.image(147, 1354, "pawn_1").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_0_0);

        const pawn_0_1 = this.add.image(147, 1211, "pawn_1").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_0_1);

        const pawn_0_2 = this.add.image(290, 1210, "pawn_1").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_0_2);

        const pawn_0_3 = this.add.image(290, 1354, "pawn_1").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_0_3);

        const pawn_1_0 = this.add.image(147, 709, "pawn_2").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_1_0);

        const pawn_1_1 = this.add.image(147, 565, "pawn_2").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_1_1);

        const pawn_1_2 = this.add.image(290, 565, "pawn_2").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_1_2);

        const pawn_1_3 = this.add.image(290, 709, "pawn_2").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_1_3);

        const pawn_2_0 = this.add.image(790, 709, "pawn_3").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_2_0);

        const pawn_2_1 = this.add.image(790, 565, "pawn_3").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_2_1);

        const pawn_2_2 = this.add.image(934, 565, "pawn_3").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_2_2);

        const pawn_2_3 = this.add.image(934, 709, "pawn_3").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_2_3);

        const pawn_3_0 = this.add.image(790, 1354, "pawn_0").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_3_0);

        const pawn_3_1 = this.add.image(790, 1210, "pawn_0").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_3_1);

        const pawn_3_2 = this.add.image(934, 1210, "pawn_0").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_3_2);

        const pawn_3_3 = this.add.image(934, 1354, "pawn_0").setOrigin(0.465, 0.93).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawns.add(pawn_3_3);

        const pawn_ring_0_0 = this.add.image(pawn_0_0.x, pawn_0_0.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_0_0);

        const pawn_ring_0_1 = this.add.image(pawn_0_1.x, pawn_0_1.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_0_1);

        const pawn_ring_0_2 = this.add.image(pawn_0_2.x, pawn_0_2.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_0_2);

        const pawn_ring_0_3 = this.add.image(pawn_0_3.x, pawn_0_3.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_0_3);

        const pawn_ring_1_0 = this.add.image(pawn_1_0.x, pawn_1_0.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_1_0);

        const pawn_ring_1_1 = this.add.image(pawn_1_1.x, pawn_1_1.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_1_1);

        const pawn_ring_1_2 = this.add.image(pawn_1_2.x, pawn_1_2.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_1_2);

        const pawn_ring_1_3 = this.add.image(pawn_1_3.x, pawn_1_3.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_1_3);

        const pawn_ring_2_0 = this.add.image(pawn_2_0.x, pawn_2_0.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_2_0);

        const pawn_ring_2_1 = this.add.image(pawn_2_1.x, pawn_2_1.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_2_1);

        const pawn_ring_2_2 = this.add.image(pawn_2_2.x, pawn_2_2.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_2_2);

        const pawn_ring_2_3 = this.add.image(pawn_2_3.x, pawn_2_3.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_2_3);

        const pawn_ring_3_0 = this.add.image(pawn_3_0.x, pawn_3_0.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_3_0);

        const pawn_ring_3_1 = this.add.image(pawn_3_1.x, pawn_3_1.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_3_1);

        const pawn_ring_3_2 = this.add.image(pawn_3_2.x, pawn_3_2.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_3_2);

        const pawn_ring_3_3 = this.add.image(pawn_3_3.x, pawn_3_3.y, assets.pawn_ring).setVisible(false).setScale(this.oGameManager.nPawnScale);
        this.container_pawn_rings.add(pawn_ring_3_3);

        const moveable_ring_0 = this.add.sprite(118, 1323, assets.moveable_ring, 0).setVisible(false).setScale(0.7);
        this.container_moveable_ring.add(moveable_ring_0);

        const moveable_ring_1 = this.add.sprite(193, 1261, assets.moveable_ring, 0).setVisible(false).setScale(0.7);
        this.container_moveable_ring.add(moveable_ring_1);

        const moveable_ring_2 = this.add.sprite(267, 1323, assets.moveable_ring, 0).setVisible(false).setScale(0.7);
        this.container_moveable_ring.add(moveable_ring_2);

        const moveable_ring_3 = this.add.sprite(193, 1377, assets.moveable_ring, 0).setVisible(false).setScale(0.7);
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

        const cross_path_0 = this.add.image(541, 1390, assets.cross).setVisible(false);
        this.container_cross_path.add(cross_path_0);
        const cross_path_1 = this.add.image(111, 959, assets.cross).setVisible(false);
        this.container_cross_path.add(cross_path_1);
        const cross_path_2 = this.add.image(541, 530, assets.cross).setVisible(false);
        this.container_cross_path.add(cross_path_2);
        const cross_path_3 = this.add.image(969, 959, assets.cross).setVisible(false);
        this.container_cross_path.add(cross_path_3);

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
        this.aCrossPath = [
            [], [],
            [cross_path_0, cross_path_2],
            [cross_path_0, cross_path_1, cross_path_2],
            [cross_path_0, cross_path_1, cross_path_2, cross_path_3],
        ];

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
    playerProfile(nMaxPlayer: number) {
        this.aPlayerProfiles = [];
        if (nMaxPlayer === 2) {
            this.twoPlayerProfile = new TwoPlayerProfile(this, config.centerX, 1810);
            this.container_player_profiles.add(this.twoPlayerProfile);
        } else {
            for (let i = 0; i < nMaxPlayer; i++) {
                const { x, y, isRight, isUp } = this.oGameManager.getPlayerProfileSpecs(i);
                const playerProfile = new PlayerProfile(this, x, y, isRight, isUp);
                this.aPlayerProfiles.push(playerProfile);
                this.container_player_profiles.add(playerProfile);
            }
        }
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
    editorCreate() {
        //* Path Container
        this.container_path = this.add.container(0, 0);
        this.container_path.setVisible(false);

        //* Game Container
        this.container_game = this.add.container(0, 0);
        const game_bg = this.add.image(config.centerX, config.centerY, assets.game_bg);
        this.container_game.add(game_bg);

        //* Board Container
        this.container_board = this.add.container(0, 0);
        this.container_game.add(this.container_board);

        //* Board UI Creation
        this.board = this.add.image(config.centerX, config.centerY, assets.board).setScale(1.05);
        this.container_board.add(this.board);
        const lp_logo = this.add.image(this.board.x, this.board.y, assets.lp_logo).setDisplaySize(85, 85);
        this.container_board.add(lp_logo);
        const start_1 = this.add.image(182, 1032, assets.star);
        this.container_board.add(start_1);
        const start_2 = this.add.image(468, 602, assets.star);
        this.container_board.add(start_2);
        const start_3 = this.add.image(898, 888, assets.star);
        this.container_board.add(start_3);
        const start_4 = this.add.image(612, 1319, assets.star);
        this.container_board.add(start_4);

        //* All Game Containers
        this.container_player_profiles = this.add.container(0, 0);
        this.container_moveable_ring = this.add.container(0, 0);
        this.container_particles = this.add.container(0, 0);
        this.container_game_timer = this.add.container(0, 0);
        this.container_game_timer.setVisible(false);
        this.container_pawn_rings = this.add.container(0, 0);
        this.container_pawns = this.add.container(0, 0);
        this.container_highligher = this.add.container(0, 0);
        this.container_exits = this.add.container(0, 0);
        this.container_cross_path = this.add.container(0, 0);
        this.container_board.add(this.container_highligher);
        this.container_board.add(this.container_moveable_ring);
        this.container_board.add(this.container_particles);
        this.container_game.add(this.container_game_timer);
        this.container_board.add(this.container_pawn_rings);
        this.container_board.add(this.container_pawns);
        this.container_board.add(this.container_exits);
        this.container_board.add(this.container_cross_path);
        this.matchMaking = new MatchMaking(this, config.centerX, config.centerY).setVisible(false);
        this.container_exit_prompt = this.add.container(0, 0);
        this.exitPrompt();
        this.container_game.setVisible(false);
        this.container_player_profiles.setVisible(false);

        this.globalValues();
        this.makeBoard();
        this.networkLost();
        this.popup = new Popup(this, config.centerX, config.centerY);
        this.result = new ResultScreen(this, config.centerX, config.centerY);
        this.infoPopup = new InfoPopup(this, config.centerX, config.centerY);
    }
    getPawnPosition(nPlayer: number, nPawn: number, nPosition: number) {
        if (nPosition != -1) {
            if (nPosition > 57) {
                nPosition = 57;
                console.log('%c POSITION OUT OF PATH', 'color: #CE375C', nPosition);
            }
            const nPath = mapPath[this.oGameManager.nMaxPlayer][nPlayer][nPawn][nPosition];
            const { x, y } = this.container_path?.getAt<Phaser.GameObjects.Image>(nPath);
            return { nPosition, x, y, nGlobalPosition: nPath };
        } else {
            const ghost = this.oGameManager.getGhostPosition(nPlayer);
            const { x, y } = this.container_path?.getAt<Phaser.GameObjects.Image>(ghost);
            return { nPosition: -1, x, y, nGlobalPosition: ghost };
        }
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
        this.aCrossPath = [];

        this.oGameManager = new GameManager(this);
        this.oSoundManager = new SoundManager(this);
        this.oSocketManager = new SocketManager(this, this.sGameId, this.sUserToken, this.sRootUrl);
        this.makeSpriteAnims();
        this.editorCreate();
        if (!this.sGameId || !this.sUserToken || !this.sRootUrl) {
            this?.popup?.open({ confirm: false, title: 'Error!', message: 'Unable to connect the server!', onConfirm: () => { this.throwBack(); } });
            return;
        }
        this.visibilityChangeHandler = () => this.throwBack();
        window.addEventListener('visibilitychange', this.visibilityChangeHandler);
        window.addEventListener('popstate', this.visibilityChangeHandler);
    }
    set3PlayerBoard(aParticipant:GameParticipant[]) {
        const myPlayer = aParticipant.find((player) => player.sRootSocket == this.oSocketManager.sRootSocket);
        const nSeat = myPlayer.nSeat;
        if (nSeat == 1) {
            mapPath[3][2] = mapPath[4][3]
            this.aAllPawns[3][2] = this.aAllPawns[4][3]
            this.aAllPawnRings[3][2] = this.aAllPawnRings[4][3]
            this.aHighlighters[3][2] = this.aHighlighters[4][3]
            this.aExits[3][2] = this.aExits[4][3]
            this.aCrossPath[3][2] = this.aCrossPath[4][3]
            this.oGameManager.aGlobalPawns[3][2] = this.oGameManager.aGlobalPawns[4][3]
            this.oGameManager.aHomes[3][2] = this.oGameManager.aHomes[4][3]
            this.oGameManager.aPlayerProfile[3][2] = this.oGameManager.aPlayerProfile[4][3]
            this.oGameManager.aColor[3][0][2] = this.oGameManager.aColor[4][0][3]
            this.oGameManager.aColor[3][1][2] = this.oGameManager.aColor[4][1][3]
            this.oGameManager.aColor[3][2][2] = this.oGameManager.aColor[4][2][3]
            this.oGameManager.aColor[3][3][2] = this.oGameManager.aColor[4][3][3]
            this.oGameManager.aGhost[3][2] = this.oGameManager.aGhost[4][3]
        }
        if (nSeat == 2) {
            mapPath[3][1] = mapPath[4][2]
            mapPath[3][2] = mapPath[4][3]
            this.aAllPawns[3][1] = this.aAllPawns[4][2]
            this.aAllPawns[3][2] = this.aAllPawns[4][3]
            this.aAllPawnRings[3][1] = this.aAllPawnRings[4][2]
            this.aAllPawnRings[3][2] = this.aAllPawnRings[4][3]
            this.aHighlighters[3][1] = this.aHighlighters[4][2]
            this.aHighlighters[3][2] = this.aHighlighters[4][3]
            this.aExits[3][1] = this.aExits[4][2]
            this.aExits[3][2] = this.aExits[4][3]
            this.aCrossPath[3][1] = this.aCrossPath[4][2]
            this.aCrossPath[3][2] = this.aCrossPath[4][3]
            this.oGameManager.aGlobalPawns[3][1] = this.oGameManager.aGlobalPawns[4][2]
            this.oGameManager.aGlobalPawns[3][2] = this.oGameManager.aGlobalPawns[4][3]
            this.oGameManager.aHomes[3][1] = this.oGameManager.aHomes[4][2]
            this.oGameManager.aHomes[3][2] = this.oGameManager.aHomes[4][3]
            this.oGameManager.aPlayerProfile[3][1] = this.oGameManager.aPlayerProfile[4][2]
            this.oGameManager.aPlayerProfile[3][2] = this.oGameManager.aPlayerProfile[4][3]
            this.oGameManager.aColor[3][0][1] = this.oGameManager.aColor[4][0][2]
            this.oGameManager.aColor[3][1][1] = this.oGameManager.aColor[4][1][2]
            this.oGameManager.aColor[3][2][1] = this.oGameManager.aColor[4][2][2]
            this.oGameManager.aColor[3][3][1] = this.oGameManager.aColor[4][3][2]
            this.oGameManager.aColor[3][0][2] = this.oGameManager.aColor[4][0][3]
            this.oGameManager.aColor[3][1][2] = this.oGameManager.aColor[4][1][3]
            this.oGameManager.aColor[3][2][2] = this.oGameManager.aColor[4][2][3]
            this.oGameManager.aColor[3][3][2] = this.oGameManager.aColor[4][3][3]
            this.oGameManager.aGhost[3][1] = this.oGameManager.aGhost[4][2]
            this.oGameManager.aGhost[3][2] = this.oGameManager.aGhost[4][3]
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
            }
        }
        for (let i = 0; i < this.aHighlighters[this.oGameManager.nMaxPlayer].length; i++) {
            const highlighter = this.aHighlighters[this.oGameManager.nMaxPlayer][i];
            highlighter.setTexture(`highlighter_${this.aColor[i]}`);
        }
    }
    hideLoader() {
        document.getElementById('snl-loader-sec')?.style.setProperty('display','none');
    }
    throwBack() {
        this.cleanup();
        window.removeEventListener('popstate', this.visibilityChangeHandler);
        window.removeEventListener('visibilitychange', this.visibilityChangeHandler);
        if (this.oBoard.eGameType === 'singleToken') {
            this.game.registry.get('navigate')('/1-token');
        } else {
            this.game.registry.get('navigate')('/web-manual');
        }
    }
    movePawn(nPlayerIndex: number, nIndex: number, nMove: number, nDestination: number) {
        const pawn = this.aPawns[nPlayerIndex][nIndex];
        const ring = this.aPawnRings[nPlayerIndex][nIndex];
        pawn.setScale(this.oGameManager.nPawnScale);
        ring.setScale(this.oGameManager.nPawnScale);
        const nStart = nDestination - nMove + 1;
        const nPrevious = this.oGameManager.getGlobalPosition(nPlayerIndex, nIndex);
        let delay = 0;
        for (let i = nStart; i <= nDestination; i++) {
            const path = this.getPawnPosition(nPlayerIndex, nIndex, i);
            this.tweens.add({
                targets: [pawn, ring],
                x: path.x,
                y: path.y,
                scaleX: {   from: this.oGameManager.nPawnScale + 0.1, to: this.oGameManager.nPawnScale },
                scaleY: {   from: this.oGameManager.nPawnScale + 0.1, to: this.oGameManager.nPawnScale },
                ease: i == 1 ? 'Linear' : 'Power1',
                duration: i == 1 ? 420 : (this.oGameManager.oSetting.nPawnMoveDelay - 125 || 180),
                delay: delay,
                onComplete: () => {
                    this.oGameManager.setPawnPosition(nPlayerIndex, nIndex, i);
                    this.oGameManager.setGlobalPosition(nPlayerIndex, nIndex, path.nGlobalPosition);
                    this.pawnParticles(path.x, path.y, nPlayerIndex);
                    if (nStart > 1) {
                        this.oSoundManager.playSound(this.oSoundManager.pawn_sound, false);
                    }
                    if (i == nStart) {
                        this.checkSamePosition(nPrevious);
                    }
                    if (i === nDestination) {
                        this.oGameManager.setPawnPosition(nPlayerIndex, nIndex, nDestination);
                        this.oGameManager.setGlobalPosition(nPlayerIndex, nIndex, path.nGlobalPosition);
                        this.checkSamePosition(path.nGlobalPosition);
                        this.oGameManager.checkSafeHouse(nDestination);
                        if (nDestination == 57) {
                            this.homeParticles(path.x, path.y, nPlayerIndex);
                            this.oSoundManager.playSound(this.oSoundManager.win_pawn_sound, false);
                        }
                    } else {
                        this.container_pawns.bringToTop(pawn);
                    }
                }
            })
            delay += this.oGameManager.oSetting.nPawnMoveDelay - 125 || 180;
        }
    }
    movePawnQuick(nPlayerIndex: number, nIndex: number, nMove: number, nDestination: number) {
        const pawn = this.aPawns[nPlayerIndex][nIndex];
        const ring = this.aPawnRings[nPlayerIndex][nIndex];
        pawn.setScale(this.oGameManager.nPawnScale);
        ring.setScale(this.oGameManager.nPawnScale);
        nDestination == -1 && (nDestination = 0);
        let nStart = 52 - (nMove - nDestination - 1);
        const nPrevious = this.oGameManager.getGlobalPosition(nPlayerIndex, nIndex);
        let delay = 0;
        let index = nStart;
        for (let i = 1; i <= nMove; i++) {
            index == 52 && (index = -1);
            index == 0 && (index = 1);
            const path = this.getPawnPosition(nPlayerIndex, nIndex, index);
            this.tweens.add({
                targets: [pawn, ring],
                x: path.x,
                y: path.y,
                scaleX: {   from: this.oGameManager.nPawnScale + 0.1, to: this.oGameManager.nPawnScale },
                scaleY: {   from: this.oGameManager.nPawnScale + 0.1, to: this.oGameManager.nPawnScale },
                ease: 'Power1',
                duration: this.oGameManager.oSetting.nPawnMoveDelay - 125 || 180,
                delay: delay,
                onComplete: () => {
                    this.oGameManager.setPawnPosition(nPlayerIndex, nIndex, i);
                    this.oGameManager.setGlobalPosition(nPlayerIndex, nIndex, path.nGlobalPosition);
                    this.pawnParticles(path.x, path.y, nPlayerIndex);
                    this.oSoundManager.playSound(this.oSoundManager.pawn_sound, false);
                    if (index == nStart) {
                        this.checkSamePosition(nPrevious);
                    }
                    if (index === nDestination) {
                        this.oGameManager.setPawnPosition(nPlayerIndex, nIndex, nDestination);
                        this.oGameManager.setGlobalPosition(nPlayerIndex, nIndex, path.nGlobalPosition);
                        this.checkSamePosition(path.nGlobalPosition);
                        this.oGameManager.checkSafeHouse(nDestination);
                        if (nDestination == 57) {
                            this.homeParticles(path.x, path.y, nPlayerIndex);
                            this.oSoundManager.playSound(this.oSoundManager.win_pawn_sound, false);
                        }
                    } else {
                        this.container_pawns.bringToTop(pawn);
                    }
                }
            })
            delay += this.oGameManager.oSetting.nPawnMoveDelay - 125 || 180;
            index++;
        }
    }
    homeParticles(x: number|undefined, y: number|undefined, nPlayerIndex: number) {
        const nColor = this.aColor[nPlayerIndex];
        const particles = this.add.particles(x, y, `particle_${nColor}`, {
            speed: { min: 100, max: 300 },
            angle: { min: 360, max: 0 },
            lifespan: { min: 400, max: 500 },
            gravityY: 30,
            scale: { start: 0.2, end: 0 },
            quantity: 100,
            blendMode: 'ADD',
            emitting: false
        });
        this.container_particles.add(particles);
        particles.explode();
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
    sendToHome(nPlayerIndex: number, nIndex: number, nEnd = 0) {
        const pawn = this.aPawns[nPlayerIndex][nIndex];
        const ring = this.aPawnRings[nPlayerIndex][nIndex];
        pawn.setScale(this.oGameManager.nPawnScaleHome);
        pawn.disableInteractive();
        ring.setScale(this.oGameManager.nPawnScaleHome);
        let nStart = this.oGameManager.getPawnPosition(nPlayerIndex, nIndex) - 1;
        if (nStart <= -1) nStart = 51;
        let delay = 0;
        this.oSoundManager.playSound(this.oSoundManager.kill_sound, false);
        const nPrevious = this.oGameManager.getGlobalPosition(nPlayerIndex, nIndex);
        for (let i = nStart; i >= nEnd; i--) {
            const path = this.getPawnPosition(nPlayerIndex, nIndex, i);
            this.tweens.add({
                targets: [pawn, ring],
                x: path.x,
                y: path.y,
                duration: i === 0 ? 420 : 30,
                delay: delay,
                onComplete: () => {
                    this.container_pawns.bringToTop(pawn);
                    this.oGameManager.setPawnPosition(nPlayerIndex, nIndex, 1);
                    this.oGameManager.setGlobalPosition(nPlayerIndex, nIndex, path.nGlobalPosition);
                    this.checkSamePosition(nPrevious);
                    pawn.setScale(this.oGameManager.nPawnScaleHome);
                    ring.setScale(this.oGameManager.nPawnScaleHome);
                    if (i === 1 && nEnd === 1) {
                        this.checkSamePosition(path.nGlobalPosition);
                    }
                }
            })
            delay += 30;
        }
    }
    syncPawns(aParticipant:GameParticipant[]) {
        console.log('%csync paws', 'color: #64C3EB');
        try {
            if (aParticipant?.length != this.oGameManager.nMaxPlayer) {
                console.log('%c Participant', 'color: #CE375C', aParticipant);
                throw new Error('Sync error, Please try again');
            }
            aParticipant?.forEach((participant) => {
                const { iUserId, aPawn, eState } = participant;
                if (eState != 'left') {
                    const userData = this.players.get(iUserId);
                    const { nPlayerIndex } = userData;
                    const aUserPawns = this.aPawns[nPlayerIndex];
                    const aUserRings = this.aPawnRings[nPlayerIndex];
                    aPawn.forEach((nPawn:number, index: number) => {
                        const path = this.getPawnPosition(nPlayerIndex, index, nPawn);
                        this.oGameManager.setGlobalPosition(nPlayerIndex, index, path.nGlobalPosition);
                        this.oGameManager.setPawnPosition(nPlayerIndex, index, path.nPosition);
                        aUserPawns[index].setPosition(path.x, path.y);
                        aUserPawns[index].setScale(this.oGameManager.nPawnScale);
                        aUserRings[index].setPosition(path.x, path.y);
                        aUserRings[index].setScale(this.oGameManager.nPawnScale);
                        this.checkSamePosition(path.nGlobalPosition);
                    });
                }
            });
        }
        catch (e) {
            this.popup.open({ confirm: false, title: 'Error!', message: (e instanceof Error && e.message) || 'Sync error, Please try again', onConfirm: () => { this.throwBack(); } });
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
            const newX = isVertical ? x + offsetX : x;
            const newY = isVertical ? y : y + offsetY;
            const aFinalHome = [57, 63, 69, 75];
            const isHome = aFinalHome.includes(nPosition);
            pawn.setPosition(newX, newY);
            if (nPosition >= 76) {
                pawn.setScale(this.oGameManager.nPawnScaleHome);
                ring.setScale(this.oGameManager.nPawnScaleHome);
            } else {
                pawn.setScale(isHome ? 0.5 : scale);
                ring.setScale(isHome ? 0.5 : scale);
            }
            ring.setPosition(newX, newY);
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
    getNameAndImageKey(iUserId:string) {
        const player = this.oBoard.aPlayer.find((player) => player.user_id == iUserId);
        const sImage = player?.image || assets.avatar_m_1;
        const sUserName = `Guest${player?.sToken}` || 'Guest1234';
        return { sImage, sUserName };
    }
    setGameData({ _id, eGameType, iUserTurn, iRoomId, nBoardFee, nMaxPlayer, oSetting, eState, nBoardColor, aParticipant, isExit, isValidLeave }: { _id: string; eGameType: string; iUserTurn: string; iRoomId: string; nBoardFee: number; nMaxPlayer: number; oSetting: GameSettings; eState: string; nBoardColor: number; aParticipant: GameParticipant[]; isExit: boolean; isValidLeave: boolean }) {
        console.log(`%c eGameType: ${eGameType} || nMaxPlayer: ${nMaxPlayer} || nBoardColor: ${nBoardColor}`, 'color: #E3B34C; font-weight: bold;');
        this.hideLoader();
        if (nMaxPlayer === 2) this.container_board.setPosition(0, -100);
        this.oGameManager.nMaxPlayer = nMaxPlayer;
        this.oGameManager.oSetting = oSetting;
        nMaxPlayer == 3 && this.set3PlayerBoard(aParticipant);
        this.txt_global_room_id.setText(`Room Code : ${iRoomId}`);
        this.txt_game_type.setText(this.oGameManager.getGameType(eGameType));
        this.aMatchMakingProfiles = this.matchMaking.setProfileData(nMaxPlayer);
        this.matchMaking.setMatchMakingData(iRoomId, this.oGameManager.getGameType(eGameType), nBoardFee);
        this.playerProfile(nMaxPlayer);
        this.setMatchMakingContainer(eState, isExit, aParticipant.length);
        this.setParticipantData(aParticipant);
        if (aParticipant.length === nMaxPlayer) {
            this.setUserData();
            this.popup.setVisible(false);
            eState !== 'playing' && this.setInitializeTimer(oSetting);
        } else {
            this.setBoardWaitingCounter(oSetting);
        }
        if (iUserTurn && nMaxPlayer === 2) {
            const userData = this.players.get(iUserTurn);
            if (userData) {
                const nColor = this.aColor[userData?.nPlayerIndex];
                this?.twoPlayerProfile?.setDiceColor(nColor);
            }
        }
        // if (eGameType === 'killWin') {
        //     this.aCrossPath.flat().forEach(cross => {
        //         cross?.setVisible(true);
        //     })
        // }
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
            this.matchMaking.message.setText(`Game will Start in ${time}s...`)
            time--;
            time <= 0 && clearInterval(initializInterbal);
        }, 1000);
    }
    setMatchMakingContainer(eState: string, isExit:boolean, nParticipantCount: number) {
        if (eState === 'waiting' || eState === 'initialized') {
            this.matchMaking.setVisible(true);
        }
        else if (eState === 'playing') {
            if (nParticipantCount === this.oGameManager.nMaxPlayer) {
                this.startGamePlay(isExit);
            } else {
                this.popup.open({
                    confirm: false,
                    title: 'Oops!',
                    message: 'Participant count does not match!.',
                    onConfirm: () => {
                        this.throwBack();
                    }
                })
            }
        }
        else if (eState === "finished") {
            console.log('%c GAME FINISHED', 'color: #64C3EB');
            this.throwBack();
        }
    }
    setBoardState({ eState, aParticipant, isExit }: { eState: string; aParticipant: GameParticipant[]; isExit: boolean }) {
        this.setMatchMakingContainer(eState, isExit, aParticipant.length);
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
        this.btn_exit.setPosition(280, 120);
        this.oSoundManager.playSound(this.oSoundManager.game_start_sound, false);
        this.oBoard.eGameType === 'singleToken' && this.infoPopup.open();
    }
    setParticipantData(aParticipant:GameParticipant[]) {
        aParticipant?.forEach((participant) => {
            const { iUserId, sRootSocket } = participant;
            if (!this.players.has(iUserId)) {
                if (sRootSocket === this.oSocketManager.sRootSocket) {
                    this.mapUserData(iUserId, { ...participant, nPlayerIndex: 0 });
                    if (this.oGameManager.nMaxPlayer == 2) {
                        this.aColor = [this.oBoard.nBoardColor, 1];
                        this.board.setTexture(`board_${this.oBoard.nBoardColor}`);
                    } else {
                        this.aColor = this.oGameManager.getColor(this.oBoard.nBoardColor);
                        this.board.setAngle(this.oGameManager.aBoardAngle[this.oBoard.nBoardColor]);
                    }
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
            const { nPlayerIndex } = userData;
            const { sUserName, sImage } = this.getNameAndImageKey(userData.iUserId);
            this.aMatchMakingProfiles[nPlayerIndex]?.setProfile({ ...userData, sUserName, sImage });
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
                this.disableExit();
                this.setInitializeTimer(this.oGameManager.oSetting);
            };
        }
    }
    startGamePlay(isExit:boolean) {
        this.matchMaking.setVisible(false);
        this.container_game.setVisible(true);
        this.container_player_profiles.setVisible(true);
        this.btn_exit.setPosition(280, 120);
        isExit ? this.enableExit() : this.disableExit();
    }
    setUserData() {
        this.setPawns();
        const playersArray = Array.from(this.players.values());
        playersArray.sort((a, b) => a.nSeat - b.nSeat);
        const myPlayerIndex = playersArray.findIndex(userData => userData.sRootSocket === this.oSocketManager.sRootSocket);
        const reorderedPlayers = [...playersArray.slice(myPlayerIndex), ...playersArray.slice(0, myPlayerIndex)];
        let playerIndex = 0;
        reorderedPlayers.forEach(userData => {
            const { iUserId, eState, aPawn, nRank } = userData;
            if (userData.sRootSocket === this.oSocketManager.sRootSocket) {
                this.iUserId = iUserId;
            }
            userData.nPlayerIndex = playerIndex++;
            const { sUserName, sImage } = this.getNameAndImageKey(userData.iUserId);
            if (this.oGameManager.nMaxPlayer == 2) {
                this.twoPlayerProfile.setProfile({ ...userData, sUserName, sImage, nColor: this.aColor[userData.nPlayerIndex] })
            } else {
                this.aPlayerProfiles[userData.nPlayerIndex].setProfile({ ...userData, sUserName, sImage, nColor: this.aColor[userData.nPlayerIndex] });
            }
            const aUserPawns = this.aPawns[userData.nPlayerIndex];
            const aUserRings = this.aPawnRings[userData.nPlayerIndex];
            if (eState === "left") {
                this.oGameManager.nMaxPlayer !== 2 && this.aPlayerProfiles[userData.nPlayerIndex].setVisible(false);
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
                aPawn.forEach((nPawn:number, index: number) => {
                    const path = this.getPawnPosition(userData.nPlayerIndex, index, nPawn);
                    this.oGameManager.setGlobalPosition(userData.nPlayerIndex, index, path.nGlobalPosition);
                    this.oGameManager.setPawnPosition(userData.nPlayerIndex, index, path.nPosition);
                    aUserPawns[index].setPosition(path.x, path.y);
                    aUserPawns[index].setScale(this.oGameManager.nPawnScale);
                    aUserRings[index].setPosition(path.x, path.y);
                    aUserRings[index].setScale(this.oGameManager.nPawnScale);
                    this.checkSamePosition(path.nGlobalPosition);
                });
            }
            this.players.set(iUserId, userData);
        });
    }
    setMoveablePawns(nPlayerIndex: number, aMovablePawns:number[]) {
        console.log('aMovablePawns', aMovablePawns);
        const aPawns = this.aPawns[nPlayerIndex];
        aMovablePawns?.forEach((nPawn:number) => {
            const pawn = aPawns[nPawn];
            pawn.setInteractive();
            pawn.setScale(this.oGameManager.nPawnScaleHome);
            // this.container_pawns.bringToTop(pawn);
            this.showRing(nPawn, pawn.x, pawn.y);
        });
    }
    setRollDice({ iUserTurn, nDice, aMovablePawns, bTurnMissed, bAutoMove, sHashToken, isExit }: { iUserTurn: string; nDice: number; aMovablePawns: number[]; bTurnMissed: boolean; bAutoMove: boolean; sHashToken: string; isExit: boolean }) {
        this.sHashToken = sHashToken;
        const userData = this.players.get(iUserTurn);
        const { nPlayerIndex } = userData;
        if (this.oGameManager.nMaxPlayer == 2) {
            this.twoPlayerProfile.rollDice(nDice, nPlayerIndex, bTurnMissed);
        } else {
            this.aPlayerProfiles[nPlayerIndex].rollDice(nDice, nPlayerIndex, bTurnMissed);
        }
        this.oSoundManager.playSound(this.oSoundManager.dice_sound, false);
        if (!bAutoMove && iUserTurn === this.iUserId && !bTurnMissed) {
            setTimeout(() => this.setMoveablePawns(nPlayerIndex, aMovablePawns), 400);
        }
        isExit ? this.enableExit() : this.disableExit();
    }
    resetTurnTimer() {
        if (this.oGameManager.nMaxPlayer == 2) {
            this.twoPlayerProfile.resetTurnTimer();
        } else {
            this.aPlayerProfiles[this.nLastTurn].resetTurnTimer();
        }
        this.aHighlighters[this.oGameManager.nMaxPlayer][this.nLastTurn].setVisible(false);
    }
    async setPlayerTurn({ aMovablePawns, iUserId, ttl, nTotalTurnTime, bDiceRolled, sHashToken }: { aMovablePawns: number[]; iUserId: string; ttl: number; nTotalTurnTime: number; bDiceRolled: boolean; sHashToken: string }, { aParticipant }: { aParticipant: GameParticipant[] }) {
        await _.delay(400);
        this.syncPawns(aParticipant);
        this.sHashToken = sHashToken;
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        this.resetTurnTimer();
        this.nLastTurn = nPlayerIndex;
        this.aHighlighters[this.oGameManager.nMaxPlayer][nPlayerIndex].setVisible(true);
        if (this.oGameManager.nMaxPlayer == 2) {
            this.twoPlayerProfile.resTurnTimer(ttl, nTotalTurnTime, nPlayerIndex);
        } else {
            this.aPlayerProfiles[nPlayerIndex].resTurnTimer(ttl, nTotalTurnTime, nPlayerIndex);
        }
        if (iUserId == this.iUserId && !bDiceRolled) {
            if (this.oGameManager.nMaxPlayer == 2) {
                this.twoPlayerProfile.setInteractiveDice();
            }
            else {
                this.aPlayerProfiles[nPlayerIndex].setInteractiveDice();
            }
        }
        if (bDiceRolled && aMovablePawns) {
            setTimeout(() => this.setMoveablePawns(nPlayerIndex, aMovablePawns), 110);
        }
        if (this.oBoard.nDice && bDiceRolled) {
            if (this.oGameManager.nMaxPlayer == 2) {
                this.twoPlayerProfile.setDiceValue(this.oBoard.nDice);
            } else {
                this.aPlayerProfiles[nPlayerIndex].setDiceValue(this.oBoard.nDice);
            }
        }
    }
    setTurnMissed({ nTurnMissed, iUserId, nMaxTurnMissAllowed }: { nTurnMissed: number; iUserId: string; nMaxTurnMissAllowed: number }) {
        if (nTurnMissed >= nMaxTurnMissAllowed) console.log('%c ALL TURN MISSED FOR', 'color: #CE375C', iUserId);
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        if (this.oGameManager.nMaxPlayer == 2) {
            this.twoPlayerProfile.setTurnMissed(nTurnMissed, nMaxTurnMissAllowed, nPlayerIndex);
        } else {
            this.aPlayerProfiles[nPlayerIndex].setTurnMissed(nTurnMissed, nMaxTurnMissAllowed);
        }
    }
    setMovePawn({ iUserId, isExit, nIndex, nMove, nDestination }: { iUserId: string; isExit: boolean; nIndex: number; nMove: number; nDestination: number }) {
        this.resetTurnTimer();
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        this.hideAllRings();
        this.disableInteractiveMyPawns();
        if (nDestination < nMove) {
            console.log('%cQUICK MOVE', 'color: #E3B34C');
            this.movePawnQuick(nPlayerIndex, nIndex, nMove, nDestination);
        } else {
            this.movePawn(nPlayerIndex, nIndex, nMove, nDestination);
        }
        isExit ? this.enableExit() : this.disableExit();
    }
    setSendToHome({ iUserId, nIndex }: { iUserId: string; nIndex: number }) {
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        this.sendToHome(nPlayerIndex, nIndex, 0);
    }
    setResultScreen({ aParticipant }: { aParticipant: GameParticipant[] }) {
        this.syncPawns(aParticipant);
        this.result.set(aParticipant);
        if (this.gameInterval) {
            clearInterval(this.gameInterval);
            this.txt_game_timer.setText('00:00');
        }
        this.hideAllRings();
        this.disableInteractiveMyPawns();
        this.resetTurnTimer();
        setTimeout(() => {
            this.popup.close();
            this.result.setVisible(true);
        }, 1000);
    }
    setWinner({ iUserId, nRank }: { iUserId: string; nRank: number }) {
        setTimeout(() => {
            const userData = this.players.get(iUserId);
            const { nPlayerIndex } = userData;
            const { x, y } = this.aExits[this.oGameManager.nMaxPlayer][nPlayerIndex];
            const crown = this.add.image(x, y, assets.crown_1).setScale(0.6);
            const txt_rank = this.add.text(x, y + 50, String(nRank), { fontSize: 120, fontFamily: config.fontFamily4, color: '#000000', align: 'center', fontStyle: 'bold' }).setOrigin(0.5);
            this.container_board.add(crown);
            this.container_board.add(txt_rank);
        }, 800);
    }
    setPlayerLeft({ iUserId, sReason }: { iUserId: string; sReason: string }) {
        if (iUserId == this.iUserId) {
            this.throwBack();
            return;
        }
        if (this.players) {
            const { nPlayerIndex } = this.players.get(iUserId);
            const aUserPawns = this.aPawns[nPlayerIndex];
            const aUserRings = this.aPawnRings[nPlayerIndex];
            this.oGameManager.nMaxPlayer !== 2 && this.aPlayerProfiles[nPlayerIndex].setVisible(false);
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
        this.popup.open({
            confirm: false,
            title: 'Game Cancelled!',
            message: message.message,
            onConfirm: () => { this.throwBack() }
        });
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
        while (this.children.list.length > 0) {
            const child = this.children.list.pop();
            if (child && child.destroy) {
                child.destroy(true);
            }
        }
        // Remove all timers
        this.time.removeAllEvents();
        // Remove all tweens
        this.tweens.killAll();
        console.log('%cCLEANUP', 'font-weight: bold; font-size: 12px');
    }
}
