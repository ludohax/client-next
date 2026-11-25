import Phaser from 'phaser';
const gameBg = '/media/game/snl/assets/images/game-background.png';
const board_0 = '/media/game/snl/assets/images/gameplay/boards/board_0.png';
const board_1 = '/media/game/snl/assets/images/gameplay/boards/board_1.png';
const board_2 = '/media/game/snl/assets/images/gameplay/boards/board_2.png';
const board_3 = '/media/game/snl/assets/images/gameplay/boards/board_3.png';
const board_4 = '/media/game/snl/assets/images/gameplay/boards/board_4.png';
const pawn0 = '/media/game/snl/assets/images/gameplay/pawns/pawn_0.png';
const pawn1 = '/media/game/snl/assets/images/gameplay/pawns/pawn_1.png';
const pawn2 = '/media/game/snl/assets/images/gameplay/pawns/pawn_2.png';
const pawn3 = '/media/game/snl/assets/images/gameplay/pawns/pawn_3.png';
const dice0 = '/media/game/snl/assets/sprites/dice-sprite/dice-0.png';
const dice1 = '/media/game/snl/assets/sprites/dice-sprite/dice-1.png';
const dice2 = '/media/game/snl/assets/sprites/dice-sprite/dice-2.png';
const dice3 = '/media/game/snl/assets/sprites/dice-sprite/dice-3.png';
const diceSprite0 = '/media/game/snl/assets/sprites/dice-sprite/dice-sprite-0.png';
const diceSprite1 = '/media/game/snl/assets/sprites/dice-sprite/dice-sprite-1.png';
const diceSprite2 = '/media/game/snl/assets/sprites/dice-sprite/dice-sprite-2.png';
const diceSprite3 = '/media/game/snl/assets/sprites/dice-sprite/dice-sprite-3.png';
const down_arrow = '/media/game/snl/assets/images/gameplay/down_arrow.png';
const moveable_ring = '/media/game/snl/assets/images/gameplay/moveable_ring.png';
const boxBottom = '/media/game/snl/assets/images/player-profile/box_bottom.png';
const profile_pawn_0 = '/media/game/snl/assets/images/player-profile/profile_pawn_0.png';
const profile_pawn_1 = '/media/game/snl/assets/images/player-profile/profile_pawn_1.png';
const profile_pawn_2 = '/media/game/snl/assets/images/player-profile/profile_pawn_2.png';
const profile_pawn_3 = '/media/game/snl/assets/images/player-profile/profile_pawn_3.png';
const life_0 = '/media/game/snl/assets/images/player-profile/life_0.png';
const life_1 = '/media/game/snl/assets/images/player-profile/life_1.png';
const player_avatar = '/media/game/snl/assets/images/player-profile/player_avatar.png';
const coin = '/media/game/snl/assets/images/player-profile/coin.png';
const earth = '/media/game/snl/assets/images/player-profile/earth.png';
const turn_timer = '/media/game/snl/assets/images/player-profile/turn_timer.png';
const score_bg = '/media/game/snl/assets/images/player-profile/score_bg.png';
const avatar_f_1 = '/media/game/snl/assets/images/player-profile/avatars/avatar_f_1.png';
const avatar_f_2 = '/media/game/snl/assets/images/player-profile/avatars/avatar_f_2.png';
const avatar_f_3 = '/media/game/snl/assets/images/player-profile/avatars/avatar_f_3.png';
const avatar_f_4 = '/media/game/snl/assets/images/player-profile/avatars/avatar_f_4.png';
const avatar_f_5 = '/media/game/snl/assets/images/player-profile/avatars/avatar_f_5.png';
const avatar_f_6 = '/media/game/snl/assets/images/player-profile/avatars/avatar_f_6.png';
const avatar_m_1 = '/media/game/snl/assets/images/player-profile/avatars/avatar_m_1.png';
const avatar_m_2 = '/media/game/snl/assets/images/player-profile/avatars/avatar_m_2.png';
const avatar_m_3 = '/media/game/snl/assets/images/player-profile/avatars/avatar_m_3.png';
const avatar_m_4 = '/media/game/snl/assets/images/player-profile/avatars/avatar_m_4.png';
const avatar_m_5 = '/media/game/snl/assets/images/player-profile/avatars/avatar_m_5.png';
const avatar_m_6 = '/media/game/snl/assets/images/player-profile/avatars/avatar_m_6.png';
const matchMakingBg = '/media/game/snl/assets/images/match-making/match-making-bg.png';
const searchPlayerBar = '/media/game/snl/assets/images/match-making/search-player-bar.png';
const roomCodeBar = '/media/game/snl/assets/images/match-making/room_code_bar.png';
const realTimeBar = '/media/game/snl/assets/images/match-making/realTimeBar.png';
const newUser = '/media/game/snl/assets/images/match-making/new_user.png';
const profile_bar = '/media/game/snl/assets/images/match-making/profile_bar.png';
const profile = '/media/game/snl/assets/images/match-making/profile.png';
const profile_name_bar = '/media/game/snl/assets/images/match-making/profile_name_bar.png';
const vs_base = '/media/game/snl/assets/images/match-making/vs_base.png';
const vs_shine = '/media/game/snl/assets/images/match-making/vs_shine.png';
// result screen
const result_popup = '/media/game/snl/assets/images/result-screen/result_popup.png';
const btn_menu = '/media/game/snl/assets/images/result-screen/btn_menu.png';
const congratulations_text = '/media/game/snl/assets/images/result-screen/congratulations-text.png';
const lost_text = '/media/game/snl/assets/images/result-screen/lost_text.png';
const crown_0 = '/media/game/snl/assets/images/result-screen/crown_0.png';
const crown_1 = '/media/game/snl/assets/images/result-screen/crown_1.png';
const dislike_icon = '/media/game/snl/assets/images/result-screen/dislike_icon.png';
const like_icon = '/media/game/snl/assets/images/result-screen/like_icon.png';
const medal_icon = '/media/game/snl/assets/images/result-screen/medal_icon.png';
const name_bar_0 = '/media/game/snl/assets/images/result-screen/name_bar_0.png';
const name_bar_1 = '/media/game/snl/assets/images/result-screen/name_bar_1.png';
const total_ladders = '/media/game/snl/assets/images/result-screen/total_ladders.png';
const total_snakes = '/media/game/snl/assets/images/result-screen/total_snakes.png';
const xp_icon = '/media/game/snl/assets/images/result-screen/xp_icon.png';
// buttons
const btn_popup = '/media/game/snl/assets/images/buttons/btn_popup.png';
const btn_back = '/media/game/snl/assets/images/buttons/btn_back.png';
const back_timer = '/media/game/snl/assets/images/buttons/back_timer.png';
const btn_sound_off = '/media/game/snl/assets/images/buttons/btn_sound_off.png';
const btn_sound_on = '/media/game/snl/assets/images/buttons/btn_sound_on.png';
const btn_exit = '/media/game/snl/assets/images/buttons/btn_exit.png';
const btn_exit_not = '/media/game/snl/assets/images/buttons/btn_exit_not.png';
const btn_yes = '/media/game/snl/assets/images/buttons/btn_yes.png';
const btn_no = '/media/game/snl/assets/images/buttons/btn_no.png';
const btn_close = '/media/game/snl/assets/images/buttons/btn_close.png';
// popup
const popup_quit = '/media/game/snl/assets/images/popups/popup_quit.png';
const popup_prompt = '/media/game/snl/assets/images/popups/popup_prompt.png';
const popup_info = '/media/game/snl/assets/images/popups/popup_info.png';
// sounds
const beep_sound = '/media/game/snl/assets/sounds/beep.wav';
const btn_sound = '/media/game/snl/assets/sounds/btn_sound.wav';
const dice_sound = '/media/game/snl/assets/sounds/dice_roll.wav';
const game_start_sound = '/media/game/snl/assets/sounds/game_start.wav';
const ladder_sound = '/media/game/snl/assets/sounds/ladder.wav';
const pawn_sound = '/media/game/snl/assets/sounds/pawn_move.wav';
const snake_sound = '/media/game/snl/assets/sounds/snake.wav';
// network
const wifi_icon = '/media/game/snl/assets/images/wifi_icon.png';
const network_loader = '/media/game/snl/assets/images/network_loader.png';
import config from '../scripts/config';
// fonts
const CarterOne = '/media/game/snl/assets/fonts/CarterOne.ttf';
const ACTexto = '/media/game/snl/assets/fonts/ACTexto.otf';
const Marsden = '/media/game/snl/assets/fonts/Marsden.ttf';
const MYRIADPRO = '/media/game/snl/assets/fonts/MYRIADPRO.OTF';

export default class Preload extends Phaser.Scene {
    declare txt_progress: Phaser.GameObjects.Text;
    declare sGameId: string;
    declare sUserToken: string;
    declare sRootUrl: string;

    constructor() {
        super("Preload");
    }
    editorPreload() {
        this.load.image('gameBg', gameBg);
        this.load.image('matchMakingBg', matchMakingBg);
        this.load.image('board_0', board_0);
        this.load.image('board_1', board_1);
        this.load.image('board_2', board_2);
        this.load.image('board_3', board_3);
        this.load.image('board_4', board_4);
        this.load.image('pawn0', pawn0);
        this.load.image('pawn1', pawn1);
        this.load.image('pawn2', pawn2);
        this.load.image('pawn3', pawn3);
        this.load.image('pawn3', pawn3);
        this.load.image('searchPlayerBar', searchPlayerBar);
        this.load.image('roomCodeBar', roomCodeBar);
        this.load.image('realTimeBar', realTimeBar);
        this.load.image('boxBottom', boxBottom);
        this.load.image('profile_pawn_0', profile_pawn_0);
        this.load.image('profile_pawn_1', profile_pawn_1);
        this.load.image('profile_pawn_2', profile_pawn_2);
        this.load.image('profile_pawn_3', profile_pawn_3);
        this.load.image('life_0', life_0);
        this.load.image('life_1', life_1);
        this.load.image('player_avatar', player_avatar);
        this.load.image('coin', coin);
        this.load.image('earth', earth);
        this.load.image('turn_timer', turn_timer);
        this.load.image('score_bg', score_bg);
        this.load.image('avatar-f-1', avatar_f_1);
        this.load.image('avatar-f-2', avatar_f_2);
        this.load.image('avatar-f-3', avatar_f_3);
        this.load.image('avatar-f-4', avatar_f_4);
        this.load.image('avatar-f-5', avatar_f_5);
        this.load.image('avatar-f-6', avatar_f_6);
        this.load.image('avatar-m-1', avatar_m_1);
        this.load.image('avatar-m-2', avatar_m_2);
        this.load.image('avatar-m-3', avatar_m_3);
        this.load.image('avatar-m-4', avatar_m_4);
        this.load.image('avatar-m-5', avatar_m_5);
        this.load.image('avatar-m-6', avatar_m_6);
        this.load.image('down_arrow', down_arrow);
        this.load.image('moveable_ring', moveable_ring);
        this.load.image('newUser', newUser);
        this.load.image('profile_bar', profile_bar);
        this.load.image('profile', profile);
        this.load.image('profile_name_bar', profile_name_bar);
        this.load.image('vs_base', vs_base);
        this.load.image('vs_shine', vs_shine);
        // result screen
        this.load.image('result_popup', result_popup);
        this.load.image('btn_menu', btn_menu);
        this.load.image('btn_sound_off', btn_sound_off);
        this.load.image('btn_sound_on', btn_sound_on);
        this.load.image('btn_exit', btn_exit);
        this.load.image('btn_exit_not', btn_exit_not);
        this.load.image('btn_yes', btn_yes);
        this.load.image('btn_no', btn_no);
        this.load.image('btn_close', btn_close);
        this.load.image('congratulations_text', congratulations_text);
        this.load.image('lost_text', lost_text);
        this.load.image('crown_0', crown_0);
        this.load.image('crown_1', crown_1);
        this.load.image('dislike_icon', dislike_icon);
        this.load.image('like_icon', like_icon);
        this.load.image('medal_icon', medal_icon);
        this.load.image('name_bar_0', name_bar_0);
        this.load.image('name_bar_1', name_bar_1);
        this.load.image('total_ladders', total_ladders);
        this.load.image('total_snakes', total_snakes);
        this.load.image('xp_icon', xp_icon);
        this.load.image('btn_popup', btn_popup);
        this.load.image('btn_back', btn_back);
        this.load.image('back_timer', back_timer);
        this.load.image('popup_quit', popup_quit);
        this.load.image('popup_prompt', popup_prompt);
        this.load.image('popup_info', popup_info);
        // network
        this.load.image('wifi_icon', wifi_icon);
        this.load.image('network_loader', network_loader);

        this.load.spritesheet('dice_0', dice0, { frameWidth: 130, frameHeight: 130 });
        this.load.spritesheet('dice_1', dice1, { frameWidth: 130, frameHeight: 130 });
        this.load.spritesheet('dice_2', dice2, { frameWidth: 130, frameHeight: 130 });
        this.load.spritesheet('dice_3', dice3, { frameWidth: 130, frameHeight: 130 });
        this.load.spritesheet('dice_sprite_0', diceSprite0, { frameWidth: 170, frameHeight: 170 });
        this.load.spritesheet('dice_sprite_1', diceSprite1, { frameWidth: 170, frameHeight: 170 });
        this.load.spritesheet('dice_sprite_2', diceSprite2, { frameWidth: 170, frameHeight: 170 });
        this.load.spritesheet('dice_sprite_3', diceSprite3, { frameWidth: 170, frameHeight: 170 });

        //sounds
        this.load.audio('beep_sound', beep_sound);
        this.load.audio('btn_sound', btn_sound);
        this.load.audio('dice_sound', dice_sound);
        this.load.audio('game_start_sound', game_start_sound);
        this.load.audio('ladder_sound', ladder_sound);
        this.load.audio('pawn_sound', pawn_sound);
        this.load.audio('snake_sound', snake_sound);

        // fonts
        this.load.font('CarterOne', CarterOne);
        this.load.font('ACTexto', ACTexto);
        this.load.font('Marsden', Marsden);
        this.load.font('MYRIADPRO', MYRIADPRO);
    }
    editorCreate() {
        const logo = this.add.image(config.centerX, config.centerY, 'logo');

        this.txt_progress = this.add.text(logo.x, 1300, "0%", { fontSize: '48px', fontFamily: config.fontFamily4, color: '#ffffff', align: 'center' });
        this.txt_progress.setOrigin(0.5, 0.5);
    }
    init({ sGameId, sUserToken, sRootUrl }: { sGameId: string; sUserToken: string; sRootUrl: string }) {
        this.sGameId = sGameId;
        this.sUserToken = sUserToken;
        this.sRootUrl = sRootUrl;
    }
    preload() {

        this.editorCreate();
        this.editorPreload();

        this.load.on(Phaser.Loader.Events.PROGRESS, (progress: number) => {
            this.txt_progress.setText(`${Math.round(progress * 100)}%`)
        });
        const data = {
            sGameId: this.sGameId,
            sUserToken: this.sUserToken,
            sRootUrl: this.sRootUrl
        };
        this.load.on(Phaser.Loader.Events.COMPLETE, () => this.scene.start("Level", data));

    }

}