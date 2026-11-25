import type { GameParticipant } from '@/lib/models';
import type Level from '../scenes/Level';
import Phaser from 'phaser';
import assets from '../scripts/assets';
import _ from '../scripts/helper';
import config from '../scripts/config';

export default class ResultScreen extends Phaser.GameObjects.Container {
  declare nRank: number;
  declare btn_menu: Phaser.GameObjects.Image;
  declare oResultScreen: {
    win_text: Phaser.GameObjects.Image;
    txt_medals: Phaser.GameObjects.Text;
    txt_kill: Phaser.GameObjects.Text;
    txt_death: Phaser.GameObjects.Text;
    txt_likes: Phaser.GameObjects.Text;
    txt_dislikes: Phaser.GameObjects.Text;
    txt_iRoomId: Phaser.GameObjects.Text;
    popup: Phaser.GameObjects.Image;
  };

  declare scene: Level;
  constructor(scene: Level, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);
    this.scene = scene;
    this.setVisible(false);
    this.nRank = 0;

    const bg = scene.add.rectangle(
      0,
      0,
      config.width,
      config.height,
      0x000000,
      0.7,
    );
    bg.setInteractive().on('pointerdown', () => {});
    this.add(bg);

    const popup = scene.add.image(0, config.height / 2, assets.result_popup);
    popup.setOrigin(0.5, 1);
    this.add(popup);

    const win_text = scene.add.image(
      popup.x - 25,
      popup.y - popup.height + 123,
      assets.congratulations_text,
    );
    this.add(win_text);

    const style = {
      fontSize: '25px',
      fontFamily: config.fontFamily3,
      color: '#ffffff',
      align: 'center',
    };

    const medal_icon = scene.add.image(
      popup.x - 300,
      popup.y - 300,
      assets.medal_icon,
    );
    this.add(medal_icon);
    const txt_medals = scene.add.text(
      medal_icon.x,
      medal_icon.y + 60,
      '1',
      style,
    );
    txt_medals.setOrigin(0.5, 0.5);
    this.add(txt_medals);

    const kill_icon = scene.add.image(
      medal_icon.x + 150 * 1,
      medal_icon.y,
      assets.kill_icon,
    );
    this.add(kill_icon);
    const txt_kill = scene.add.text(kill_icon.x, kill_icon.y + 60, '1', style);
    txt_kill.setOrigin(0.5, 0.5);
    this.add(txt_kill);

    const death_icon = scene.add.image(
      medal_icon.x + 150 * 2,
      medal_icon.y,
      assets.death_icon,
    );
    this.add(death_icon);
    const txt_death = scene.add.text(
      death_icon.x,
      death_icon.y + 60,
      '1',
      style,
    );
    txt_death.setOrigin(0.5, 0.5);
    this.add(txt_death);

    const like_icon = scene.add.image(
      medal_icon.x + 150 * 3,
      medal_icon.y,
      assets.like_icon,
    );
    this.add(like_icon);
    const txt_likes = scene.add.text(like_icon.x, like_icon.y + 60, '1', style);
    txt_likes.setOrigin(0.5, 0.5);
    this.add(txt_likes);

    const dislike_icon = scene.add.image(
      medal_icon.x + 150 * 4,
      medal_icon.y,
      assets.dislike_icon,
    );
    this.add(dislike_icon);
    const txt_dislikes = scene.add.text(
      dislike_icon.x,
      dislike_icon.y + 60,
      '1',
      style,
    );
    txt_dislikes.setOrigin(0.5, 0.5);
    this.add(txt_dislikes);

    const txt_iRoomId = scene.add.text(popup.x, popup.y - 185, 'Room Code : ', {
      fontSize: '35px',
      fontFamily: config.fontFamily3,
      color: '#ffffff',
      align: 'center',
      fontStyle: 'bold',
    });
    txt_iRoomId.setOrigin(0.5, 0.5);
    this.add(txt_iRoomId);

    this.btn_menu = scene.add
      .image(popup.x, popup.y - 110, assets.btn_menu)
      .setScale(0.8);
    this.add(this.btn_menu);
    this.btn_menu.on('pointerdown', () => {
      scene.oSoundManager.playSound(scene.oSoundManager.btn_sound, false);
      scene.throwBack();
    });

    this.oResultScreen = {
      win_text,
      txt_medals,
      txt_kill,
      txt_death,
      txt_likes,
      txt_dislikes,
      txt_iRoomId,
      popup,
    };
  }
  set(aParticipant: GameParticipant[]) {
    let isWonGame = false;
    if (aParticipant?.length === 2) {
      this.oResultScreen.popup
        .setTexture(assets.result_popup_2)
        .setScale(1.1, 1);
      this.oResultScreen.win_text.setPosition(
        this.oResultScreen.win_text.x,
        this.oResultScreen.popup.y - this.oResultScreen.popup.height + 65,
      );
    }
    aParticipant?.forEach((participant, i: number) => {
      const { iUserId, eState, nRank, nKills, nDeath, sReason } = participant;
      const { sUserName, sImage } = this.scene.getNameAndImageKey(iUserId);

      const yOffset = i * 110; // Adjust this value to set the vertical spacing between players

      const player_bar = this.scene.add.image(
        this.x - 500,
        this.y - (aParticipant.length === 2 ? 550 : 800) + yOffset,
        iUserId === this.scene.iUserId ? assets.name_bar_0 : assets.name_bar_1,
      );
      this.add(player_bar);

      const player_avatar = this.scene.add
        .image(
          player_bar.x - 320,
          player_bar.y,
          this.scene.textures.exists(sImage) ? sImage : assets.avatar_m_1,
        )
        .setDisplaySize(52, 52);
      this.add(player_avatar);

      const mask = this.scene.make.graphics();
      mask.fillStyle(0xffffff);
      mask.fillRoundedRect(
        this.x - 52 / 2 + player_avatar.x,
        this.y - 52 / 2 + player_avatar.y,
        52,
        52,
        0,
      );
      player_avatar.setMask(mask.createGeometryMask());

      const style1 = {
        fontSize: '40px',
        fontFamily: config.fontFamily1,
        color: '#ffffffff',
        align: 'left',
        stroke: '#000000',
        strokeThickness: 6,
      };

      const player_name = this.scene.add.text(
        player_avatar.x + 50,
        player_avatar.y,
        _.appendSuffix(sUserName, 9),
        style1,
      );
      player_name.setOrigin(0, 0.5);
      this.add(player_name);

      const style2 = {
        fontSize: '40px',
        fontFamily: config.fontFamily2,
        color: '#ffffffff',
        align: 'right',
        stroke: '#000000',
        strokeThickness: 6,
      };
      const txt_rank = this.scene.add.text(
        player_bar.x + 320,
        player_avatar.y,
        '',
        style2,
      );
      txt_rank.setOrigin(1, 0.5);
      this.add(txt_rank);

      const crown = this.scene.add
        .image(player_bar.x - 430, player_bar.y, assets.crown_1)
        .setScale(0.15)
        .setVisible(false);
      this.add(crown);

      const style3 = {
        fontFamily: config.fontFamily4,
        fontSize: '30px',
        color: '#000000',
        align: 'center',
      };
      const txt_crown = this.scene.add
        .text(crown.x, crown.y + 12, '', style3)
        .setVisible(false);
      txt_crown.setOrigin(0.5, 0.5);
      this.add(txt_crown);

      if (iUserId === this.scene.iUserId && eState === 'winner') {
        isWonGame = true;
        this.nRank = nRank;
      }

      if (eState === 'winner') {
        crown.setVisible(true);
        txt_crown.setVisible(true);
        txt_crown.setText(String(nRank));
        txt_rank.setText(this.getRankText(nRank));
      } else {
        txt_rank.setText(this.getStateText(sReason, eState));
      }

      if (iUserId === this.scene.iUserId) {
        this.oResultScreen.txt_kill.setText(nKills > 0 ? `+${nKills}` : '0');
        this.oResultScreen.txt_death.setText(nDeath > 0 ? `-${nDeath}` : '0');
      }
    });
    const win_texture = isWonGame
      ? assets.congratulations_text
      : assets.lost_text;
    this.oResultScreen.win_text.setTexture(win_texture);
    !isWonGame &&
      this.oResultScreen.win_text.setPosition(
        0,
        this.oResultScreen.win_text.y + 20,
      ); // for the lost game only
    this.oResultScreen.txt_iRoomId.setText(this.scene.txt_global_room_id.text);
    isWonGame
      ? this.takeScreenshot(this.nRank)
      : this.btn_menu.setInteractive();
  }
  getRankText(nRank: number) {
    const ranks = ['First', 'Second', 'Third', 'Fourth'];
    return ranks[nRank - 1] || `${nRank}th`;
  }
  getStateText(sReason: string, eState: string) {
    if (sReason.includes('due to missed turn')) {
      return 'Auto Exit';
    } else if (sReason.includes('by quitting manually')) {
      return 'Left';
    } else {
      return _.getFirstCapital(eState);
    }
  }
  takeScreenshot(nRank: number) {
    this.scene.matchTimers.timeout(() => {
      this.scene.game.renderer.snapshot((image) => {
        if (!(image instanceof HTMLImageElement)) return;
        const dataURL = image.src;
        const imageName = `${this.scene.iGameId}`;
        console.log('imageName', imageName);
        this.presignImage(dataURL, imageName);
      });
    }, 1000);
  }
  presignImage(dataURL: string, imageName: string) {
    const myHeaders = new Headers();
    myHeaders.append('api-key', '0imfnc8mVLWwsAawjYr4Rx');
    const requestOptions: RequestInit = {
      method: 'POST',
      headers: myHeaders,
      redirect: 'follow',
    };
    fetch(
      `${this.scene.oSocketManager.sRootUrl}/api/v1/ludo/result-presign-url?key=${imageName}.png&sMedia=image`,
      requestOptions,
    )
      .then((response) => response.text())
      .then((result) => this.s3Url(JSON.parse(result), dataURL))
      .catch((error) => console.error(error));
  }
  s3Url(
    { message, data }: { message: string; data: { sUrl: string } },
    dataURL: string,
  ) {
    if (data.sUrl) {
      this.uploadImageToS3(data.sUrl, dataURL);
    } else {
      console.log('URL not found');
      this.btn_menu.setInteractive();
    }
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
  uploadImageToS3(sUrl: string | URL, dataURL: string) {
    try {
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
    } catch (e) {
      console.error('Catch', e);
      this.btn_menu.setInteractive();
    }
  }
}
