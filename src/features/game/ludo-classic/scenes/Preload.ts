import Phaser from 'phaser';
// splash
const game_bg = '/media/game/ludo-assets/images/splash/game_bg.png';
// buttons
const btn_back = '/media/game/ludo-assets/images/buttons/btn_back.png';
const btn_close = '/media/game/ludo-assets/images/buttons/btn_close.png';
const back_timer = '/media/game/ludo-assets/images/buttons/back_timer.png';
const btn_exit = '/media/game/ludo-assets/images/buttons/btn_exit.png';
const btn_exit_disabled = '/media/game/ludo-assets/images/buttons/btn_exit_disabled.png';
const btn_menu = '/media/game/ludo-assets/images/buttons/btn_menu.png';
const btn_no = '/media/game/ludo-assets/images/buttons/btn_no.png';
const btn_sound_off = '/media/game/ludo-assets/images/buttons/btn_sound_off.png';
const btn_sound_on = '/media/game/ludo-assets/images/buttons/btn_sound_on.png';
const btn_yes = '/media/game/ludo-assets/images/buttons/btn_yes.png';
const btn_okay = '/media/game/ludo-assets/images/buttons/btn_okay.png';
// gameplay
const pawn_0 = '/media/game/ludo-assets/images/gameplay/pawns/pawn_0.png';
const pawn_1 = '/media/game/ludo-assets/images/gameplay/pawns/pawn_1.png';
const pawn_2 = '/media/game/ludo-assets/images/gameplay/pawns/pawn_2.png';
const pawn_3 = '/media/game/ludo-assets/images/gameplay/pawns/pawn_3.png';
const exit_0 = '/media/game/ludo-assets/images/gameplay/player-exit/exit_0.png';
const exit_1 = '/media/game/ludo-assets/images/gameplay/player-exit/exit_1.png';
const exit_2 = '/media/game/ludo-assets/images/gameplay/player-exit/exit_2.png';
const exit_3 = '/media/game/ludo-assets/images/gameplay/player-exit/exit_3.png';
const highlighter_0 = '/media/game/ludo-assets/images/gameplay/highlighter/highlighter_0.png';
const highlighter_1 = '/media/game/ludo-assets/images/gameplay/highlighter/highlighter_1.png';
const highlighter_2 = '/media/game/ludo-assets/images/gameplay/highlighter/highlighter_2.png';
const highlighter_3 = '/media/game/ludo-assets/images/gameplay/highlighter/highlighter_3.png';
const particle_0 = '/media/game/ludo-assets/images/gameplay/particles/particle_0.png';
const particle_1 = '/media/game/ludo-assets/images/gameplay/particles/particle_1.png';
const particle_2 = '/media/game/ludo-assets/images/gameplay/particles/particle_2.png';
const particle_3 = '/media/game/ludo-assets/images/gameplay/particles/particle_3.png';
const board = '/media/game/ludo-assets/images/gameplay/board.png';
const board_0 = '/media/game/ludo-assets/images/gameplay/board_0.png';
const board_2 = '/media/game/ludo-assets/images/gameplay/board_2.png';
const board_3 = '/media/game/ludo-assets/images/gameplay/board_3.png';
const moveable_ring = '/media/game/ludo-assets/images/gameplay/moveable_ring.png';
const game_timer_bg = '/media/game/ludo-assets/images/gameplay/game_timer_bg.png';
const pawn_ring = '/media/game/ludo-assets/images/gameplay/pawn_ring.png';
const star = '/media/game/ludo-assets/images/gameplay/star.png';
const cross = '/media/game/ludo-assets/images/gameplay/cross.png';
const dice0 = '/media/game/ludo-assets/images/gameplay/dice-sprite/dice-0.png';
const dice1 = '/media/game/ludo-assets/images/gameplay/dice-sprite/dice-1.png';
const dice2 = '/media/game/ludo-assets/images/gameplay/dice-sprite/dice-2.png';
const dice3 = '/media/game/ludo-assets/images/gameplay/dice-sprite/dice-3.png';
const diceSprite0 = '/media/game/ludo-assets/images/gameplay/dice-sprite/dice-sprite-0.png';
const diceSprite1 = '/media/game/ludo-assets/images/gameplay/dice-sprite/dice-sprite-1.png';
const diceSprite2 = '/media/game/ludo-assets/images/gameplay/dice-sprite/dice-sprite-2.png';
const diceSprite3 = '/media/game/ludo-assets/images/gameplay/dice-sprite/dice-sprite-3.png';
// avatars
const avatar_f_1 = '/media/game/ludo-assets/images/avatars/avatar_f_1.png';
const avatar_f_2 = '/media/game/ludo-assets/images/avatars/avatar_f_2.png';
const avatar_f_3 = '/media/game/ludo-assets/images/avatars/avatar_f_3.png';
const avatar_f_4 = '/media/game/ludo-assets/images/avatars/avatar_f_4.png';
const avatar_f_5 = '/media/game/ludo-assets/images/avatars/avatar_f_5.png';
const avatar_f_6 = '/media/game/ludo-assets/images/avatars/avatar_f_6.png';
const avatar_m_1 = '/media/game/ludo-assets/images/avatars/avatar_m_1.png';
const avatar_m_2 = '/media/game/ludo-assets/images/avatars/avatar_m_2.png';
const avatar_m_3 = '/media/game/ludo-assets/images/avatars/avatar_m_3.png';
const avatar_m_4 = '/media/game/ludo-assets/images/avatars/avatar_m_4.png';
const avatar_m_5 = '/media/game/ludo-assets/images/avatars/avatar_m_5.png';
const avatar_m_6 = '/media/game/ludo-assets/images/avatars/avatar_m_6.png';
// match making
const matchmaking_bg = '/media/game/ludo-assets/images/match-making/matchmaking_bg.png';
const multiplayer_bar = '/media/game/ludo-assets/images/match-making/multiplayer_bar.png';
const name_bar = '/media/game/ludo-assets/images/match-making/name_bar.png';
const new_user = '/media/game/ludo-assets/images/match-making/new_user.png';
const profile_border = '/media/game/ludo-assets/images/match-making/profile_border.png';
const room_code_bar = '/media/game/ludo-assets/images/match-making/room_code_bar.png';
const searching_bar = '/media/game/ludo-assets/images/match-making/searching_bar.png';
const vs_base = '/media/game/ludo-assets/images/match-making/vs_base.png';
const vs_shine = '/media/game/ludo-assets/images/match-making/vs_shine.png';
// player profile
const two_player_profile = '/media/game/ludo-assets/images/player-profile/two_player_profile.png';
const player_profile = '/media/game/ludo-assets/images/player-profile/player_profile.png';
const profile_avatar = '/media/game/ludo-assets/images/player-profile/profile_avatar.png';
const arrow = '/media/game/ludo-assets/images/player-profile/arrow.png';
const pawn_border = '/media/game/ludo-assets/images/player-profile/pawn_border.png';
const coin = '/media/game/ludo-assets/images/player-profile/coin.png';
const earth = '/media/game/ludo-assets/images/player-profile/earth.png';
const turn_timer = '/media/game/ludo-assets/images/player-profile/turn_timer.png';
const dice_box = '/media/game/ludo-assets/images/player-profile/dice_box.png';
const life_0 = '/media/game/ludo-assets/images/player-profile/life_0.png';
const life_1 = '/media/game/ludo-assets/images/player-profile/life_1.png';
// popup
const popup_bg = '/media/game/ludo-assets/images/popup/popup_bg.png';
const prompt_info = '/media/game/ludo-assets/images/popup/prompt_info.png';
const network_loader = '/media/game/ludo-assets/images/loader/network_loader.png';
const wifi_icon = '/media/game/ludo-assets/images/loader/wifi_icon.png';
// info popup
const single_token_info = '/media/game/ludo-assets/images/info-popup/single_token_info.png';
// wifi
const wifi_bg = '/media/game/ludo-assets/images/wifi/wifi_bg.png';
const wifi_0 = '/media/game/ludo-assets/images/wifi/wifi_0.png';
const wifi_1 = '/media/game/ludo-assets/images/wifi/wifi_1.png';
const wifi_2 = '/media/game/ludo-assets/images/wifi/wifi_2.png';
const wifi_3 = '/media/game/ludo-assets/images/wifi/wifi_3.png';
// result screen
const death_icon = '/media/game/ludo-assets/images/result-screen/death_icon.png';
const congratulations_text = '/media/game/ludo-assets/images/result-screen/congratulations-text.png';
const crown_0 = '/media/game/ludo-assets/images/result-screen/crown_0.png';
const crown_1 = '/media/game/ludo-assets/images/result-screen/crown_1.png';
const dislike_icon = '/media/game/ludo-assets/images/result-screen/dislike_icon.png';
const kill_icon = '/media/game/ludo-assets/images/result-screen/kill_icon.png';
const like_icon = '/media/game/ludo-assets/images/result-screen/like_icon.png';
const lost_text = '/media/game/ludo-assets/images/result-screen/lost_text.png';
const medal_icon = '/media/game/ludo-assets/images/result-screen/medal_icon.png';
const name_bar_0 = '/media/game/ludo-assets/images/result-screen/name_bar_0.png';
const name_bar_1 = '/media/game/ludo-assets/images/result-screen/name_bar_1.png';
const result_popup = '/media/game/ludo-assets/images/result-screen/result_popup.png';
const result_popup_2 = '/media/game/ludo-assets/images/result-screen/result_popup_2.png';
// sounds
const btn_sound = '/media/game/ludo-assets/sounds/btn_sound.wav';
const beep_sound = '/media/game/ludo-assets/sounds/beep.wav';
const dice_sound = '/media/game/ludo-assets/sounds/dice_roll.wav';
const end_sound = '/media/game/ludo-assets/sounds/end.wav';
const game_start_sound = '/media/game/ludo-assets/sounds/game_start.wav';
const home_sound = '/media/game/ludo-assets/sounds/home.wav';
const pawn_sound = '/media/game/ludo-assets/sounds/pawn_move.wav';
const safe_house_sound = '/media/game/ludo-assets/sounds/safe_house_sound.wav';
// fonts
const AdobeClean = '/media/game/ludo-assets/fonts/AdobeClean.otf';
const Aller = '/media/game/ludo-assets/fonts/Aller.ttf';
const CarterOne = '/media/game/ludo-assets/fonts/CarterOne.ttf';
const veriox = '/media/game/ludo-assets/fonts/veriox.ttf';
const VerioxBold = '/media/game/ludo-assets/fonts/VerioxBold.ttf';
import config from '../scripts/config';

export default class Preload extends Phaser.Scene {
    declare txt_progress: Phaser.GameObjects.Text;
    declare sGameId: string;
    declare sUserToken: string;
    declare sRootUrl: string;

    constructor() {
        super("Preload");
    }
    editorPreload() {
        // splash
        this.load.image('game_bg', game_bg);
        // buttons
        this.load.image('btn_back', btn_back);
        this.load.image('btn_close', btn_close);
        this.load.image('back_timer', back_timer);
        this.load.image('btn_exit', btn_exit);
        this.load.image('btn_exit_disabled', btn_exit_disabled);
        this.load.image('btn_menu', btn_menu);
        this.load.image('btn_no', btn_no);
        this.load.image('btn_sound_off', btn_sound_off);
        this.load.image('btn_sound_on', btn_sound_on);
        this.load.image('btn_yes', btn_yes);
        this.load.image('btn_okay', btn_okay);
        // gameplay
        this.load.image('pawn_0', pawn_0);
        this.load.image('pawn_1', pawn_1);
        this.load.image('pawn_2', pawn_2);
        this.load.image('pawn_3', pawn_3);
        this.load.image('highlighter_0', highlighter_0);
        this.load.image('highlighter_1', highlighter_1);
        this.load.image('highlighter_2', highlighter_2);
        this.load.image('highlighter_3', highlighter_3);
        this.load.image('exit_0', exit_0);
        this.load.image('exit_1', exit_1);
        this.load.image('exit_2', exit_2);
        this.load.image('exit_3', exit_3);
        this.load.image('particle_0', particle_0);
        this.load.image('particle_1', particle_1);
        this.load.image('particle_2', particle_2);
        this.load.image('particle_3', particle_3);
        this.load.image('board', board);
        this.load.image('board_0', board_0);
        this.load.image('board_2', board_2);
        this.load.image('board_3', board_3);
        this.load.image('moveable_ring', moveable_ring);
        this.load.image('game_timer_bg', game_timer_bg);
        this.load.image('pawn_ring', pawn_ring);
        this.load.image('star', star);
        this.load.image('cross', cross);
        this.load.spritesheet('dice_0', dice0, { frameWidth: 130, frameHeight: 130 });
        this.load.spritesheet('dice_1', dice1, { frameWidth: 130, frameHeight: 130 });
        this.load.spritesheet('dice_2', dice2, { frameWidth: 130, frameHeight: 130 });
        this.load.spritesheet('dice_3', dice3, { frameWidth: 130, frameHeight: 130 });
        this.load.spritesheet('dice_sprite_0', diceSprite0, { frameWidth: 170, frameHeight: 170 });
        this.load.spritesheet('dice_sprite_1', diceSprite1, { frameWidth: 170, frameHeight: 170 });
        this.load.spritesheet('dice_sprite_2', diceSprite2, { frameWidth: 170, frameHeight: 170 });
        this.load.spritesheet('dice_sprite_3', diceSprite3, { frameWidth: 170, frameHeight: 170 });
        // avatars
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
        // match making
        this.load.image('matchmaking_bg', matchmaking_bg);
        this.load.image('multiplayer_bar', multiplayer_bar);
        this.load.image('name_bar', name_bar);
        this.load.image('new_user', new_user);
        this.load.image('profile_border', profile_border);
        this.load.image('room_code_bar', room_code_bar);
        this.load.image('searching_bar', searching_bar);
        this.load.image('vs_base', vs_base);
        this.load.image('vs_shine', vs_shine);
        // player profile
        this.load.image('two_player_profile', two_player_profile);
        this.load.image('player_profile', player_profile);
        this.load.image('profile_avatar', profile_avatar);
        this.load.image('turn_timer', turn_timer);
        this.load.image('dice_box', dice_box);
        this.load.image('life_0', life_0);
        this.load.image('life_1', life_1);
        this.load.image('arrow', arrow);
        this.load.image('pawn_border', pawn_border);
        this.load.image('coin', coin);
        this.load.image('earth', earth);
        // popup
        this.load.image('popup_bg', popup_bg);
        this.load.image('prompt_info', prompt_info);
        this.load.image('network_loader', network_loader);
        this.load.image('wifi_icon', wifi_icon);
        // info popup
        this.load.image('single_token_info', single_token_info);
        // wifi
        this.load.image('wifi_bg', wifi_bg);
        this.load.image('wifi_0', wifi_0);
        this.load.image('wifi_1', wifi_1);
        this.load.image('wifi_2', wifi_2);
        this.load.image('wifi_3', wifi_3);
        // result screen
        this.load.image('death_icon', death_icon);
        this.load.image('congratulations_text', congratulations_text);
        this.load.image('crown_0', crown_0);
        this.load.image('crown_1', crown_1);
        this.load.image('dislike_icon', dislike_icon);
        this.load.image('kill_icon', kill_icon);
        this.load.image('like_icon', like_icon);
        this.load.image('lost_text', lost_text);
        this.load.image('medal_icon', medal_icon);
        this.load.image('name_bar_0', name_bar_0);
        this.load.image('name_bar_1', name_bar_1);
        this.load.image('result_popup', result_popup);
        this.load.image('result_popup_2', result_popup_2);
        // sounds
        this.load.audio('btn_sound', btn_sound);
        this.load.audio('beep_sound', beep_sound);
        this.load.audio('end_sound', end_sound);
        this.load.audio('dice_sound', dice_sound);
        this.load.audio('home_sound', home_sound);
        this.load.audio('pawn_sound', pawn_sound);
        this.load.audio('game_start_sound', game_start_sound);
        this.load.audio('safe_house_sound', safe_house_sound);
        // fonts
        this.load.font('AdobeClean', AdobeClean);
        this.load.font('Aller', Aller);
        this.load.font('CarterOne', CarterOne);
        this.load.font('veriox', veriox);
        this.load.font('VerioxBold', VerioxBold);
    }
    editorCreate() {
        const logo = this.add.image(config.centerX, config.centerY, 'logo');

        this.txt_progress = this.add.text(logo.x, 1300, "0%", { fontSize: '48px', fontFamily: config.fontFamily1, color: '#ffffff', align: 'center', fontStyle: 'bold' });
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