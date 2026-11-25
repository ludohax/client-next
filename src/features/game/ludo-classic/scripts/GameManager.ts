import type { GameSettings } from '@/lib/models';
import type Level from '../scenes/Level';
export default class GameManager {
    declare oSetting: GameSettings;
    declare oScene: Level;
    declare nMaxPlayer: number;
    declare aPawnColor: number[];
    declare aBoardAngle: number[];
    declare nPawnScale: number;
    declare nPawnScaleHome: number;
    declare aPawns: number[][][];
    declare aGlobalPawns: number[][][];
    declare aHomes: number[][][];
    declare aPlayerProfile: { x: number; y: number; isRight: boolean; isUp: boolean; }[][];
    declare aColor: Record<number,number[]>[];
    declare aGhost: number[][];

    constructor(oScene: Level) {
        this.oScene = oScene;

        this.nMaxPlayer = 2;
        this.oSetting = {nPawnMoveDelay:305,nSnakeLadderTime:300,nInitializeTimer:0,nMaxWaitingTime:0};
        this.aPawnColor = [0, 1, 3, 2]; // 0:blue 1:red 2:yellow 3:green
        this.aBoardAngle = [0, -90, 180, 90];
        this.nPawnScale = 0.7;
        this.nPawnScaleHome = 0.8;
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
        this.aHomes = [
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
        this.aPlayerProfile = [
            [],
            [],
            [
                { x: 160, y: 1600, isRight: false, isUp: false },
                { x: 925, y: 285, isRight: true, isUp: true },
            ],
            [
                { x: 160, y: 1600, isRight: false, isUp: false },
                { x: 160, y: 285, isRight: false, isUp: true },
                { x: 925, y: 285, isRight: true, isUp: true },
            ],
            [
                { x: 160, y: 1600, isRight: false, isUp: false },
                { x: 160, y: 285, isRight: false, isUp: true },
                { x: 925, y: 285, isRight: true, isUp: true },
                { x: 925, y: 1600, isRight: true, isUp: false },
            ],
        ]
        this.aColor = [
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
        this.aGhost = [
            [],
            [],
            [0, 26],
            [0, 13, 26],
            [0, 13, 26, 39],
        ]
    }
    checkSafeHouse(nDestination: number) {
        if ([9, 14, 22, 27, 35, 40, 48].includes(nDestination)) {
            this.oScene.oSoundManager.playSound(this.oScene.oSoundManager.safe_house_sound, false);
        }
    }
    getPlayerProfileSpecs(nPlayer: number) {
        return this.aPlayerProfile[this.oScene.oGameManager.nMaxPlayer][nPlayer];
    }
    getColor(nColor: number) {
        return this.oScene.oGameManager.aColor[this.oScene.oGameManager.nMaxPlayer][nColor];
    }
    setPawnPosition(nPlayer: number, nPawn: number, nPosition: number) {
        this.oScene.oGameManager.aPawns[this.oScene.oGameManager.nMaxPlayer][nPlayer][nPawn] = nPosition;
    }
    getPawnPosition(nPlayer: number, nPawn: number) {
        return this.oScene.oGameManager.aPawns[this.oScene.oGameManager.nMaxPlayer][nPlayer][nPawn];
    }
    getGlobalPosition(nPlayer: number, nPawn: number) {
        return this.oScene.oGameManager.aGlobalPawns[this.oScene.oGameManager.nMaxPlayer][nPlayer][nPawn];
    }
    setGlobalPosition(nPlayer: number, nPawn: number, nPosition: number) {
        this.oScene.oGameManager.aGlobalPawns[this.oScene.oGameManager.nMaxPlayer][nPlayer][nPawn] = nPosition;
    }
    getHome(nPlayer: number, nPawn: number) {
        return this.oScene.oGameManager.aHomes[this.oScene.oGameManager.nMaxPlayer][nPlayer][nPawn];
    }
    getGhostPosition(nPlayer: number) {
        return this.oScene.oGameManager.aGhost[this.oScene.oGameManager.nMaxPlayer][nPlayer];
    }
    getAlignment(nPosition: number) {
        const aVertical = [0, 1, 2, 3, 4, 5, 51, 52, 53, 54, 55, 56, 57, 45, 46, 47, 48, 49, 50,
            19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 64, 65, 66, 67, 68, 69];
        return aVertical.includes(nPosition);
    }
    getArrangeOffsets(nCount: number, number: number) {
        const offsets = {
            1: [{ x: 0, y: 0, scale: this.nPawnScale }],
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
                { x: 0, y: 0, scale: 0.4 }, // center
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
                { x: -25, y: -25, scale: 0.4 },
                { x: -16.7, y: -16.7, scale: 0.4 },
                { x: -8.4, y: -8.4, scale: 0.4 },
                { x: 0, y: 0, scale: 0.4 }, // center
                { x: 8.4, y: 8.4, scale: 0.4 },
                { x: 16.7, y: 16.7, scale: 0.4 },
                { x: 25, y: 25, scale: 0.4 },
            ],
            8: [
                { x: -25, y: -25, scale: 0.4 },
                { x: -17.8, y: -17.8, scale: 0.4 },
                { x: -10.72, y: -10.72, scale: 0.4 },
                { x: -3.58, y: -3.58, scale: 0.4 },
                { x: 3.58, y: 3.58, scale: 0.4 },
                { x: 10.72, y: 10.72, scale: 0.4 },
                { x: 17.8, y: 17.8, scale: 0.4 },
                { x: 25, y: 25, scale: 0.4 },
            ],
            9: [
                { x: -25, y: -25, scale: 0.4 },
                { x: -18.75, y: -18.75, scale: 0.4 },
                { x: -12.5, y: -12.5, scale: 0.4 },
                { x: -6.25, y: -6.25, scale: 0.4 },
                { x: 0, y: 0, scale: 0.4 }, // center
                { x: 6.25, y: 6.25, scale: 0.4 },
                { x: 12.5, y: 12.5, scale: 0.4 },
                { x: 18.75, y: 18.75, scale: 0.4 },
                { x: 25, y: 25, scale: 0.4 },
            ],
            10: [
                { x: -25, y: -25, scale: 0.4 },
                { x: -19.45, y: -19.45, scale: 0.4 },
                { x: -13.9, y: -13.9, scale: 0.4 },
                { x: -8.35, y: -8.35, scale: 0.4 },
                { x: -2.8, y: -2.8, scale: 0.4 },
                { x: 2.8, y: 2.8, scale: 0.4 },
                { x: 8.35, y: 8.35, scale: 0.4 },
                { x: 13.9, y: 13.9, scale: 0.4 },
                { x: 19.45, y: 19.45, scale: 0.4 },
                { x: 25, y: 25, scale: 0.4 },
            ],
        };
        return offsets[nCount][number];
    }
    getGameType(eGameType) {
        switch (eGameType) {
            case 'classic':
                return 'Classic';
            case 'singleToken':
                return 'Single Token';
            default:
                return 'Classic';
        }
    }
}