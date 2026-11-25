import type { GameParticipant, BoardState } from '@/lib/models';
import type Level from '../scenes/Level';
import io from 'socket.io-client';
import CryptoJS from 'crypto-js';

type EncryptedPacket = {iv:string;content:string};
type GameEvent = {sEventName:'resUserJoined';oData:Parameters<Level['setUserJoined']>[0];oBoard:BoardState} |
{sEventName:'resBoardState';oData:Parameters<Level['setBoardState']>[0];oBoard:BoardState} |
{sEventName:'resPlayerTurn';oData:Parameters<Level['setPlayerTurn']>[0];oBoard:BoardState} |
{sEventName:'resTurnMissed';oData:Parameters<Level['setTurnMissed']>[0];oBoard:BoardState} |
{sEventName:'resRollDice';oData:Parameters<Level['setRollDice']>[0];oBoard:BoardState} |
{sEventName:'resMovePawn';oData:Parameters<Level['setMovePawn']>[0];oBoard:BoardState} |
{sEventName:'resSendToHome';oData:Parameters<Level['setSendToHome']>[0];oBoard:BoardState} |
{sEventName:'resPlayerLeft';oData:Parameters<Level['setPlayerLeft']>[0];oBoard:BoardState} |
{sEventName:'resWinner';oData:Parameters<Level['setWinner']>[0];oBoard:BoardState} |
{sEventName:'resKickOut';oData:Parameters<Level['setKickOut']>[0];oBoard:BoardState} |
{sEventName:'resResult';oData:Parameters<Level['setResultScreen']>[0];oBoard:BoardState};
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
        this.secretKey = process.env.NEXT_PUBLIC_LUDO_CLASSIC_PROTOCOL_KEY || '';
        if (!this.secretKey) throw new Error('Missing LUDO_CLASSIC protocol key');
        this.socketTimeout = null;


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
            this.socketTimeout = setTimeout(() => {
                this.oScene.hideLoader();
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
            this.oScene.hideLoader();
            console.error("Error while connecting to the server:", error);
            this.oScene.popup.open({
                confirm: false,
                title: 'Error',
                message: 'Connection Error. Please try again!',
                onConfirm: () => {
                    this.oScene.throwBack();
                }
            });
        });
        this.socket.on(this.iGameId, (data) => {
            try {
                this.onReceive(this.decrypt(data));
            } catch (error) {
                this.oScene.popup.open({
                    confirm: false,
                    title: 'Error',
                    message: 'Channel Error. Please try again!',
                    onConfirm: () => {
                        this.oScene.throwBack();
                    }
                });
            }
        });
        this.socket.emit("reqJoinBoard", { iBoardId: this.iGameId }, (error:unknown, callback:EncryptedPacket) => {
            console.log(`%c reqJoinBoard`, 'color: #64C3EB', { iBoardId: this.iGameId });
            if(this.socketTimeout) clearTimeout(this.socketTimeout);
            if (callback) {
                this.onReqJoinBoard(this.decrypt(callback));
            } else if (error) {
                this.oScene.hideLoader();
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
                this.oScene.hideLoader();
                this.oScene.popup.open({
                    confirm: false,
                    title: 'Error!',
                    message: 'Board not found!',
                    onConfirm: () => {
                        this.oScene.throwBack();
                    }
                });
            }
        });

        // For Requesting Socket Emits
        this.emit = (sEventName, oData = {}) => {
            console.log(`%c ${sEventName}`, 'color: #64C3EB', oData);
            let payload:{sEventName:string;oData:unknown} = { sEventName, oData };
            if (sEventName === 'reqMovePawn') {
                payload.oData = this.encrypt(JSON.stringify(oData));
            }
            this.socket.emit(this.iGameId, payload, (error:unknown,response:unknown) => {
                console.log(`%c ${sEventName} callback`, 'color: #CE375C', error, response);
            });
        };

        this.reqPingCheck();
        this.pingInterval = setInterval(() => this.reqPingCheck(), 1000);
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
            this.oScene.oBoard = callback.oData;
            this.oScene.setGameData(callback.oData);
        } else {
            this.oScene.throwBack();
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
            this.oScene.hideLoader();
            console.log('%c error', 'color: #CE375C', error);
            this.oScene.popup.open({
                confirm: false,
                title: 'Error!',
                message: 'Encryption Error!',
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
                this.oScene.hideLoader();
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