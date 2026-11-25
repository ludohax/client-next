import type Level from '../scenes/Level';
import Phaser from 'phaser';
import assets from '../scripts/assets';
import config from '../scripts/config';
import _ from '../scripts/helper';

export default class Victory extends Phaser.GameObjects.Container {
  declare bg: Phaser.GameObjects.Rectangle;
  declare profile: Phaser.GameObjects.Image;
  declare score: Phaser.GameObjects.Text;
  declare txt_iRoomId: Phaser.GameObjects.Text;
  declare btn_home: Phaser.GameObjects.Image;

  declare scene: Level;
  declare playerName: Phaser.GameObjects.Text;
  constructor(scene: Level, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);
    this.scene = scene;
    this.setVisible(false);

    this.bg = scene.add.rectangle(
      0,
      0,
      config.width,
      config.height,
      0x000000,
      0.7,
    );
    this.bg.setInteractive().on('pointerdown', () => {});
    this.add(this.bg);

    const popup = scene.add
      .image(0, config.centerY, assets.result_popup)
      .setScale(1, 0.85);
    popup.setOrigin(0.5, 1);
    this.add(popup);

    const win_text = scene.add
      .image(popup.x - 25, 370, assets.congratulations_text)
      .setScale(0.8);
    this.add(win_text);

    this.profile = scene.add
      .image(-270, 550, assets.avatar_m_1)
      .setDisplaySize(120, 120);
    this.add(this.profile);
    const mask = scene.make.graphics();
    mask.fillStyle(0xffffff);
    mask.fillRoundedRect(
      x - this.profile.displayWidth / 2 + this.profile.x,
      y - this.profile.displayHeight / 2 + this.profile.y,
      this.profile.displayWidth,
      this.profile.displayHeight,
      0,
    );
    this.profile.setMask(mask.createGeometryMask());

    this.playerName = scene.add.text(
      this.profile.x,
      this.profile.y + this.profile.displayHeight / 1.5,
      '',
      {
        fontSize: 30,
        fontFamily: config.fontFamily1,
        color: '#ffffff',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 4,
      },
    );
    this.playerName.setOrigin(0.5, 0);
    this.add(this.playerName);

    const score_bg = scene.add
      .image(0, this.profile.y, assets.name_bar_1)
      .setScale(0.45, 0.85)
      .setAlpha(0.5);
    this.add(score_bg);

    this.score = scene.add.text(score_bg.x, score_bg.y, '', {
      fontSize: '58px',
      fontFamily: config.fontFamily3,
      color: '#fbd800',
      align: 'center',
      stroke: '#000000',
      strokeThickness: 8,
    });
    this.score.setOrigin(0.5, 0.5);
    this.score.setWordWrapWidth(800, true);
    this.add(this.score);

    const lp_logo = scene.add
      .image(270, this.profile.y, 'lp_logo')
      .setDisplaySize(120, 120);
    this.add(lp_logo);

    this.txt_iRoomId = scene.add.text(0, popup.y - 270, 'Room Code : ', {
      fontSize: '38px',
      fontFamily: config.fontFamily3,
      color: '#ffffff',
      align: 'center',
      fontStyle: 'bold',
    });
    this.txt_iRoomId.setOrigin(0.5, 0.5);
    this.add(this.txt_iRoomId);

    this.btn_home = scene.add
      .image(0, popup.y - 150, assets.btn_blue)
      .setScale(0.8);
    this.btn_home.on('pointerdown', () => {
      window.parent.postMessage('leaderboard', '*');
      scene.oSoundManager?.playSound(scene.oSoundManager.btn_sound, false);
      this.scene.throwBack(true);
    });
    this.add(this.btn_home);

    const btn_home_text = scene.add.text(
      this.btn_home.x,
      this.btn_home.y,
      ' View Leaderboard ',
      {
        fontSize: 32,
        fontFamily: config.fontFamily2,
        color: '#ffffff',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 8,
      },
    );
    btn_home_text.setOrigin(0.5, 0.5);
    this.add(btn_home_text);
  }
  set({
    nScore = 0,
    sImage,
    sUserName,
  }: {
    nScore?: number;
    sImage: string;
    sUserName: string;
  }) {
    this.score.setText(`Score : ${nScore}`);
    this.playerName.setText(_.appendSuffix(sUserName, 14));
    this.profile.setTexture(
      this.scene.textures.exists(sImage) ? sImage : assets.avatar_m_1,
    );
    this.txt_iRoomId.setText(this.scene.txt_global_room_id.text);
    this.setY(this.y + 500);
  }
  open() {
    this.setVisible(true);
    this.scene.tweens.add({
      targets: this,
      y: config.centerY,
      duration: 250,
      ease: 'Power2',
    });
    this.scene.matchTimers.timeout(() => {
      this.bg.setVisible(true);
      this.takeScreenshot();
    }, 250);
  }
  takeScreenshot() {
    this.scene.matchTimers.timeout(() => {
      this.scene.game.renderer.snapshot((image) => {
        if (!(image instanceof HTMLImageElement)) return;
        const dataURL = image.src;
        const imageName = `${this.scene.iGameId}`;
        console.log('imageName', imageName);
        this.presignImage(dataURL, imageName);
      });
    }, 900);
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
    { score, data }: { score: number; data: { sUrl: string } },
    dataURL: string,
  ) {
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
  uploadImageToS3(sUrl: string | URL, dataURL: string) {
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
      this.btn_home.setInteractive();
    };
  }
}
