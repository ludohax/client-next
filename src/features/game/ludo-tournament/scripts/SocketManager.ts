import type { BoardState } from '@/lib/models';
import type Level from '../scenes/Level';
import io from 'socket.io-client';
import CryptoJS from 'crypto-js';

type EncryptedPacket = {iv:string;content:string};
type GameEvent = {sEventName:'resUserJoined';oData:Parameters<Level['setUserJoined']>[0];oBoard:BoardState} |
{sEventName:'resBoardState';oData:Parameters<Level['setBoardState']>[0];oBoard:BoardState} |
{sEventName:'resGameTimer';oData:Parameters<Level['setGameTimer']>[0];oBoard:BoardState} |
{sEventName:'resTieGameTimer';oData:Parameters<Level['setTieGameTimer']>[0];oBoard:BoardState} |
{sEventName:'resPlayerTurn';oData:Parameters<Level['setPlayerTurn']>[0];oBoard:BoardState} |
{sEventName:'resTurnMissed';oData:Parameters<Level['setTurnMissed']>[0];oBoard:BoardState} |
{sEventName:'resRollDice';oData:Parameters<Level['setRollDice']>[0];oBoard:BoardState} |
{sEventName:'resMovePawn';oData:Parameters<Level['setMovePawn']>[0];oBoard:BoardState} |
{sEventName:'resSendToHome';oData:Parameters<Level['setSendToHome']>[0];oBoard:BoardState} |
{sEventName:'resPlayerLeft';oData:Parameters<Level['setPlayerLeft']>[0];oBoard:BoardState} |
{sEventName:'resWinner';oData:Parameters<Level['setWinner']>[0];oBoard:BoardState} |
{sEventName:'resKickOut';oData:Parameters<Level['setKickOut']>[0];oBoard:BoardState} |
{sEventName:'resResult';oData:Parameters<Level['setVictoryScreen']>[0];oBoard:BoardState};
export default class SocketManager {
    declare oScene: Level;
    declare iGameId: string;
    declare sUserToken: string;
    declare sRootUrl: string;
    declare secretKey: string;
    declare socket: import("socket.io-client").Socket;
    declare sRootSocket: string;
    declare emit: (event:string,payload?:Record<string,unknown>)=>void;
    declare pingInterval: NodeJS.Timeout;

    constructor(oScene: Level, iGameId: string, sUserToken: string, sRootUrl: string) {
        this.oScene = oScene;
        this.iGameId = iGameId;
        this.sUserToken = sUserToken;
        this.sRootUrl = sRootUrl;
        this.secretKey = process.env.NEXT_PUBLIC_LUDO_TOURNAMENT_PROTOCOL_KEY || '';
        if (!this.secretKey) throw new Error('Missing LUDO_TOURNAMENT protocol key');

        this.socket = io(this.sRootUrl, {
            transports: ["websocket", "polling"],
            query: {
                authorization: this.sUserToken,
                iGameId: this.iGameId
            }
        })
        this.socket.on("connect", () => {
            this.sRootSocket = this.socket.id ?? '';
            console.log("Connected to Socket :: ", this.socket.id);
        });
        this.socket.on("disconnect", () => {
            console.log("Disconnected from Socket");
            this.oScene.showNetworkLost();
        });
        this.socket.on("reconnect", () => {
            console.log("Reconnected to Socket");
            this.oScene.throwBack();
        });
        this.socket.on("connect_error", (error) => {
            window.parent.postMessage('Hello from iframe!', '*');
            this.oScene.setIsLoaded();
            console.error("Error while connecting to the server:", error);
            this.oScene.showMessage({
                message: 'Connection Error!',
                onConfirm: () => {
                    this.oScene.throwBack();
                }
            });
        });
        this.socket.on(this.iGameId, (data) => {
            this.onReceive(this.decrypt(data));
        });
        this.socket.emit("reqJoinBoard", { iBoardId: this.iGameId }, (error:unknown,data:EncryptedPacket) => {
            console.log(`%c reqJoinBoard`, 'color: #64C3EB', { iBoardId: this.iGameId });
            this.onReqJoinBoard(this.decrypt(data));
        });

        // For Requesting Socket Emits
        this.emit = (sEventName, oData = {}) => {
            console.log(`%c ${sEventName}`, 'color: #64C3EB', oData);
            const sData = this.encrypt(JSON.stringify({ sEventName, oData }));
            this.socket.emit(this.iGameId, sData, (error:unknown,response:unknown) => {
                console.log(`%c ${sEventName} callback`, 'color: #CE375C', error, response);
            });
        };

        this.reqPingCheck();
        this.pingInterval = setInterval(() => this.reqPingCheck(), 1000);
    }
    onReqJoinBoard(callback:{oData:BoardState & Parameters<Level['setGameData']>[0]}) {
        console.log('%c callback', 'color: #5BB381', callback);
        if (callback.oData.eState === 'finished') {
            console.log('%c GAME FINISHED', 'color: #5BB381');
            this.oScene.throwBack();
        } else {
            this.oScene.oBoard = callback.oData;
            this.oScene.setGameData(callback.oData);
        }
    }
    onReceive(data:GameEvent) {
        switch (data.sEventName) {
            case 'resUserJoined':
                console.log('%c resUserJoined', 'color: #5BB381', data);
                this.oScene.setUserJoined(data.oData);
                break;

            case 'resBoardState':
                console.log('%c resBoardState', 'color: #5BB381', data);
                this.oScene.setBoardState(data.oData);
                break;

            case 'resGameTimer':
                console.log('%c resGameTimer', 'color: #5BB381', data);
                this.oScene.setGameTimer(data.oData);
                break;

            case 'resTieGameTimer':
                console.log('%c resTieGameTimer', 'color: #5BB381', data);
                this.oScene.setTieGameTimer(data.oData);
                break;

            case 'resPlayerTurn':
                console.log('%c resPlayerTurn', 'color: #5BB381', data);
                this.oScene.setPlayerTurn(data.oData, data.oBoard);
                break;

            case 'resTurnMissed':
                console.log('%c resTurnMissed', 'color: #5BB381', data);
                this.oScene.setTurnMissed(data.oData);
                break;

            case 'resRollDice':
                console.log('%c resRollDice', 'color: #5BB381', data);
                this.oScene.setRollDice(data.oData);
                break;

            case 'resMovePawn':
                console.log('%c resMovePawn', 'color: #5BB381', data);
                this.oScene.setMovePawn(data.oData);
                break;

            case 'resSendToHome':
                console.log('%c resSendToHome', 'color: #5BB381', data);
                this.oScene.setSendToHome(data.oData);
                break;

            case 'resPlayerLeft':
                console.log('%c resPlayerLeft', 'color: #5BB381', data);
                this.oScene.setPlayerLeft(data.oData);
                break;

            case 'resWinner':
                console.log('%c resWinner', 'color: #5BB381', data);
                this.oScene.setWinner(data.oData);
                break;

            case 'resKickOut':
                console.log('%c resKickOut', 'color: #5BB381', data);
                this.oScene.setKickOut(data.oData);
                break;

            case 'resResult':
                console.log('%c resResult', 'color: #5BB381', data);
                this.oScene.setVictoryScreen(data.oData);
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
            this.oScene.showMessage({
                message: 'Something went wrong, Please try again later',
                onConfirm: () => {
                    this.oScene.hideMessage();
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
                this.oScene.showMessage({
                    message: 'Something went wrong, Please try again later',
                    onConfirm: () => {
                        this.oScene.hideMessage();
                    }
                });
            }
        }
    }
}