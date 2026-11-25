import type { GameParticipant, BoardState } from '@/lib/models';
import type Level from '../scenes/Level';
import io from 'socket.io-client';
import CryptoJS from 'crypto-js';

type EncryptedPacket = {iv:string;content:string};
type GameEvent = {sEventName:'resUserJoined';oData:Parameters<Level['setUserJoined']>[0];oBoard:BoardState} |
{sEventName:'resBoardWaitingCounter';oData:Parameters<Level['setBoardWaitingCounter']>[0];oBoard:BoardState} |
{sEventName:'resGameInitializeTimer';oData:Parameters<Level['setGameInitializeTimer']>[0];oBoard:BoardState} |
{sEventName:'resGameInitializeTimerExpired';oData:Parameters<Level['setGameInitializeTimerExpired']>[0];oBoard:BoardState} |
{sEventName:'resKickOut';oData:Parameters<Level['setKickOut']>[0];oBoard:BoardState} |
{sEventName:'resPlayerTurn';oData:Parameters<Level['setPlayerTurn']>[0];oBoard:BoardState} |
{sEventName:'resTurnMissed';oData:Parameters<Level['setTurnMissed']>[0];oBoard:BoardState};
export default class SocketManager {
    declare oScene: Level;
    declare iGameId: string;
    declare sUserToken: string;
    declare sRootUrl: string;
    declare secretKey: string;
    declare socketTimeout: NodeJS.Timeout | null;
    declare socket: import("socket.io-client").Socket;
    declare sRootSocket: string;
    declare emit: (event:string,payload?:Record<string,unknown>)=>void;
    declare pingInterval: NodeJS.Timeout;

    constructor(oScene: Level, iGameId: string, sUserToken: string, sRootUrl: string) {
        this.oScene = oScene;
        this.iGameId = iGameId;
        this.sUserToken = sUserToken;
        this.sRootUrl = sRootUrl;
        this.secretKey = process.env.NEXT_PUBLIC_SNL_PROTOCOL_KEY || '';
        if (!this.secretKey) throw new Error('Missing SNL protocol key');
        this.socketTimeout = null;

        this.socket = io(this.sRootUrl?.toString(), {
            transports: ["websocket", "polling"],
            query: {
                authorization: this.sUserToken?.toString()
            }
        })
        this.socket.on("connect", () => {
            this.sRootSocket = this.socket.id ?? '';
            console.log("Connected to Socket :: ", this.socket.id);
            this.socketTimeout = setTimeout(() => {
                window.parent.postMessage('Hello from iframe!', '*');
                this.oScene.setIsLoaded();
                this.oScene.popup.open({
                    confirm: false,
                    title: 'Error!',
                    message: 'Unable to connect the server, Please try again later',
                    onConfirm: () => {
                        this.oScene.throwBack();
                    }
                });
            }, 15 * 1000);
        });
        this.socket.on("disconnect", () => {
            console.log("Disconnected from Socket");
            this.oScene.throwBack();
        });
        this.socket.on("reconnect", () => {
            console.log("Reconnected to Socket");
            this.oScene.throwBack();
        });
        this.socket.on("connect_error", (error) => {
            console.error("Error while connecting to the server:", error);
            window.parent.postMessage('Hello from iframe!', '*');
            this.oScene.setIsLoaded();
            this.oScene.popup.open({
                confirm: false,
                title: 'Error!',
                message: 'Something went wrong, Please try again later',
                onConfirm: () => {
                    this.oScene.throwBack();
                }
            });
        });
        this.socket.on(this.iGameId, (data) => {
            try {
                this.onReceive(this.decrypt(data));
            } catch (error) {
                this.oScene.throwBack();
            }
        });
        this.socket.emit("reqJoinBoard", { iBoardId: this.iGameId }, (error:unknown, callback:EncryptedPacket) => {
            console.log(`%c reqJoinBoard`, 'color: #64C3EB', { iBoardId: this.iGameId });
            if(this.socketTimeout) clearTimeout(this.socketTimeout);
            if (callback) {
                this.onReqJoinBoard(this.decrypt(callback));
            } else if (error) {
                window.parent.postMessage('Hello from iframe!', '*');
                this.oScene.setIsLoaded();
                console.log('%cerror', 'color: #CE375C', error);
                this.oScene.popup.open({
                    confirm: false,
                    title: 'Error!',
                    message: (error instanceof Error && error.message) || 'Error while joining the board, please try again',
                    onConfirm: () => {
                        this.oScene.throwBack();
                    }
                });
            } else {
                window.parent.postMessage('Hello from iframe!', '*');
                this.oScene.setIsLoaded();
                this.oScene.popup.open({
                    confirm: false,
                    title: 'Error!',
                    message: 'Something went wrong, Please try again later',
                    onConfirm: () => {
                        this.oScene.throwBack();
                    }
                });
            }
        });

        // For Requesting Socket Emits
        this.emit = (sEventName, oData = {}) => {
            console.log(`%c ${sEventName}`, 'color: #64C3EB', oData);
            const sData = this.encrypt(JSON.stringify({ sEventName, oData }));
            this.socket.emit(this.iGameId, sData, (error:unknown,response:unknown) => {
            });
        };

        this.reqPingCheck();
        this.pingInterval = setInterval(() => {
            if (this.oScene.scene && this.oScene.game) {
                clearInterval(this.pingInterval);
            }
            this.reqPingCheck();
        }, 1000);
    }
    isSocketID(aParticipant:GameParticipant[]) {
        return aParticipant.find((player) => player.sRootSocket === this.sRootSocket);
    }
    onReqJoinBoard(callback:{oData:BoardState & Parameters<Level['setGameData']>[0]}) {
        console.log('%c callback', 'color: #5BB381', callback);
        if (callback.oData.eState === 'finished') {
            console.log('%c GAME FINISHED', 'color: #5BB381');
            this.oScene.throwBack();
        } else if (this.isSocketID(callback.oData.aParticipant)) {
            this.oScene.setGameData(callback.oData);
        } else {
            this.oScene.throwBack();
        }
    }
    validate({ timestamp }: { timestamp: number }) {
        const difference = Date.now() - timestamp;
        return difference <= 2000; // time in ms to check if the request is valid
    }
    onReceive(data:GameEvent) {
        switch (data.sEventName) {
            case 'resUserJoined':
                console.log('%c resUserJoined', 'color: #5BB381', data);
                this.oScene.setUserJoined(data.oData);
                break;

            case 'resBoardWaitingCounter':
                console.log('%c resBoardWaitingCounter', 'color: #5BB381', data);
                this.oScene.setBoardWaitingCounter(data.oData);
                break;

            case 'resGameInitializeTimer':
                console.log('%c resGameInitializeTimer', 'color: #5BB381', data);
                this.oScene.setGameInitializeTimer(data.oData);
                break;

            case 'resGameInitializeTimerExpired':
                console.log('%c resGameInitializeTimerExpired', 'color: #5BB381', data);
                this.oScene.setGameInitializeTimerExpired(data.oData);
                break;

            case 'resKickOut':
                console.log('%c resKickOut', 'color: #5BB381', data);
                this.oScene.setKickOut(data.oData);
                break;

            case 'resPlayerTurn':
                console.log('%c resPlayerTurn', 'color: #5BB381', data);
                this.oScene.setPlayerTurn(data.oData, data.oBoard);
                // if (this.oScene.isTurn) {
                //     if (this.validate(data)) {
                //         console.log('%c resPlayerTurn', 'color: #5BB381', data);
                //         this.oScene.setPlayerTurn(data.oData, data.oBoard);
                //     } else {
                //         this.oScene.invalidAttempt();
                //     }
                // } else {
                //     console.log('%c resPlayerTurn ' + this.oScene.isTurn, 'color: #5BB381', data);
                //     this.oScene.setPlayerTurn(data.oData, data.oBoard);
                // }
                break;

            case 'resTurnMissed':
                console.log('%c resTurnMissed', 'color: #5BB381', data);
                this.oScene.setTurnMissed(data.oData);
                break;

            case "resRollDice":
                console.log('%c resRollDice', 'color: #5BB381', data);
                this.oScene.setRollDice(data.oData, data.sEventName);
                // if (this.validate(data)) {
                //     console.log('%c resRollDice', 'color: #5BB381', data);
                //     this.oScene.setRollDice(data.oData, data.sEventName);
                // } else {
                //     this.oScene.invalidAttempt();
                // }
                break;

            case "skipRollDice":
                console.log('%c skipRollDice', 'color: #5BB381', data);
                this.oScene.setRollDice(data.oData, data.sEventName);
                // if (this.validate(data)) {
                //     console.log('%c skipRollDice', 'color: #5BB381', data);
                //     this.oScene.setRollDice(data.oData, data.sEventName);
                // } else {
                //     this.oScene.invalidAttempt();
                // }
                break;

            case "resMovePawn":
                console.log('%c resMovePawn', 'color: #5BB381', data);
                this.oScene.setMovePawn(data.oData);
                // if (this.validate(data)) {
                //     console.log('%c resMovePawn', 'color: #5BB381', data);
                //     this.oScene.setMovePawn(data.oData);
                // } else {
                //     this.oScene.invalidAttempt();
                // }
                break;

            case "resPawnKilled":
                console.log('%c resPawnKilled', 'color: #5BB381', data);
                this.oScene.setPawnKilled(data.oData);
                // if (this.validate(data)) {
                //     console.log('%c resPawnKilled', 'color: #5BB381', data);
                //     this.oScene.setPawnKilled(data.oData);
                // } else {
                //     this.oScene.invalidAttempt();
                // }
                break;

            case "resPlayerLeft":
                console.log('%c resPlayerLeft', 'color: #5BB381', data);
                this.oScene.setPlayerLeft(data.oData);
                break;

            case "resTieGame":
                console.log('%c resTieGame', 'color: #5BB381', data);
                this.oScene.setTieGame(data.oData);
                break;

            case "resGameOver":
                console.log('%c resGameOver', 'color: #5BB381', data);
                this.oScene.setResultScreen(data.oData);
                break;

            default:
                console.log('%c' + data.sEventName + ' :: ', 'color: #CE375C', data);
                break;
        }
    }
    reqPingCheck() {
        const startTime = Date.now();
        this.socket.emit("ping", {}, () => {
            const endTime = Date.now();
            const pingTime = endTime - startTime;
            this.oScene.setPing(pingTime);
        });
    }
    encrypt(string: string|CryptoJS.lib.WordArray) {
        try {
            const iv = CryptoJS.lib.WordArray.random(128 / 8);
            const encrypted = CryptoJS.AES.encrypt(string, CryptoJS.enc.Utf8.parse(this.secretKey), { iv: iv });
            return { iv: iv.toString(CryptoJS.enc.Hex), content: encrypted.toString() };
        } catch (error) {
            console.log('%c error', 'color: #CE375C', error);
            this.oScene.popup.open({
                confirm: false,
                title: 'Error!',
                message: 'Something went wrong, Please try again later',
                onConfirm: () => {
                    this.oScene.throwBack();
                }
            });
        }
    }
    decrypt(hash: { iv: string; content: string|CryptoJS.lib.CipherParams; }) {
        if (hash) {
            try {
                const iv = CryptoJS.enc.Hex.parse(hash.iv);
                const decrypted = CryptoJS.AES.decrypt(hash.content, CryptoJS.enc.Utf8.parse(this.secretKey), { iv: iv });
                return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
            } catch (error) {
                console.log('%c error', 'color: #CE375C', error);
                this.oScene.popup.open({
                    confirm: false,
                    title: 'Error!',
                    message: 'Something went wrong, Please try again later',
                    onConfirm: () => {
                        this.oScene.throwBack();
                    }
                });
            }
        }
    }
}