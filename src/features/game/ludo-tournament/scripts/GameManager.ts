import type { GameSettings } from '@/lib/models';
import type Level from '../scenes/Level';
export default class GameManager {
    declare oSetting: GameSettings;
    declare oScene: Level;
    declare nMaxPlayer: number;
    declare aPawnColor: number[];
    declare aColorCode: string[];
    declare aColorCodeNumber: number[];
    declare aBoardAngle: number[];
    declare aPawns: number[][][];
    declare aGlobalPawns: number[][][];

    constructor(oScene: Level) {
        this.oScene = oScene;

        this.nMaxPlayer = 4;
        this.oSetting = {nPawnMoveDelay:305,nSnakeLadderTime:300,nInitializeTimer:0,nMaxWaitingTime:0};
        this.aPawnColor = [0, 1, 3, 2]; // 0:blue 1:red 2:yellow 3:green
        this.aColorCode = ['#49b3fb', '#e3201c', '#fce200', '#31a148'];
        this.aColorCodeNumber = [0x49b3fb, 0xe3201c, 0xfce200, 0x31a148];
        this.aBoardAngle = [0, -90, 180, 90];
        this.aPawns = [
            [], [],
            [
                [0, 0, 0, 0],
                [0, 0, 0, 0],
            ],
            [
                [0, 0, 0, 0],
                [0, 0, 0, 0],
                [0, 0, 0, 0],
            ],
            [
                [0, 0, 0, 0],
                [0, 0, 0, 0],
                [0, 0, 0, 0],
                [0, 0, 0, 0],
            ],
        ]
        this.aGlobalPawns = [
            [], [],
            [
                [76, 77, 78, 79],
                [84, 85, 86, 87],
            ],
            [
                [76, 77, 78, 79],
                [80, 81, 82, 83],
                [84, 85, 86, 87],
            ],
            [
                [76, 77, 78, 79],
                [80, 81, 82, 83],
                [84, 85, 86, 87],
                [88, 89, 90, 91],
            ],
        ];
    }
    checkSafeHouse(nDestination: number) {
        if ([9, 14, 22, 27, 35, 40, 48].includes(nDestination)) {
            this.oScene.oSoundManager.playSound(this.oScene.oSoundManager.safe_house_sound, false);
        }
    }
    getPlayerProfileSpecs(nPlayer: number) {
        const aPlayerProfile = [
            [],
            [],
            [
                { x: 540, y: 1660, isRight: false, isUp: false },
                { x: 925, y: 265, isRight: true, isUp: true },
            ],
            [
                { x: 540, y: 1660, isRight: false, isUp: false },
                { x: 160, y: 265, isRight: false, isUp: true },
                { x: 925, y: 265, isRight: true, isUp: true },
            ],
            [
                { x: 540, y: 1660, isRight: false, isUp: false },
                { x: 160, y: 265, isRight: false, isUp: true },
                { x: 925, y: 265, isRight: true, isUp: true },
                { x: 925, y: 1620, isRight: true, isUp: false },
            ],
        ]
        return aPlayerProfile[this.oScene.oGameManager.nMaxPlayer][nPlayer];
    }
    getColor(nColor: number) {
        const aColor = [
            {},
            {},
            {
                0: [this.aPawnColor[0], this.aPawnColor[2]],
                1: [this.aPawnColor[1], this.aPawnColor[3]],
                2: [this.aPawnColor[2], this.aPawnColor[0]],
                3: [this.aPawnColor[3], this.aPawnColor[1]],
            },
            {
                0: [this.aPawnColor[0], this.aPawnColor[1], this.aPawnColor[2]],
                1: [this.aPawnColor[1], this.aPawnColor[2], this.aPawnColor[3]],
                2: [this.aPawnColor[2], this.aPawnColor[3], this.aPawnColor[0]],
                3: [this.aPawnColor[3], this.aPawnColor[0], this.aPawnColor[1]],
            },
            {
                0: [this.aPawnColor[0], this.aPawnColor[1], this.aPawnColor[2], this.aPawnColor[3]],
                1: [this.aPawnColor[1], this.aPawnColor[2], this.aPawnColor[3], this.aPawnColor[0]],
                2: [this.aPawnColor[2], this.aPawnColor[3], this.aPawnColor[0], this.aPawnColor[1]],
                3: [this.aPawnColor[3], this.aPawnColor[0], this.aPawnColor[1], this.aPawnColor[2]],
            }
        ];
        return aColor[this.oScene.oGameManager.nMaxPlayer][nColor];
    }
    setPawnPosition(nPlayer: number, nPawn: number, nPosition: number) {
        this.oScene.oGameManager.aPawns[this.nMaxPlayer][nPlayer][nPawn] = nPosition;
    }
    getPawnPosition(nPlayer: number, nPawn: number) {
        return this.oScene.oGameManager.aPawns[this.nMaxPlayer][nPlayer][nPawn];
    }
    getGlobalPosition(nPlayer: number, nPawn: number) {
        return this.oScene.oGameManager.aGlobalPawns[this.nMaxPlayer][nPlayer][nPawn];
    }
    setGlobalPosition(nPlayer: number, nPawn: number, nPosition: number) {
        this.oScene.oGameManager.aGlobalPawns[this.nMaxPlayer][nPlayer][nPawn] = nPosition;
    }
    getHome(nPlayer: number, nPawn: number) {
        const aHomes = [
            [], [],
            [
                [76, 77, 78, 79],
                [84, 85, 86, 87],
            ],
            [
                [76, 77, 78, 79],
                [80, 81, 82, 83],
                [84, 85, 86, 87],
            ],
            [
                [76, 77, 78, 79],
                [80, 81, 82, 83],
                [84, 85, 86, 87],
                [88, 89, 90, 91],
            ],
        ];
        return aHomes[this.oScene.oGameManager.nMaxPlayer][nPlayer][nPawn];
    }
    getAlignment(nPosition: number) {
        const aVertical = [0, 1, 2, 3, 4, 5, 51, 52, 53, 54, 55, 56, 57, 45, 46, 47, 48, 49, 50,
            19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 64, 65, 66, 67, 68, 69];
        return aVertical.includes(nPosition);
    }
    getArrangeOffsets(nCount: number, number: number) {
        const offsets = {
            1: [{ x: 0, y: 0, scale: 0.65 }],
            2: [{ x: -15, y: -15, scale: 0.5 }, { x: 15, y: 15, scale: 0.5 }],
            3: [{ x: -20, y: -20, scale: 0.4 }, { x: 0, y: 0, scale: 0.4 }, { x: 20, y: 20, scale: 0.4 }],
            4: [
                { x: -25, y: -25, scale: 0.4 },
                { x: -8.5, y: -8.5, scale: 0.4 },
                { x: 8.5, y: 8.5, scale: 0.4 },
                { x: 25, y: 25, scale: 0.4 },
            ],
            5: [
                { x: -25, y: -25, scale: 0.4 },
                { x: -12.5, y: -12.5, scale: 0.4 },
                { x: 0, y: 0, scale: 0.4 },
                { x: 12.5, y: 12.5, scale: 0.4 },
                { x: 25, y: 25, scale: 0.4 },
            ],
            6: [
                { x: -25, y: -25, scale: 0.4 },
                { x: -15, y: -15, scale: 0.4 },
                { x: -5, y: -5, scale: 0.4 },
                { x: 5, y: 5, scale: 0.4 },
                { x: 15, y: 15, scale: 0.4 },
                { x: 25, y: 25, scale: 0.4 },
            ],
            7: [
                { x: -15, y: -8, scale: 0.4 },
                { x: -5, y: -8, scale: 0.4 },
                { x: 5, y: -8, scale: 0.4 },
                { x: 15, y: -8, scale: 0.4 },
                { x: -10, y: 8, scale: 0.4 },
                { x: 0, y: 8, scale: 0.4 },
                { x: 10, y: 8, scale: 0.4 },
            ],
            8: [
                { x: -15, y: -8, scale: 0.4 },
                { x: -5, y: -8, scale: 0.4 },
                { x: 5, y: -8, scale: 0.4 },
                { x: 15, y: -8, scale: 0.4 },
                { x: -15, y: 8, scale: 0.4 },
                { x: -5, y: 8, scale: 0.4 },
                { x: 5, y: 8, scale: 0.4 },
                { x: 15, y: 8, scale: 0.4 },
            ],
        };
        return offsets[nCount][number];
    }
}