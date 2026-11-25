import type { Customer, GameConnection, GameSettings, GameParticipant } from '@/lib/models';
import Phaser from 'phaser';
import config from '../scripts/config';
import assets from '../scripts/assets';
import SocketManager from '../scripts/SocketManager';
import GameManager from '../scripts/GameManager';
import SoundManager from '../scripts/SoundManager';
import boardPath from '../scripts/boardPath';
import Popup from '../prefabs/Popup';

export default class Level extends Phaser.Scene {
    declare diceRollDuration: number;
    declare txt_global_room_id: Phaser.GameObjects.Text;
    declare txt_ping: Phaser.GameObjects.Text;
    declare txt_game_version: Phaser.GameObjects.Text;
    declare btn_sound_on: Phaser.GameObjects.Image;
    declare back_timer: Phaser.GameObjects.Image;
    declare btn_exit_match_making: Phaser.GameObjects.Image;
    declare txt_room_id: Phaser.GameObjects.Text;
    declare txt_game_type_and_amount: Phaser.GameObjects.Text;
    declare txt_waiting_timer: Phaser.GameObjects.Text;
    declare aMatchMakingScreen: { name: Phaser.GameObjects.Text; nameBar: Phaser.GameObjects.Image; avatar: Phaser.GameObjects.Image; }[];
    declare down_arrow: Phaser.GameObjects.Image;
    declare dice: Phaser.GameObjects.Sprite;
    declare aPlayerProfiles: { name: Phaser.GameObjects.Text; profilePawn: Phaser.GameObjects.Image; lifeContainer: Phaser.GameObjects.Container; coin: Phaser.GameObjects.Text; avatar: Phaser.GameObjects.Image; turn_timer: Phaser.GameObjects.Image; nPureIndex: number; moves: Phaser.GameObjects.Text; score: Phaser.GameObjects.Text; }[];
    declare btn_menu: Phaser.GameObjects.Image;
    declare oResultScreen: { win_text: Phaser.GameObjects.Image; txt_medals: Phaser.GameObjects.Text; txt_xp: Phaser.GameObjects.Text; txt_ladders: Phaser.GameObjects.Text; txt_snakes: Phaser.GameObjects.Text; txt_likes: Phaser.GameObjects.Text; txt_dislikes: Phaser.GameObjects.Text; txt_iRoomId: Phaser.GameObjects.Text; players: { bar: Phaser.GameObjects.Image; avatar: Phaser.GameObjects.Image; name: Phaser.GameObjects.Text; rank: Phaser.GameObjects.Text; score: Phaser.GameObjects.Text; }[]; };
    declare container_exit_prompt: Phaser.GameObjects.Container;
    declare container_network: Phaser.GameObjects.Container;
    declare nCurrentDiceColor: number;
    declare aBoardTextures: string[];
    declare container_game: Phaser.GameObjects.Container;
    declare container_player_profiles: Phaser.GameObjects.Container;
    declare container_moveable_ring: Phaser.GameObjects.Container;
    declare container_pawns: Phaser.GameObjects.Container;
    declare container_result: Phaser.GameObjects.Container;
    declare container_match_making: Phaser.GameObjects.Container;
    declare popup: Popup;
    declare popup_game_leave: Phaser.GameObjects.Container;
    declare board: Phaser.GameObjects.Image;
    declare btn_back: Phaser.GameObjects.Image;
    declare hideAllRings: () => void;
    declare showRing: (n: any, x: any, y: any) => void;
    declare disableInteractiveMyPawns: () => void;
    declare aPawns: Phaser.GameObjects.Image[][];
    declare aPawnPositions: number[][];
    declare sGameId: string;
    declare sUserToken: string;
    declare sRootUrl: string;
    declare nOpponentIndex: number;
    declare nPingCounter: number;
    declare players: Map<any, any>;
    declare myUserId: string;
    declare isTurn: boolean;
    declare iGameId: string;
    declare isTogether: boolean;
    declare sHashToken: string;
    declare oGameManager: GameManager;
    declare oSoundManager: SoundManager;
    declare oSocketManager: SocketManager;
    declare visibilityChangeHandler: () => void;
    declare myDiceAnimation: Phaser.Tweens.Tween;
    declare nBoardColor: number;
    declare gameInitializeInterval: NodeJS.Timeout;
    declare turnInterval: NodeJS.Timeout;

    constructor() {
        super("Level");
    }
    reqRollDice = () => this.oSocketManager.emit("reqRollDice", { sHashToken: this.sHashToken });
    reqLeave = () => this.oSocketManager.emit("reqLeave", {});
    reqMovePawn = (nPawnNumber: number) => this.oSocketManager.emit("reqMovePawn", { nIndex: nPawnNumber, sHashToken: this.sHashToken });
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
        const style = { fontSize: '30px', fontFamily: config.fontFamily2, color: '#f5bf00aa' };
        this.txt_global_room_id = this.add.text(20, 30, 'Room Code : ', { ...style, align: 'left' });
        this.txt_global_room_id.setOrigin(0, 0.5);
        this.txt_ping = this.add.text(config.centerX, 30, '', { ...style, align: 'center' });
        this.txt_ping.setOrigin(0.5, 0.5);
        this.txt_game_version = this.add.text(config.width - 20, 30, `v${config.version}`, { ...style, align: 'right' });
        this.txt_game_version.setOrigin(1, 0.5);

        this.btn_sound_on = this.add.image(config.width - 120, 250, assets.btn_sound_on).setVisible(false); // set y 120 for game play screen        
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
    }
    matchMakingScreen() {
        const matchMakingBg = this.add.image(config.centerX, config.centerY, assets.matchMakingBg);
        this.container_match_making.add(matchMakingBg);

        this.back_timer = this.add.image(120, 250, assets.back_timer).setVisible(false);
        this.container_match_making.add(this.back_timer);

        this.btn_exit_match_making = this.add.image(this.back_timer.x, this.back_timer.y, assets.btn_exit_not);
        this.btn_exit_match_making.on('pointerdown', () => {
            this.oSoundManager.playSound(this.oSoundManager.btn_sound, false);
            this.showLeavePopup();
        });
        this.container_match_making.add(this.btn_exit_match_making);

        const realTimeBar = this.add.image(config.centerX, 400, assets.realTimeBar);
        this.container_match_making.add(realTimeBar);

        const roomCodeBar = this.add.image(config.centerX, realTimeBar.y + realTimeBar.height / 0.9, assets.roomCodeBar);
        this.container_match_making.add(roomCodeBar);

        this.txt_room_id = this.add.text(roomCodeBar.x + roomCodeBar.width / 4.5, roomCodeBar.y + 3, '', {
            fontSize: '40px', fontFamily: config.fontFamily2, color: '#f5bf00', align: 'center',
        });
        this.txt_room_id.setOrigin(0.5, 0.5)
        this.container_match_making.add(this.txt_room_id);

        this.txt_game_type_and_amount = this.add.text(roomCodeBar.x, roomCodeBar.y + roomCodeBar.height, 'Classic > Entry Amount : 100', {
            fontSize: '40px', fontFamily: config.fontFamily2, color: '#4ce500', align: 'center',
        });
        this.txt_game_type_and_amount.setOrigin(0.5, 0.5);
        this.container_match_making.add(this.txt_game_type_and_amount);

        const searchPlayerBar = this.add.image(config.centerX, 1500, assets.searchPlayerBar);
        this.container_match_making.add(searchPlayerBar);

        const vs_shine = this.add.image(config.centerX, 960, assets.vs_shine);
        this.tweens.add({
            targets: vs_shine,
            angle: -360,
            duration: 10000,
            repeat: -1
        })
        this.container_match_making.add(vs_shine);

        const vs_base = this.add.image(config.centerX, 960, assets.vs_base);
        this.container_match_making.add(vs_base);

        // profile 1
        const profile_bar_1 = this.add.image(230, 960, assets.profile_bar);
        this.container_match_making.add(profile_bar_1);
        const profile_1 = this.add.image(profile_bar_1.x, profile_bar_1.y, assets.newUser);
        profile_1.setDisplaySize(260, 260);
        this.container_match_making.add(profile_1);
        const newUserNameBar1 = this.add.image(profile_bar_1.x, profile_bar_1.y + profile_bar_1.height / 1.5, assets.profile_name_bar);
        newUserNameBar1.setVisible(false);
        this.container_match_making.add(newUserNameBar1);
        const txt_new_user_1 = this.add.text(newUserNameBar1.x, newUserNameBar1.y, '', {
            fontSize: '40px', fontFamily: config.fontFamily2, color: '#ffffff', align: 'center',
        });
        txt_new_user_1.setOrigin(0.5, 0.5);
        this.container_match_making.add(txt_new_user_1);

        // profile 2
        const profile_bar_2 = this.add.image(850, 960, assets.profile_bar);
        this.container_match_making.add(profile_bar_2);
        const profile_2 = this.add.image(profile_bar_2.x, profile_bar_2.y, assets.newUser);
        profile_2.setDisplaySize(260, 260);
        this.container_match_making.add(profile_2);
        const newUserNameBar2 = this.add.image(profile_bar_2.x, profile_bar_2.y + profile_bar_2.height / 1.5, assets.profile_name_bar);
        newUserNameBar2.setVisible(false);
        this.container_match_making.add(newUserNameBar2);
        const txt_new_user_2 = this.add.text(newUserNameBar2.x, newUserNameBar2.y, '', {
            fontSize: '40px', fontFamily: config.fontFamily2, color: '#ffffff', align: 'center',
        });
        txt_new_user_2.setOrigin(0.5, 0.5);
        this.container_match_making.add(txt_new_user_2);

        this.txt_waiting_timer = this.add.text(searchPlayerBar.x, searchPlayerBar.y, 'Searching for players...', {
            fontSize: '48px', fontFamily: config.fontFamily, color: '#ffffff', align: 'center', stroke: '#000000', strokeThickness: 4,
        })
        this.txt_waiting_timer.setOrigin(0.5, 0.5);
        this.container_match_making.add(this.txt_waiting_timer);

        this.aMatchMakingScreen = [
            {
                name: txt_new_user_1,
                nameBar: newUserNameBar1,
                avatar: profile_1,
            },
            {
                name: txt_new_user_2,
                nameBar: newUserNameBar2,
                avatar: profile_2,
            }
        ];
    }
    arrowAnimation() {
        this.down_arrow = this.add.image(config.centerX, 1680, assets.down_arrow).setVisible(false).setDisplaySize(108, 66);
        this.tweens.add({
            targets: this.down_arrow,
            x: 540,
            y: { from: 1600, to: 1680 },
            duration: 250,
            repeat: -1,
            yoyo: true
        })
        this.container_player_profiles.add(this.down_arrow);
    }
    playerProfile() {
        // Player profiles
        const centerOfBox = 1800
        const boxBottom = this.add.image(config.centerX, centerOfBox, assets.boxBottom);
        this.container_player_profiles.add(boxBottom);
        this.dice = this.add.sprite(config.centerX, centerOfBox, 'dice_' + this.nCurrentDiceColor, 0).setScale(0.8);
        this.container_player_profiles.add(this.dice);

        const style = { fontSize: '38px', fontFamily: config.fontFamily2, color: '#ffffff', fontStyle: 'bold', stroke: '#000000', strokeThickness: 1, };
        // Profile 1
        const txt_new_user_1 = this.add.text(190, boxBottom.y - 20, '', style);
        txt_new_user_1.setOrigin(0, 0.5);
        this.container_player_profiles.add(txt_new_user_1);

        const coin_1 = this.add.image(txt_new_user_1.x, txt_new_user_1.y + 50, assets.coin);
        coin_1.setScale(0.5);
        coin_1.setOrigin(0, 0.5);
        this.container_player_profiles.add(coin_1);

        const txt_coin_1 = this.add.text(coin_1.x + coin_1.width / 1.8, coin_1.y, '', style);
        txt_coin_1.setOrigin(0, 0.5);
        this.container_player_profiles.add(txt_coin_1);

        const profile_pawn_1 = this.add.image(95, boxBottom.y - 20, 'profile_pawn_0');
        this.container_player_profiles.add(profile_pawn_1);

        const container_lifes_1 = this.add.container(0, 0);
        this.container_player_profiles.add(container_lifes_1);
        for (let i = 0; i < 5; i++) {
            const life = this.add.image((profile_pawn_1.x + profile_pawn_1.width / 1.5) - (i * 25), profile_pawn_1.y + profile_pawn_1.height / 1.5, 'life_0');
            life.setScale(0.3);
            container_lifes_1.add(life);
        }

        const turn_timer_1 = this.add.image(95, boxBottom.y - boxBottom.height / 1.1, assets.turn_timer);
        turn_timer_1.setVisible(false);
        this.container_player_profiles.add(turn_timer_1);

        const avatar_1 = this.add.image(95, boxBottom.y - boxBottom.height / 1.1, assets.avatar_f_1);
        avatar_1.setDisplaySize(130, 130);
        this.container_player_profiles.add(avatar_1);

        const earth_1 = this.add.image(avatar_1.x + avatar_1.width / 2.3, avatar_1.y - 42, assets.earth);
        earth_1.setScale(0.15);
        this.container_player_profiles.add(earth_1);

        const moves_bg_1 = this.add.image(avatar_1.x + 170, avatar_1.y + 35, assets.score_bg);
        this.container_player_profiles.add(moves_bg_1);

        const txt_moves_1 = this.add.text(moves_bg_1.x, moves_bg_1.y - 20, '', { ...style, align: 'left', fontSize: '34px' });
        txt_moves_1.setOrigin(0.5, 0.5);
        this.container_player_profiles.add(txt_moves_1);

        const txt_score_1 = this.add.text(moves_bg_1.x, moves_bg_1.y + 20, '', { ...style, align: 'left', fontSize: '34px' });
        txt_score_1.setOrigin(0.5, 0.5);
        this.container_player_profiles.add(txt_score_1);

        // Profile 2
        const txt_new_user_2 = this.add.text(660, boxBottom.y - 20, '', style);
        txt_new_user_2.setOrigin(0, 0.5);
        this.container_player_profiles.add(txt_new_user_2);

        const coin_2 = this.add.image(txt_new_user_2.x, txt_new_user_2.y + 50, assets.coin);
        coin_2.setScale(0.5);
        coin_2.setOrigin(0, 0.5);
        this.container_player_profiles.add(coin_2);

        const txt_coin_2 = this.add.text(coin_2.x + coin_2.width / 1.8, coin_2.y, '', style);
        txt_coin_2.setOrigin(0, 0.5);
        this.container_player_profiles.add(txt_coin_2);

        const profile_pawn_2 = this.add.image(990, boxBottom.y - 20, assets.profile_pawn_1);
        this.container_player_profiles.add(profile_pawn_2);

        const container_lifes_2 = this.add.container(0, 0);
        this.container_player_profiles.add(container_lifes_2);
        for (let i = 0; i < 5; i++) {
            const life = this.add.image((profile_pawn_2.x + profile_pawn_2.width / 1.5) - (i * 25), profile_pawn_2.y + profile_pawn_2.height / 1.5, assets.life_0);
            life.setScale(0.3);
            container_lifes_2.add(life);
        }

        const turn_timer_2 = this.add.image(990, boxBottom.y - boxBottom.height / 1.1, assets.turn_timer);
        turn_timer_2.setVisible(false);
        this.container_player_profiles.add(turn_timer_2);

        const avatar_2 = this.add.image(990, boxBottom.y - boxBottom.height / 1.1, assets.avatar_f_1);
        avatar_2.setDisplaySize(130, 130);
        this.container_player_profiles.add(avatar_2);

        const earth_2 = this.add.image(avatar_2.x - avatar_2.width / 2.3, avatar_2.y - 42, assets.earth);
        earth_2.setScale(0.15);
        this.container_player_profiles.add(earth_2);

        const moves_bg_2 = this.add.image(avatar_2.x - 170, avatar_2.y + 35, assets.score_bg);
        this.container_player_profiles.add(moves_bg_2);

        const txt_moves_2 = this.add.text(moves_bg_2.x, moves_bg_2.y - 20, '', { ...style, align: 'left', fontSize: '34px' });
        txt_moves_2.setOrigin(0.5, 0.5);
        this.container_player_profiles.add(txt_moves_2);

        const txt_score_2 = this.add.text(moves_bg_2.x, moves_bg_2.y + 20, '', { ...style, align: 'left', fontSize: '34px' });
        txt_score_2.setOrigin(0.5, 0.5);
        this.container_player_profiles.add(txt_score_2);

        this.aPlayerProfiles = [
            {
                name: txt_new_user_1,
                profilePawn: profile_pawn_1,
                lifeContainer: container_lifes_1,
                coin: txt_coin_1,
                avatar: avatar_1,
                turn_timer: turn_timer_1,
                nPureIndex: -1,
                moves: txt_moves_1,
                score: txt_score_1,
            },
            {
                name: txt_new_user_2,
                profilePawn: profile_pawn_2,
                lifeContainer: container_lifes_2,
                coin: txt_coin_2,
                avatar: avatar_2,
                turn_timer: turn_timer_2,
                nPureIndex: -1,
                moves: txt_moves_2,
                score: txt_score_2,
            },
        ]
    }
    resultScreen() {
        const bg = this.add.rectangle(config.centerX, config.centerY, config.width, config.height, 0x000000, 0.7);
        bg.setInteractive().on('pointerdown', () => { });
        this.container_result.add(bg);
        const popup = this.add.image(config.centerX, config.height - 50, assets.result_popup);
        popup.setOrigin(0.5, 1);
        this.container_result.add(popup);

        const win_text = this.add.image(popup.x - 25, popup.y - popup.height + 80, assets.congratulations_text);
        this.container_result.add(win_text);

        const style = { fontSize: '25px', fontFamily: config.fontFamily4, color: '#ffffff', align: 'center', }

        const medal_icon = this.add.image(popup.x - 385, popup.y - 320, assets.medal_icon);
        this.container_result.add(medal_icon);
        const txt_medals = this.add.text(medal_icon.x, medal_icon.y + 60, "1", style);
        txt_medals.setOrigin(0.5, 0.5);
        this.container_result.add(txt_medals);

        const xp_icon = this.add.image(medal_icon.x + (150 * 1), medal_icon.y, assets.xp_icon);
        this.container_result.add(xp_icon);
        const txt_xp = this.add.text(xp_icon.x, xp_icon.y + 60, "1", style);
        txt_xp.setOrigin(0.5, 0.5);
        this.container_result.add(txt_xp);

        const total_ladders = this.add.image(medal_icon.x + (150 * 2), medal_icon.y, assets.total_ladders);
        this.container_result.add(total_ladders)
        const txt_ladders = this.add.text(total_ladders.x, total_ladders.y + 60, "1", style);
        txt_ladders.setOrigin(0.5, 0.5);
        this.container_result.add(txt_ladders);

        const total_snakes = this.add.image(medal_icon.x + (150 * 3), medal_icon.y, assets.total_snakes);
        this.container_result.add(total_snakes)
        const txt_snakes = this.add.text(total_snakes.x, total_snakes.y + 60, "1", style);
        txt_snakes.setOrigin(0.5, 0.5);
        this.container_result.add(txt_snakes);

        const like_icon = this.add.image(medal_icon.x + (150 * 4), medal_icon.y, assets.like_icon);
        this.container_result.add(like_icon)
        const txt_likes = this.add.text(like_icon.x, like_icon.y + 60, "1", style);
        txt_likes.setOrigin(0.5, 0.5);
        this.container_result.add(txt_likes);

        const dislike_icon = this.add.image(medal_icon.x + (150 * 5), medal_icon.y, assets.dislike_icon);
        this.container_result.add(dislike_icon);
        const txt_dislikes = this.add.text(dislike_icon.x, dislike_icon.y + 60, "1", style);
        txt_dislikes.setOrigin(0.5, 0.5);
        this.container_result.add(txt_dislikes);

        const txt_iRoomId = this.add.text(popup.x, popup.y - 185, 'Room Code : ', {
            fontSize: '35px', fontFamily: config.fontFamily4, color: '#ffffff', align: 'center',
        });
        txt_iRoomId.setOrigin(0.5, 0.5);
        this.container_result.add(txt_iRoomId);

        this.btn_menu = this.add.image(popup.x + 70, popup.y - 110, assets.btn_menu).setScale(0.8);
        this.container_result.add(this.btn_menu);
        this.btn_menu.on('pointerdown', () => {
            this.oSoundManager.playSound(this.oSoundManager.btn_sound, false);
            this.throwBack();
        });

        const style2 = { fontSize: '40px', fontFamily: config.fontFamily3, color: '#ffffffff', align: 'left', stroke: '#000000', strokeThickness: 4, }

        // player bar 0
        const crown_0 = this.add.image(popup.x - 380, popup.y - popup.height / 1.4, assets.crown_0);
        this.container_result.add(crown_0);

        const player_0_bar = this.add.image(popup.x + 50, popup.y - popup.height / 1.4, assets.name_bar_0);
        this.container_result.add(player_0_bar);

        const player_0_avatar = this.add.image(player_0_bar.x - 320, player_0_bar.y, assets.avatar_f_1).setDisplaySize(52, 52);
        this.container_result.add(player_0_avatar);

        const player_0_name = this.add.text(player_0_avatar.x + 50, player_0_avatar.y, "", style2);
        player_0_name.setOrigin(0, 0.5);
        this.container_result.add(player_0_name);

        const player_0_score = this.add.text(player_0_name.x + 320, player_0_avatar.y, '', style2);
        player_0_score.setOrigin(0.5, 0.5);
        this.container_result.add(player_0_score);

        const txt_rank_0 = this.add.text(player_0_name.x + 480, player_0_avatar.y, 'First', style2);
        txt_rank_0.setOrigin(0, 0.5);
        this.container_result.add(txt_rank_0);

        // player bar 1
        const player_1_bar = this.add.image(player_0_bar.x, player_0_bar.y + player_0_bar.height + 20, assets.name_bar_1)
        this.container_result.add(player_1_bar);

        const player_1_avatar = this.add.image(player_1_bar.x - 320, player_1_bar.y, assets.avatar_f_1).setDisplaySize(52, 52);
        this.container_result.add(player_1_avatar);

        const player_1_name = this.add.text(player_1_avatar.x + 50, player_1_avatar.y, "", style2);
        player_1_name.setOrigin(0, 0.5);
        this.container_result.add(player_1_name);

        const player_1_score = this.add.text(player_1_name.x + 320, player_1_avatar.y, '', style2);
        player_1_score.setOrigin(0.5, 0.5);
        this.container_result.add(player_1_score);

        const txt_rank_1 = this.add.text(player_1_name.x + 480, player_1_avatar.y, 'Second', style2);
        txt_rank_1.setOrigin(0, 0.5);
        this.container_result.add(txt_rank_1);

        const players = [
            { bar: player_0_bar, avatar: player_0_avatar, name: player_0_name, rank: txt_rank_0, score: player_0_score },
            { bar: player_1_bar, avatar: player_1_avatar, name: player_1_name, rank: txt_rank_1, score: player_1_score },
        ]
        this.oResultScreen = { win_text, txt_medals, txt_xp, txt_ladders, txt_snakes, txt_likes, txt_dislikes, txt_iRoomId, players }
    }
    popupGameLeave() {
        const bg = this.add.rectangle(0, 0, config.width, config.height, 0x000000, 0.7);
        bg.setInteractive().on('pointerdown', () => this.closeLeavePopup());

        this.popup_game_leave.add(bg);
        const popup = this.add.image(0, 0, assets.popup_quit);
        this.popup_game_leave.add(popup);

        const heading = this.add.text(0, -150, 'Quit Game?', {
            fontSize: '66px', fontFamily: config.fontFamily, color: '#f5bf00', align: 'center',
        });
        heading.setOrigin(0.5, 0.5);
        this.popup_game_leave.add(heading);

        const message = this.add.text(0, -30, 'Are you sure you want to exit the game?', {
            fontSize: '50px', fontFamily: config.fontFamily4, color: '#ffffff', align: 'center',
        });
        message.setOrigin(0.5, 0.5);
        this.popup_game_leave.add(message);

        const btn_yes = this.add.image(-200, 120, assets.btn_yes);
        btn_yes.setInteractive().on('pointerdown', () => {
            this.oSoundManager.playSound(this.oSoundManager.btn_sound, false);
            this.reqLeave()
        });
        this.popup_game_leave.add(btn_yes);

        const btn_no = this.add.image(200, 120, assets.btn_no);
        btn_no.setInteractive().on('pointerdown', () => {
            this.oSoundManager.playSound(this.oSoundManager.btn_sound, false);
            this.closeLeavePopup()
        });
        this.popup_game_leave.add(btn_no);
    }
    showLeavePopup() {
        this.popup_game_leave.setVisible(true);
        this.tweens.add({
            targets: this.popup_game_leave,
            scaleX: 1,
            scaleY: 1,
            duration: 300,
            ease: 'Elastic.easeOut',
            easeParams: [1.1, 0.9],
        })
    }
    closeLeavePopup() {
        this.popup_game_leave.setVisible(false);
        this.popup_game_leave.setScale(0);
    }
    exitPrompt() {
        this.container_exit_prompt = this.add.container(0, 0);
        this.container_exit_prompt.setVisible(false);
        this.container_match_making.add(this.container_exit_prompt);
        const exit_prompt = this.add.image(this.btn_exit_match_making.x + 105, this.btn_exit_match_making.y - 105, assets.popup_prompt).setScale(0.25);
        this.container_exit_prompt.add(exit_prompt);
        const txt_exit = this.add.text(exit_prompt.x, exit_prompt.y - 12, 'You can exit the game by clicking\non this button if another player\ndoes not join within 30 seconds.', {
            fontSize: '22px', fontFamily: config.fontFamily2, color: '#ffffff', align: 'center'
        }).setOrigin(0.5);
        this.container_exit_prompt.add(txt_exit);
    }
    enableExit() {
        this.container_exit_prompt.setVisible(true);
        this.btn_exit_match_making.setInteractive();
        this.btn_exit_match_making.setVisible(true);
        this.btn_exit_match_making.setTexture(assets.btn_exit);
    }
    // infoPopup() {
    //     const bg = this.add.rectangle(0, 0, config.width, config.height, 0x000000, 0.7);
    //     bg.setInteractive().on('pointerdown', () => { });
    //     this.popup_info.add(bg);
    //     const popup = this.add.image(0, 0, assets.popup_info);
    //     this.popup_info.add(popup);
    //     const btn_close = this.add.image(455, -300, assets.btn_close);
    //     this.popup_info.add(btn_close);
    //     btn_close.setInteractive().on('pointerdown', () => {
    //         this.oSoundManager.playSound(this.oSoundManager.btn_sound, false);
    //         this.popup_info.setVisible(false);
    //     });
    // }
    // showInfoPopup() {
    //     this.popup_info.setVisible(true);
    //     setTimeout(() => {
    //         this.popup_info.setVisible(false);
    //     }, 2000);
    // }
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
        this.nCurrentDiceColor = 0;
        this.aBoardTextures = [assets.board_0, assets.board_1, assets.board_2, assets.board_3, assets.board_4];

        this.container_game = this.add.container(0, 0);
        this.container_player_profiles = this.add.container(0, 0);
        this.container_moveable_ring = this.add.container(0, 0);
        this.container_pawns = this.add.container(0, 0);
        this.container_result = this.add.container(0, 0);
        this.container_match_making = this.add.container(0, 0);
        // this.popup_info = this.add.container(config.centerX, config.centerY);
        this.popup = new Popup(this, config.centerX, config.centerY);
        this.popup_game_leave = this.add.container(config.centerX, config.centerY);

        this.container_match_making.setVisible(false);
        this.container_result.setVisible(false);
        this.container_game.setVisible(false);
        this.container_pawns.setVisible(false);
        this.container_player_profiles.setVisible(false);
        this.popup_game_leave.setScale(0);
        this.popup_game_leave.setVisible(false);
        // this.popup_info.setVisible(false);

        const gameBg = this.add.image(config.centerX, config.centerY, assets.gameBg);
        this.container_game.add(gameBg);
        this.board = this.add.image(config.centerX, 860, assets.board_0);
        this.container_game.add(this.board);
        this.btn_back = this.add.image(120, 120, assets.btn_back);
        this.container_game.add(this.btn_back);
        this.btn_back.on('pointerdown', () => {
            this.oSoundManager.playSound(this.oSoundManager.btn_sound, false);
            this.throwBack();
        });

        const moveable_ring_0 = this.add.sprite(118, 1323, assets.moveable_ring, 0).setVisible(false).setScale(0.55);
        this.container_moveable_ring.add(moveable_ring_0);

        const moveable_ring_1 = this.add.sprite(193, 1261, assets.moveable_ring, 0).setVisible(false).setScale(0.55);
        this.container_moveable_ring.add(moveable_ring_1);

        // const moveable_ring_2 = this.add.sprite(267, 1323, assets.moveable_ring, 0).setVisible(false).setScale(0.55);
        // this.container_moveable_ring.add(moveable_ring_2);

        // player pawns 0
        const pawn_0_0 = this.add.image(88, 1410, assets.pawn0);
        this.container_pawns.add(pawn_0_0);
        const pawn_0_1 = this.add.image(88, 1410, assets.pawn0);
        this.container_pawns.add(pawn_0_1);
        // const pawn_0_2 = this.add.image(88, 1410, assets.pawn0);
        // this.container_pawns.add(pawn_0_2);
        // player pawns 1
        const pawn_1_0 = this.add.image(88, 1410, assets.pawn1);
        this.container_pawns.add(pawn_1_0);
        const pawn_1_1 = this.add.image(88, 1410, assets.pawn1);
        this.container_pawns.add(pawn_1_1);
        // const pawn_1_2 = this.add.image(88, 1410, assets.pawn1);
        // this.container_pawns.add(pawn_1_2);

        const myRings = [moveable_ring_0, moveable_ring_1];
        const myPawns = [pawn_0_0, pawn_0_1];
        this.tweens.add({ targets: myRings, rotation: -360, duration: 48000, repeat: -1, })
        this.hideAllRings = () => { myRings.forEach((ring) => ring.setVisible(false)); };
        this.showRing = (n, x, y) => {
            myRings[n].setVisible(true);
            myRings[n].setPosition(x, y);
        };
        this.disableInteractiveMyPawns = () => {
            myPawns.forEach((pawn, i) => {
                pawn.disableInteractive();
                const nPosition = this.aPawnPositions[0][i];
                this.checkSamePosition(nPosition);
            });
        };
        myPawns.forEach((pawn, i) => {
            pawn.on('pointerdown', () => {
                this.reqMovePawn(i);
                this.hideAllRings();
                this.disableInteractiveMyPawns();
            });
        })

        this.aPawns = [
            [pawn_0_0, pawn_0_1],
            [pawn_1_0, pawn_1_1],
        ];
        this.aPawnPositions = [
            [-1, -1],
            [-1, -1],
        ];

        this.globalValues();
        this.matchMakingScreen();
        this.playerProfile();
        this.arrowAnimation()
        this.resultScreen();
        this.popupGameLeave();
        this.networkLost();
        // this.infoPopup();
        this.exitPrompt();
    }
    getPawnPosition(pos: number) {
        const position = pos + 1;
        const startPosition = { x: 66.9, y: 1453.70 };
        const cellSize = { width: 99, height: 125.5 };
        const cellGap = 6.5;
        const row = Math.floor((position - 1) / 10);
        const col = (position - 1) % 10;
        if (pos >= 0 && pos <= 99) {
            let x, y;
            if (row % 2 === 0) {
                x = startPosition.x + col * (cellSize.width + cellGap);
            } else {
                x = startPosition.x + (9 - col) * (cellSize.width + cellGap);
            }
            y = startPosition.y - row * (cellSize.height + cellGap);
            return { position: pos, x, y };
        }
        else if (pos === -1) {
            return { position: -1, x: startPosition.x, y: startPosition.y + 30 };
        } else {
            throw new RangeError('Invalid board position '+pos);
        }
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
        this.myUserId = '';
        this.isTurn = false;
        this.iGameId = '';
        this.isTogether = false;
        this.sHashToken = '';

        this.editorCreate();
        this.makeSpriteAnims();
        this.oGameManager = new GameManager(this);
        this.oSoundManager = new SoundManager(this);
        this.oSocketManager = new SocketManager(this, this.sGameId, this.sUserToken, this.sRootUrl);

        this.dice.on('pointerdown', () => this.diceRoll());
        this.visibilityChangeHandler = () => this.throwBack();
        window.addEventListener('visibilitychange', this.visibilityChangeHandler);
        window.addEventListener('popstate', (event) => {
            this.throwBack();
        });
    }
    throwBack() {
        this.cleanup();
        this.game.registry.get('navigate')('/snl');
        window.removeEventListener('visibilitychange', this.visibilityChangeHandler);
    }
    setIsLoaded() {
        document.getElementById('snl-loader-sec')?.style.setProperty('display','none');
    }
    setDiceColor(number: number) {
        this.nCurrentDiceColor = number;
        this.dice.setTexture(`dice_${number}`, 0);
    }
    setDiceRollValue = (nDice: number, nPlayerIndex: number, sEventName:string, aMovablePawns:number[], bAutoMove:boolean, bTurnMissed:boolean) => {
        this.dice.anims.stop();
        this.dice.setTexture(`dice_${this.nCurrentDiceColor}`, nDice - 1);
        this.dice.setY(1800);
        this.dice.setScale(0.8);
        if (nPlayerIndex === 0 && !bAutoMove && !bTurnMissed) {
            setTimeout(() => this.setMoveablePawns(nPlayerIndex, aMovablePawns), 400);
        }
    }
    diceRoll() {
        this.dice.disableInteractive();
        this.reqRollDice();
        this.dice.play(`diceRoll${this.nCurrentDiceColor}`, true);
        this.down_arrow.setVisible(false);
        this.myDiceAnimation = this.tweens.add({
            targets: this.dice,
            scale: 1.15,
            duration: 240,
            y: 1800 - 30,
            yoyo: true,
            onComplete: () => {
                this.dice.anims.stop();
                this.dice.setScale(0.8);
                this.dice.setY(1800);
                this.dice.setTexture(`dice_${this.nCurrentDiceColor}`, 0);
            }
        })
    }
    setRollDice({ iUserId, nDice, aMovablePawns, bAutoMove, bTurnMissed, nMoves, sHashToken }: { iUserId: string; nDice: number; aMovablePawns: number[]; bAutoMove: boolean; bTurnMissed: boolean; nMoves: number; sHashToken: string }, sEventName:string) {
        this.sHashToken = sHashToken;
        this.oSoundManager.playSound(this.oSoundManager.dice_sound, false);
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        this.aPlayerProfiles[nPlayerIndex]?.moves.setText(`Moves: ${nMoves || 0}`);
        const isMysUser = iUserId === this.myUserId;
        if (isMysUser && !bTurnMissed) {
            setTimeout(() => {
                if (this.myDiceAnimation) {
                    this.myDiceAnimation.stop();
                    this.myDiceAnimation.destroy();
                }
                this.setDiceRollValue(nDice, nPlayerIndex, sEventName, aMovablePawns, bAutoMove, bTurnMissed);
            }, 200);
        } else {
            this.dice.play(`diceRoll${this.nCurrentDiceColor}`, true);
            this.tweens.add({
                targets: this.dice,
                scale: 1.15,
                duration: 130,
                y: 1800 - 30,
                yoyo: true,
                onComplete: () => {
                    this.dice.setScale(0.8);
                    this.dice.setY(1800);
                    this.setDiceRollValue(nDice, nPlayerIndex, sEventName, aMovablePawns, bAutoMove, bTurnMissed);
                }
            })
        }
    }
    setMoveablePawns(nPlayerIndex: number, aMovablePawns:number[]) {
        console.log('aMovablePawns', aMovablePawns);
        const aPawns = this.aPawns[nPlayerIndex];
        aMovablePawns?.forEach((nPawn:number) => {
            const pawn = aPawns[nPawn];
            if (pawn) {
                pawn.setInteractive();
                pawn.setScale(0.9);
                this.container_pawns.bringToTop(pawn);
                this.showRing(nPawn, pawn.x, pawn.y + 35);
            }
        });
    }
    setMovePawn({ iUserId, aPawn, nIndex, nDice, eUserType, nScore }: { iUserId: string; aPawn: number[]; nIndex: number; nDice: number; eUserType: string; nScore: number }) {
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        const nPureIndex = aPawn[nIndex];
        this.aPlayerProfiles[nPlayerIndex]?.score.setText(`Score: ${nScore || 0}`);
        console.log('nScore', nScore);
        this.hideAllRings();
        this.movePawns({ nPlayerIndex, nPawn: nIndex, nDice, nMove: this.aPawnPositions[nPlayerIndex][nIndex] + nDice, nPureIndex });
    }
    setPawnKilled({ iUserId, nOpponentIndex, nScore }: { iUserId: string; nOpponentIndex: number; nScore: number }) {
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        // const killerData = this.players.get(iKillerId);
        // const { nPlayerIndex: nKillerIndex } = killerData;
        this.aPlayerProfiles[nPlayerIndex]?.score.setText(`Score: ${nScore || 0}`);
        // this.aPlayerProfiles[nKillerIndex]?.moves.setText(`Moves: ${nMoves || 0}`);
        console.log('nScore', nScore);
        this.sendToHome({ nPlayerIndex, nPawn: nOpponentIndex });
    }
    syncPawns(aParticipant:GameParticipant[]) {
        console.log('%csync pawns ', 'color: #64C3EB');
        try {
            if (aParticipant?.length !== this.oGameManager.nMaxPlayer) {
                console.log('%c Participant', 'color: #CE375C', aParticipant);
                throw new Error('Sync error, Please try again');
            }
            // const bOverlap = this.isOverlap(aParticipant);
            // console.log('%c isOverlap ', 'color: #64C3EB', bOverlap);
            // if (bOverlap) {
            //     this.throwBack();
            // }
            aParticipant?.forEach((participant) => {
                const { iUserId, aPawn, eState } = participant;
                if (eState !== 'left') {
                    const userData = this.players.get(iUserId);
                    const { nPlayerIndex } = userData;
                    aPawn.forEach((nPawn: number, nIndex: number) => {
                        this.aPawnPositions[nPlayerIndex][nIndex] = nPawn;
                        this.aPawns[nPlayerIndex][nIndex]?.setPosition(this.getPawnPosition(nPawn));
                        this.checkSamePosition(nPawn);
                    });
                }
            });
        }
        catch (e) {
            if (this.game && this.scene) {
                this.popup.open({
                    confirm: false,
                    title: 'Error!',
                    message: (e instanceof Error && e.message) || 'Sync error, Please try again',
                    onConfirm: () => {
                        this.throwBack();
                    }
                });
            }
        }
    }
    isOverlap(aParticipant:GameParticipant[]) {
        try {
            if (aParticipant?.length !== this.oGameManager.nMaxPlayer) {
                console.log('%c Participant', 'color: #CE375C', aParticipant);
                throw new Error('Please try again');
            }
            const aAllPawns = aParticipant.map((participant) => participant.aPawn);
            // Create array to store count of each number (assuming numbers won't be larger than 100)
            const valueCount = new Array(100).fill(0);
            // Count occurrences of each value using simple loops
            for (let i = 0; i < aAllPawns.length; i++) {
                for (let j = 0; j < aAllPawns[i].length; j++) {
                    const value = aAllPawns[i][j];
                    if (value > -1) {
                        valueCount[value] = valueCount[value] + 1;
                    }
                }
            }
            // Check if any value appears more than twice
            for (let i = 0; i < valueCount.length; i++) {
                if (valueCount[i] > 2) {
                    return false;
                }
            }
            // Check for overlapping values
            for (let i = 0; i < aAllPawns.length; i++) {
                const currentArray = aAllPawns[i];
                for (let j = i + 1; j < aAllPawns.length; j++) {
                    const compareArray = aAllPawns[j];
                    const hasOverlap = currentArray.some((value) =>
                        value > -1 && compareArray.includes(value)
                    );
                    if (hasOverlap) {
                        console.log('aAllPawns :>> ', aAllPawns);
                        return true;
                    }
                }
            }
            return false;
        }
        catch (e) {
            this.popup.open({
                confirm: false,
                title: 'Error!',
                message: (e instanceof Error && e.message) || 'Please try again',
                onConfirm: () => {
                    this.throwBack();
                }
            });
        }
    }
    movePawns({ nPlayerIndex, nPawn, nDice, nMove, nPureIndex }: { nPlayerIndex: number; nPawn: number; nDice: number; nMove: number; nPureIndex: number }) {
        let nStart = nMove - nDice + 1;
        const nPrevious = this.aPawnPositions[nPlayerIndex][nPawn];
        const pawn = this.aPawns[nPlayerIndex][nPawn];
        this.container_pawns.bringToTop(pawn);
        let nDelay = 0;
        let lastY = this.getPawnPosition(nStart - 1).y;
        for (let i = nStart; i <= nMove; i++) {
            const oPath = this.checkIfSnakeLadder(i);
            const path = (oPath && i === nMove) ? { x: oPath.path[0], y: oPath.path[1] } : this.getPawnPosition(i);
            this.tweens.add({
                targets: pawn,
                x: path.x,
                y: path.y,
                ease: "Power1",
                scale: 0.9,
                duration: this.oGameManager.oSetting.nPawnMoveDelay || 335,
                delay: nDelay,
                onComplete: () => {
                    this.oSoundManager.playSound(this.oSoundManager.pawn_sound, false);
                    if (i === nStart) {
                        this.aPawnPositions[nPlayerIndex][nPawn] = nPureIndex;
                        this.checkSamePosition(nPrevious);
                        this.hideAllRings();
                    }
                    if (i === nMove) {
                        if (oPath) {
                            this.moveOnSnakeLadder(oPath, nPlayerIndex, nPawn, nPureIndex, nPrevious);
                        } else {
                            this.aPawnPositions[nPlayerIndex][nPawn] = nPureIndex;
                            console.log('nPureIndex', nPureIndex, 'position', this.aPawnPositions[nPlayerIndex][nPawn]);
                            if (i === nPureIndex) {
                                this.checkSamePosition(nPureIndex);
                            } else {
                                this.container_pawns.bringToTop(pawn);
                            }
                        }
                    }
                }
            });
            this.tweens.add({
                targets: pawn,
                scaleX: 1,
                scaleY: 0.8,
                ease: "Power1",
                duration: (this.oGameManager.oSetting.nPawnMoveDelay - 50 || 335 - 50) / 2,
                yoyo: true,
                delay: nDelay,
            });
            const shouldJump = Math.abs(path.y - lastY) <= 1; // Allow small differences in y
            if (shouldJump && !oPath) {
                this.tweens.add({
                    targets: pawn,
                    y: path.y - 20,
                    duration: (this.oGameManager.oSetting.nPawnMoveDelay - 50 || 335 - 50) / 2,
                    delay: nDelay,
                    yoyo: true,
                });
            }
            lastY = path.y;
            nDelay += this.oGameManager.oSetting.nPawnMoveDelay || 335;
        }
    }
    sendToHome({ nPlayerIndex, nPawn }: { nPlayerIndex: number; nPawn: number }) {
        const pawn = this.aPawns[nPlayerIndex][nPawn];
        const pawnPosition = this.aPawnPositions[nPlayerIndex][nPawn];
        pawn.setScale(1);
        let delay = 0;
        this.oSoundManager.playSound(this.oSoundManager.snake_sound, false);
        for (let i = pawnPosition; i >= -1; i--) {
            const path = this.getPawnPosition(i);
            this.tweens.add({
                targets: pawn,
                x: path.x,
                y: path.y,
                duration: i === -1 ? 420 : 50,
                delay: delay,
                onComplete: () => {
                    this.aPawnPositions[nPlayerIndex][nPawn] = -1;
                    if (i === pawnPosition) {
                        this.checkSamePosition(pawnPosition);
                    }
                    pawn.setScale(1);
                    if (i === -1) {
                        this.checkSamePosition(-1);
                    } else {
                        this.container_pawns.bringToTop(pawn);
                    }
                }
            })
            delay += 50;
        }
    }
    checkIfSnakeLadder = (n: number) => this.oGameManager.aBoardPositions.find((pos) => pos.nHead === n);
    moveOnSnakeLadder({ nHead, nTail, path, type }: { nHead: number; nTail: number; path: number[]; type: string }, nPlayerIndex: number, nPawn: number, nPureIndex: number, nPrevious: number) {
        this.oSoundManager.playSound(type === 'snake' ? this.oSoundManager.snake_sound : this.oSoundManager.ladder_sound, false);
        const end = this.getPawnPosition(nTail);
        const pawn = this.aPawns[nPlayerIndex][nPawn];
        const nRows = Math.abs(Math.floor(nHead / 10) - Math.floor(nTail / 10));
        const nDuration = nRows * this.oGameManager.oSetting.nSnakeLadderTime || 300;
        pawn.setVisible(false);
        let path1;
        if (type === 'snake') {
            path1 = new Phaser.Curves.Path(pawn.x, pawn.y).splineTo([pawn.x, pawn.y, ...path, end.x, end.y]);
        } else {
            path1 = new Phaser.Curves.Path(pawn.x, pawn.y).lineTo(path[0], path[1]);
            for (let i = 2; i < path.length; i += 2) {
                path1.lineTo(path[i], path[i + 1]);
            }
            path1.lineTo(end.x, end.y);
        }
        const follower = this.add.follower(path1, pawn.x, pawn.y, pawn.texture.key);
        this.container_pawns.add(follower);
        follower.setScale(0.9);
        follower.startFollow({
            positionOnPath: true,
            duration: nDuration,
            verticalAdjust: true,
            onComplete: () => {
                pawn.setPosition(end.x, end.y);
                this.aPawnPositions[nPlayerIndex][nPawn] = nPureIndex;
                console.log('nPureIndex', nPureIndex, 'position', this.aPawnPositions[nPlayerIndex][nPawn]);
                this.checkSamePosition(nPrevious);
                this.checkSamePosition(nPureIndex);
                follower.destroy();
                pawn.setVisible(true);
            }
        });
    }
    checkSamePosition(position: number) {
        const aPawns = [];
        const aPlayerPawns = this.aPawnPositions;
        for (let i = 0; i < aPlayerPawns.length; i++) {
            const playerPawns = aPlayerPawns[i];
            for (let j = 0; j < playerPawns.length; j++) {
                const pawnPosition = playerPawns[j];
                if (pawnPosition === position) {
                    aPawns.push({ nPlayerIndex: i, nPawn: j, nPosition: position });
                }
            }
        }
        if (position === -1) {
            this.arrangeStartPositions(aPawns);
        } else {
            this.arrangePositions(aPawns);
        }
    }
    arrangeStartPositions(aPawns:{nPlayerIndex:number;nPawn:number;nPosition:number}[]) {
        const pawnCount = aPawns.length;
        const { x: centerX, y: startY } = this.getPawnPosition(-1);
        const horizontalSpacing = 15;
        const totalWidth = (pawnCount - 1) * horizontalSpacing;
        const startX = centerX - totalWidth / 2;
        for (let i = 0; i < pawnCount; i++) {
            const { nPlayerIndex, nPawn } = aPawns[i];
            const pawn = this.aPawns[nPlayerIndex][nPawn];
            const x = startX + i * horizontalSpacing;
            const y = startY + 15;
            pawn?.setPosition(x, y);
            pawn?.setScale(0.3);
        }
        this.arrangeDepths();
    }
    arrangePositions(aPawns:{nPlayerIndex:number;nPawn:number;nPosition:number}[]) {
        const pawnCount = aPawns.length;
        for (let i = 0; i < pawnCount; i++) {
            const { nPlayerIndex, nPawn, nPosition } = aPawns[i];
            const pawn = this.aPawns[nPlayerIndex][nPawn];
            const { x, y } = this.getPawnPosition(nPosition);
            const { x: offsetX, y: offsetY, scale } = this.oGameManager.getArrangeOffsets(pawnCount, i);
            pawn?.setPosition(x, y + offsetY);
            pawn?.setScale(scale);
        }
        this.arrangeDepths();
    }
    arrangeDepths() {
        const pawnsOnBoard: Phaser.GameObjects.Image[] = [];
        this.aPawns.forEach((aPawns, nPlayerIndex) => {
            aPawns.forEach((pawn, nPawn) => {
                const nPosition = this.aPawnPositions[nPlayerIndex][nPawn];
                pawnsOnBoard.push(pawn);
            })
        })
        pawnsOnBoard.sort((a, b) => (a.y === b.y) ? a.x - b.x : a.y - b.y);
        pawnsOnBoard.forEach((pawn, i) => this.container_pawns.moveTo(pawn, i));
    }
    disableExitButton() {
        this.popup_game_leave.setVisible(false);
        this.container_exit_prompt.setVisible(false);
        this.back_timer.setVisible(false);
        this.btn_exit_match_making.setVisible(false);
        this.btn_exit_match_making.disableInteractive();
        this.btn_exit_match_making.setTexture(assets.btn_exit_not);
    }
    setGameData({ eState, iUserTurn, nDice, nMaxPlayer, aParticipant, aWinner, nBoard, aBoardPositions, nBoardFee, eGameType, oSetting, nBoardColor, iRoomId, _id }: { eState: string; iUserTurn: string; nDice: number; nMaxPlayer: number; aParticipant: GameParticipant[]; aWinner: GameParticipant[]; nBoard: number; aBoardPositions: number[]; nBoardFee: number; eGameType: string; oSetting: GameSettings; nBoardColor: number; iRoomId: string; _id: string }) {
        window.parent.postMessage('Hello from iframe!', '*');
        this.setIsLoaded();
        this.isTurn = false;
        this.oGameManager.oSetting = oSetting;
        this.iGameId = _id;
        this.oGameManager.nMaxPlayer = nMaxPlayer;
        console.log('%c nBoard', 'color: #E3B34C', nBoard);
        this.board.setTexture(this.aBoardTextures[nBoard]);
        this.oGameManager.aBoardPositions = boardPath[nBoard];
        this.txt_room_id.setText(iRoomId);
        this.txt_global_room_id.setText(`Room Code : ${iRoomId}`);
        this.txt_game_type_and_amount.setText(`${eGameType.toUpperCase()} > Entry Amount : ${nBoardFee}`);
        this.nBoardColor = nBoardColor;
        this.setMatchMakingContainer(eState, aParticipant.length, nMaxPlayer);
        this.setParticipantData(aParticipant);
        if (aParticipant.length === nMaxPlayer) {
            this.setUserData();
            this.disableExitButton();
        }
        this.btn_sound_on.setVisible(true);
        if (iUserTurn) {
            const userData = this.players.get(iUserTurn);
            if (userData) {
                const { nPlayerColor } = userData;
                this.setDiceColor(nPlayerColor);
            }
        }
    }
    setMatchMakingContainer(eState: string, nParticipantCount:number, nMaxPlayer:number) {
        if (eState === 'waiting') {
            this.container_match_making.setVisible(true);
        } else if (eState === 'initialized') {
            this.container_match_making.setVisible(true);
        }
        else if (eState === 'playing') {
            if (nParticipantCount === nMaxPlayer) {
                this.startGamePlay();
            } else {
                this.popup.open({
                    confirm: false,
                    title: 'Oops!',
                    message: 'Something went wrong. Please try again.',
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
    setParticipantData(aParticipant:GameParticipant[]) {
        aParticipant?.forEach((participant) => {
            const { iUserId, sRootSocket } = participant;
            if (!this.players.has(iUserId)) {
                if (sRootSocket === this.oSocketManager.sRootSocket) {
                    this.mapUserData(iUserId, { ...participant, nPlayerIndex: 0, nPlayerColor: this.nBoardColor });
                    this.myUserId = iUserId;
                } else {
                    this.mapUserData(iUserId, { ...participant, nPlayerIndex: this.nOpponentIndex, nPlayerColor: 1 });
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
            this.aMatchMakingScreen[userData.nPlayerIndex]?.name?.setText(userData.sUserName);
            this.aMatchMakingScreen[userData.nPlayerIndex]?.nameBar?.setVisible(true);
            this.aMatchMakingScreen[userData.nPlayerIndex]?.avatar?.setTexture(userData.sImage);
            this.aMatchMakingScreen[userData.nPlayerIndex]?.avatar?.setDisplaySize(260, 260);
        })
    }
    setBoardWaitingCounter({ ttl, nMaxWaitingTime }: { ttl: number; nMaxWaitingTime: number }) {
        const shape = this.make.graphics();
        const mask = shape.createGeometryMask();
        this.back_timer.setMask(mask);
        const totalTime = (nMaxWaitingTime / 2) || 60000;
        let remainingTime = ttl; // Convert seconds to milliseconds
        if (totalTime <= remainingTime && this.players.size !== this.oGameManager.nMaxPlayer) {
            this.back_timer.setVisible(true);
        }
        const elapsedTime = totalTime - remainingTime;
        let start = 270 - (elapsedTime / totalTime) * -360;
        const end = -90;
        const drawSlice = () => {
            shape.clear();
            shape.slice(this.back_timer.x, this.back_timer.y, 110, Phaser.Math.DegToRad(start), Phaser.Math.DegToRad(end), false);
            shape.fillPath();
        };
        drawSlice();
        const timerInterval = setInterval(() => {
            if (!this.game && !this.scene) {
                clearInterval(timerInterval);
                return;
            }
            remainingTime -= 100;
            const elapsedTime = totalTime - remainingTime;
            start = 270 - (elapsedTime / totalTime) * -360;
            drawSlice();
            if (remainingTime <= totalTime) {
                this.back_timer.setVisible(false);
                this.enableExit();
                clearInterval(timerInterval);
            }
        }, 100);
        if (this.players.size === this.oGameManager.nMaxPlayer) {
            this.disableExitButton();
        }
    }
    setUserJoined(oData: { iUserId: string; sRootSocket: string; }) {
        if (!this.players.has(oData.iUserId)) {
            this.mapUserData(oData.iUserId, { ...oData, nPlayerIndex: this.nOpponentIndex, nPlayerColor: 1, avatar: assets.avatar_f_1 })
            this.setMatchmakingScreen();
            this.nOpponentIndex++;
        }
        if (oData.sRootSocket === this.oSocketManager.sRootSocket) {
            this.myUserId = oData.iUserId;
        }
        if (this.players.size === this.oGameManager.nMaxPlayer) {
            this.disableExitButton();
        }
    }
    setGameInitializeTimer({ ttl }: { ttl: number }) {
        this.disableExitButton();
        let time = ttl;
        this.txt_waiting_timer.setText('Game will Start in ' + time + 's ...');
        this.gameInitializeInterval = setInterval(() => {
            if (!this.game && !this.scene) {
                clearInterval(this.gameInitializeInterval);
                return;
            }
            time--;
            this.txt_waiting_timer.setText('Game will Start in ' + time + 's ...');
            if (time <= 0) clearInterval(this.gameInitializeInterval);
        }, 1000);
    }
    startGamePlay() {
        this.container_match_making.setVisible(false);
        this.container_game.setVisible(true);
        this.container_player_profiles.setVisible(true);
        this.container_pawns.setVisible(true);
        this.btn_sound_on.setY(120);
        this.btn_back.setInteractive();
        this.disableExitButton();
    }
    setGameInitializeTimerExpired({ nGameTime }: { nGameTime: number }) {
        this.startGamePlay();
        this.setUserData();
        // this.showInfoPopup();
        this.oSoundManager.playSound(this.oSoundManager.game_start_sound, false);
    }
    setUserData() {
        this.players.forEach((userData) => {
            const { nPlayerIndex, sUserName, nPlayerColor, nChips, nTurnMissed, sImage, aPawn, nMoves, nScore, sRootSocket, iUserId } = userData;
            this.aPlayerProfiles[nPlayerIndex]?.name.setText(sUserName);
            this.aPlayerProfiles[nPlayerIndex]?.avatar.setTexture(sImage);
            this.aPlayerProfiles[nPlayerIndex]?.coin.setText(String(nChips));
            this.aPlayerProfiles[nPlayerIndex]?.moves.setText(`Moves: ${nMoves || 0}`);
            this.aPlayerProfiles[nPlayerIndex]?.score.setText(`Score: ${nScore || 0}`);
            console.log('nScore', nScore, 'nMoves', nMoves);
            this.aPlayerProfiles[nPlayerIndex]?.profilePawn.setTexture(`profile_pawn_${nPlayerColor}`);
            for (let i = 0; i < nTurnMissed; i++) {
                this.aPlayerProfiles[nPlayerIndex].lifeContainer.list[i].setTexture(`life_1`);
            }
            if (sRootSocket === this.oSocketManager.sRootSocket) {
                this.myUserId = iUserId;
            }
            aPawn.forEach((nPawn: number, nIndex: number) => {
                this.aPawns[nPlayerIndex][nIndex]?.setTexture(`pawn${nPlayerColor}`);
                this.aPawns[nPlayerIndex][nIndex]?.setPosition(this.getPawnPosition(nPawn));
                this.aPawnPositions[nPlayerIndex][nIndex] = nPawn;
                this.checkSamePosition(nPawn);
            })
        })
    }
    setPlayerTurn({ iUserId, ttl, nTotalTurnTime, bDiceRolled, nDice, sHashToken, dTimeEvenSend, aMovablePawns }: { iUserId: string; ttl: number; nTotalTurnTime: number; bDiceRolled: boolean; nDice: number; sHashToken: string; dTimeEvenSend: number; aMovablePawns: number[] }, { aParticipant }: { aParticipant: GameParticipant[] }) {
        this.isTurn = true;
        setTimeout(() => { this.syncPawns(aParticipant); }, 100);
        this.sHashToken = sHashToken;
        const userData = this.players.get(iUserId);
        const { nPlayerIndex, nPlayerColor } = userData;
        this.setDiceColor(nPlayerColor);
        this.setTurnTimer(iUserId, ttl, nTotalTurnTime, dTimeEvenSend);
        if (nPlayerIndex === 0 && !bDiceRolled) {
            this.down_arrow.setVisible(true);
            this.dice.setInteractive(new Phaser.Geom.Rectangle(-35, -16, 200, 165), Phaser.Geom.Rectangle.Contains);
        } else {
            this.down_arrow.setVisible(false);
        }
        if (nPlayerIndex === 0 && bDiceRolled) {
            this.down_arrow.setVisible(false);
            setTimeout(() => this.setMoveablePawns(nPlayerIndex, aMovablePawns), 400);
        }
        if (nDice !== undefined) this.dice.setTexture(`dice_${nPlayerColor}`, nDice - 1);
    }
    setTurnTimer(iUserId:string, ttl:number, nTotalTurnTime:number, dTimeEvenSend:number) {
        // const difference = Math.abs(Date.now() - dTimeEvenSend);
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        const turn_timer = this.aPlayerProfiles[nPlayerIndex].turn_timer;
        this.resTurnTimer(nPlayerIndex, turn_timer, ttl, nTotalTurnTime);
    }
    resTurnTimer = (nPlayerIndex: number, turn_timer: Phaser.GameObjects.Image, ttl:number, nTotalTurnTime:number) => {
        this.resetTurnTimer();
        const shape = this.make.graphics();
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
            if (nPlayerIndex === 0) {
                start = 270 - progress * 360;
                end = -90;
            } else {
                start = -90;
                end = -90 + progress * 360;
            }
            shape.clear();
            shape.slice(turn_timer.x, turn_timer.y, 110, Phaser.Math.DegToRad(start), Phaser.Math.DegToRad(end), true);
            shape.fillPath();
        };
        drawSlice();
        this.turnInterval = setInterval(() => {
            try {
                if (!this.game && !this.scene) {
                    this.resetTurnTimer();
                    return;
                }
                if (remainingTime < 150) {
                    this.resetTurnTimer();
                    this.dice.disableInteractive();
                    this.hideAllRings();
                    this.disableInteractiveMyPawns();
                    this.down_arrow.setVisible(false);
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
                            if (this.oSoundManager && this.oSoundManager.beep_sound) {
                                this.oSoundManager.playSound(this.oSoundManager.beep_sound, false);
                            }
                            lastBeepTime = currentTime;
                        }
                    } else {
                        turn_timer.clearTint();
                    }
                }
            }
            catch (e) {
                console.log(e);
            }
        }, interval);
    };
    resetTurnTimer() {
        clearInterval(this.turnInterval);
        this.aPlayerProfiles.forEach(({ turn_timer }: { turn_timer: Phaser.GameObjects.Image }) => {
            turn_timer.clearTint();
            turn_timer.setVisible(false);
        })
    }
    setTurnMissed({ nTurnMissed, iUserId, nMaxTurnMissAllowed }: { nTurnMissed: number; iUserId: string; nMaxTurnMissAllowed: number }) {
        const userData = this.players.get(iUserId);
        const { nPlayerIndex } = userData;
        if (nTurnMissed >= nMaxTurnMissAllowed) console.log('%c ALL TURN MISSED FOR', 'color: #CE375C', iUserId);
        const life = this.aPlayerProfiles[nPlayerIndex].lifeContainer.list[nTurnMissed - 1];
        if (life) {
            this.tweens.add({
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
    setResultScreen({ aParticipant }: { aParticipant: GameParticipant[] }) {
        this.closeLeavePopup();
        this.popup.close();
        this.resetTurnTimer();
        this.down_arrow.setVisible(false);
        let isWonGame = false;
        aParticipant?.forEach((participant, i: number) => {
            const { iUserId, nRank, sUserName, sImage, eState, nLadders, nSnakes, sReason, nScore } = participant;
            this.oResultScreen.players[i].name.setText(sUserName);
            this.oResultScreen.players[i].score.setText(`Score: ${nScore || 0}`);
            this.oResultScreen.players[i].avatar.setTexture(sImage);
            const name_bar_texture = iUserId === this.myUserId ? assets.name_bar_0 : assets.name_bar_1;
            this.oResultScreen.players[i].bar.setTexture(name_bar_texture);
            if (iUserId === this.myUserId && eState === 'winner') {
                isWonGame = true;
            }
            if (eState !== 'winner') {
                switch (sReason) {
                    case 'Player left due to miss turn.':
                        this.oResultScreen.players[i].rank.setText('Auto Exit');
                        break;
                    case 'Left the board by quitting manually.':
                        this.oResultScreen.players[i].rank.setText('Left');
                        break;
                    case 'Better Luck Next Time!':
                        this.oResultScreen.players[i].rank.setText('Second');
                        break;
                    default:
                        console.log('%c sReason', 'color: #64C3EB', sReason);
                        this.oResultScreen.players[i].rank.setText('Second');
                        break;
                }
            } else if (eState === 'winner') {
                switch (nRank) {
                    case 1:
                        this.oResultScreen.players[i].rank.setText('First');
                        break;
                    case 2:
                        this.oResultScreen.players[i].rank.setText('Second');
                        break;
                    default:
                        console.log('%cINVALID RANK VALUE', 'color: #CE375C', nRank);
                        break;
                }
            }
            if (iUserId === this.myUserId) {
                this.oResultScreen.txt_ladders.setText(String(nLadders));
                this.oResultScreen.txt_snakes.setText(String(nSnakes));
            }
        })
        const win_texture = isWonGame ? assets.congratulations_text : assets.lost_text;
        this.oResultScreen.win_text.setTexture(win_texture);
        !isWonGame && this.oResultScreen.win_text.setPosition(config.centerX, this.oResultScreen.win_text.y + 20); // for the lost game only
        this.oResultScreen.txt_iRoomId.setText(this.txt_global_room_id.text);
        this.container_result.setVisible(true);
        this.btn_sound_on.setPosition(config.centerX - 100, config.height - 160);
        this.btn_sound_on.setScale(0.8);
        isWonGame ? this.takeScreenshot() : this.btn_menu.setInteractive();
    }
    takeScreenshot() {
        this.game.renderer.snapshot((image) => {
            const dataURL = image.src;
            const imageName = `${this.iGameId}.png`;
            this.presignImage(dataURL, imageName);
        });
    }
    presignImage(dataURL:string, imageName: string) {
        const myHeaders = new Headers();
        myHeaders.append("api-key", "0imfnc8mVLWwsAawjYr4Rx");
        const requestOptions = {
            method: "POST",
            headers: myHeaders,
            redirect: "follow"
        };
        fetch(`${this.oSocketManager.sRootUrl}/api/v1/ludo/result-presign-url?key=${this.iGameId}.png&sMedia=image`, requestOptions)
            .then((response) => response.text())
            .then((result) => this.s3Url(JSON.parse(result), dataURL))
            .catch((error) => console.error(error));
    }
    s3Url({ message, data }: { message: string; data: {sUrl:string} }, dataURL:string) {
        this.uploadImageToS3(data.sUrl, dataURL);
    }
    dataURLToBlob(dataURL: string) {
        const parts = dataURL.split(';base64,');
        const contentType = parts[0].split(':')[1];
        const raw = window.atob(parts[1]);
        const rawLength = raw.length;
        const uInt8Array = new Uint8Array(rawLength);
        for (let i = 0; i < rawLength; ++i) {
            uInt8Array[i] = raw.charCodeAt(i);
        }
        return new Blob([uInt8Array], { type: contentType });
    }
    uploadImageToS3(sUrl: string|URL, dataURL:string) {
        const blob = this.dataURLToBlob(dataURL);
        const xhr = new XMLHttpRequest();
        xhr.open('PUT', sUrl, true);
        xhr.setRequestHeader('Content-Type', blob.type);
        xhr.send(blob);
        xhr.onload = () => {
            if (xhr.status === 200) {
                console.log('%c Image uploaded successfully to S3', 'color: #64C3EB');
            } else {
                console.error('Error uploading image to S3:', xhr.status);
            }
            this.btn_menu.setInteractive();
        };
    }
    setPlayerLeft({ iUserId }: { iUserId: string }) {
        if (iUserId === this.myUserId) {
            this.throwBack();
        }
    }
    setKickOut({ message }: { message: string }) {
        this.popup.open({
            confirm: false,
            title: 'Game Cancelled',
            message: message.message,
            onConfirm: () => { this.throwBack() }
        });
    }
    setTieGame({ message, userData }: { message: string; userData: GameParticipant }) {
        userData?.forEach((user) => {
            const { userId, moves } = user;
            const userData = this.players.get(userId);
            const { nPlayerIndex } = userData;
            this.aPlayerProfiles[nPlayerIndex]?.moves.setText(`Moves: ${moves || 0}`);
        })
        this.popup.open({
            confirm: false,
            title: 'Tie Game',
            message: message?.message,
            onConfirm: () => { this.popup.close() }
        });
    }
    invalidAttempt() {
        this.popup.open({
            confirm: false,
            title: 'Invalid!',
            message: 'Something went wrong, Please try again',
            onConfirm: () => {
                this.throwBack();
            }
        });
    }
    setPing(pingTime: string|number) {
        this.txt_ping?.setText(pingTime + 'ms');
        pingTime >= 400 ? this.nPingCounter++ : this.nPingCounter = 0;
        if (this.nPingCounter >= 3) {
            console.log('%c Ping Counter Out of Range', 'color: #E3B34C', this.nPingCounter);
            this.showNetworkLost();
            setTimeout(() => this.throwBack(), 1000);
        }
    }
    showNetworkLost() {
        this.container_network.setVisible(true);
    }
    cleanup() {
        this.turnInterval && clearInterval(this.turnInterval);
        this.gameInitializeInterval && clearInterval(this.gameInitializeInterval);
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