import type { GameSettings } from '@/lib/models';
import type Level from '../scenes/Level';
export default class GameManager {
    declare oSetting: GameSettings;
    declare oScene: Level;
    declare nMaxPlayer: number;
    declare nRowDuration: number;

    constructor(oScene: Level) {
        this.oScene = oScene;

        this.nMaxPlayer = 2;
        this.nRowDuration = 300;
        this.oSetting = {nPawnMoveDelay:305,nSnakeLadderTime:300,nInitializeTimer:0,nMaxWaitingTime:0};
        this.aBoardPositions = [];
    }
    getArrangeOffsets(nCount: number, number: number) {
        const offsets = {
            1: [{ x: 0, y: 0, scale: 0.9 }],
            2: [{ x: -20, y: -20, scale: 0.5 }, { x: 20, y: 20, scale: 0.5 }],
            3: [{ x: -35, y: -35, scale: 0.5 }, { x: 0, y: 0, scale: 0.5 }, { x: 35, y: 35, scale: 0.5 }],
            4: [
                { x: -35, y: -35, scale: 0.5 },
                { x: -11.67, y: -11.67, scale: 0.5 },
                { x: 11.67, y: 11.67, scale: 0.5 },
                { x: 35, y: 35, scale: 0.5 },
            ],
            5: [
                { x: -35, y: -35, scale: 0.5 },
                { x: -17.5, y: -17.5, scale: 0.5 },
                { x: 0, y: 0, scale: 0.5 },
                { x: 17.5, y: 17.5, scale: 0.5 },
                { x: 35, y: 35, scale: 0.5 },
            ],
            6: [
                { x: -35, y: -35, scale: 0.5 },
                { x: -21, y: -21, scale: 0.5 },
                { x: -7, y: -7, scale: 0.5 },
                { x: 7, y: 7, scale: 0.5 },
                { x: 21, y: 21, scale: 0.5 },
                { x: 35, y: 35, scale: 0.5 },
            ],
            7: [
                { x: -15, y: -8, scale: 0.5 },
                { x: -5, y: -8, scale: 0.5 },
                { x: 5, y: -8, scale: 0.5 },
                { x: 15, y: -8, scale: 0.5 },
                { x: -10, y: 8, scale: 0.5 },
                { x: 0, y: 8, scale: 0.5 },
                { x: 10, y: 8, scale: 0.5 },
            ],
            8: [
                { x: -15, y: -8, scale: 0.5 },
                { x: -5, y: -8, scale: 0.5 },
                { x: 5, y: -8, scale: 0.5 },
                { x: 15, y: -8, scale: 0.5 },
                { x: -15, y: 8, scale: 0.5 },
                { x: -5, y: 8, scale: 0.5 },
                { x: 5, y: 8, scale: 0.5 },
                { x: 15, y: 8, scale: 0.5 },
            ],
        };
        return offsets[nCount][number];
    }
}