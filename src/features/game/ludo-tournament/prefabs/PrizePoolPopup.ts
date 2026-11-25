import type Level from '../scenes/Level';
import Phaser from 'phaser';
import assets from '../scripts/assets';
import config from '../scripts/config';
import _ from '../scripts/helper';

export default class PrizePoolPopup extends Phaser.GameObjects.Container {
  declare bg: Phaser.GameObjects.Rectangle;
  declare prize_pool_amount: Phaser.GameObjects.Text;
  declare txt_winners_and_fee: Phaser.GameObjects.Text;
  declare container_rows: Phaser.GameObjects.Container;
  declare btn_close: Phaser.GameObjects.Image;

  declare scene: Level;
  constructor(scene: Level, x: number, y: number) {
    super(scene, x, y);
    scene.add.existing(this);
    this.scene = scene;
    this.setVisible(false);

    this.bg = scene.add
      .rectangle(
        0,
        config.centerY - y,
        config.width,
        config.height + 100,
        0x000000,
        0.7,
      )
      .setVisible(false);
    this.bg.on('pointerdown', () => {
      this.close();
    });
    this.add(this.bg);

    const popup = scene.add.image(0, 0, assets.prize_pool_popup);
    popup.setInteractive().on('pointerdown', () => {});
    this.add(popup);

    const prize_pool_text = scene.add.text(
      0,
      -(popup.height / 2.7),
      ' Prize Pool ',
      {
        fontSize: '58px',
        fontFamily: config.fontFamily2,
        color: '#fbd800',
        stroke: '#000000',
        strokeThickness: 8,
      },
    );
    prize_pool_text.setOrigin(0.5, 0.5);
    this.add(prize_pool_text);

    this.prize_pool_amount = scene.add.text(0, prize_pool_text.y + 120, '00', {
      fontSize: '46px',
      fontFamily: config.fontFamily2,
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 8,
    });
    this.prize_pool_amount.setOrigin(0.5, 0.5);
    this.add(this.prize_pool_amount);

    this.txt_winners_and_fee = scene.add.text(
      0,
      this.prize_pool_amount.y + 90,
      '00 Winners | Entry Fee : 00',
      {
        fontSize: '40px',
        fontFamily: config.fontFamily1,
        color: '#FFFFFF',
      },
    );
    this.txt_winners_and_fee.setOrigin(0.5, 0.5);
    this.add(this.txt_winners_and_fee);

    const rank_heading = scene.add.text(
      -300,
      this.txt_winners_and_fee.y + 100,
      'Rank',
      {
        fontSize: '36px',
        fontFamily: config.fontFamily1,
        color: '#fbd800',
      },
    );
    rank_heading.setOrigin(0, 0.5);
    this.add(rank_heading);

    const prize_heading = scene.add.text(
      300,
      this.txt_winners_and_fee.y + 100,
      'Prize',
      {
        fontSize: '36px',
        fontFamily: config.fontFamily1,
        color: '#fbd800',
      },
    );
    prize_heading.setOrigin(1, 0.5);
    this.add(prize_heading);

    this.container_rows = scene.add.container(
      0,
      this.txt_winners_and_fee.y + 190,
    );
    this.add(this.container_rows);
    this.initializeScrolling(this.container_rows);
    this.addMasking(this.container_rows, {
      maskY: y + this.container_rows.y - 70,
      maskHeight: 440,
    });

    this.btn_close = scene.add
      .image(0, popup.height / 2.55, assets.btn_blue)
      .setScale(0.45, 0.65);
    this.add(this.btn_close);
    this.btn_close.on('pointerdown', () => {
      this.close();
    });

    const btn_close_text = scene.add.text(
      this.btn_close.x,
      this.btn_close.y,
      'Close',
      {
        fontSize: '36px',
        fontFamily: config.fontFamily2,
        color: '#FFFFFF',
        stroke: '#000000',
        strokeThickness: 8,
      },
    );
    btn_close_text.setOrigin(0.5, 0.5);
    this.add(btn_close_text);
  }
  listRankPrize(
    { rank = 0, prize = 0 }: { rank?: number; prize?: number },
    y = 0,
  ) {
    const row = this.scene.add.container(0, y);
    this.container_rows.add(row);

    const bar = this.scene.add.image(0, 0, assets.name_bar_1).setAlpha(0.5);
    row.add(bar);

    const rank_text = this.scene.add.text(-300, 0, `Rank ${rank}`, {
      fontSize: '36px',
      fontFamily: config.fontFamily1,
      color: '#FFFFFF',
    });
    rank_text.setOrigin(0, 0.5);
    row.add(rank_text);

    const prize_text = this.scene.add.text(
      300,
      0,
      `${_.appendMoneySymbolFront(_.formatCurrency(prize))}`,
      {
        fontSize: '36px',
        fontFamily: config.fontFamily1,
        color: '#FFFFFF',
      },
    );
    prize_text.setOrigin(1, 0.5);
    row.add(prize_text);
    return row;
  }
  setPrizePool({
    nPrizePool = 0,
    nBoardFee = 0,
    oPrizePoolDistribution,
  }: {
    nPrizePool?: number;
    nBoardFee?: number;
    oPrizePoolDistribution: {
      total_winners: number;
      distribution: { rank: number; prize: number }[];
    };
  }) {
    this.prize_pool_amount.setText(
      _.appendMoneySymbolFront(_.formatCurrency(nPrizePool)),
    );
    this.txt_winners_and_fee.setText(
      `${
        oPrizePoolDistribution?.total_winners || 0
      } Winners | Entry Fee : ${_.appendMoneySymbolFront(
        _.formatCurrency(nBoardFee),
      )}`,
    );
    if (oPrizePoolDistribution?.distribution.length) {
      oPrizePoolDistribution?.distribution.forEach((oRankPrize, i: number) => {
        this.listRankPrize(
          { rank: oRankPrize.rank, prize: oRankPrize.prize },
          this.container_rows.y + i * 105,
        );
      });
    } else {
      this.listRankPrize(
        { rank: 0, prize: 0 },
        this.container_rows.y + 0 * 105,
      );
    }
  }
  open() {
    this.container_rows.setY(this.txt_winners_and_fee.y + 190);
    this.setVisible(true);
    this.setY(this.y + 500);
    this.scene.tweens.add({
      targets: this,
      y: config.centerY + 455,
      duration: 250,
      ease: 'Power2',
      onComplete: () => {
        this.bg.setVisible(true);
        this.bg.setInteractive();
        this.btn_close.setInteractive();
      },
    });
  }
  close() {
    this.bg.setVisible(false);
    this.setVisible(false);
  }
  initializeScrolling(container: Phaser.GameObjects.Container) {
    this.scene.input.removeAllListeners();
    const range = 420;
    const onPointerMove = (pointer: Phaser.Input.Pointer) => {
      if (
        pointer.isDown &&
        container.getBounds().contains(pointer.x, pointer.y) &&
        container.getBounds().height > range
      ) {
        container.y += pointer.velocity.y / 8;
        container.y = Phaser.Math.Clamp(
          container.y,
          0 - (container.getBounds().height - range),
          0,
        );
      }
    };
    this.scene.input.on('pointermove', onPointerMove, this);
  }
  addMasking(
    container: Phaser.GameObjects.Container,
    {
      maskX = 0,
      maskY = 0,
      maskWidth = config.width,
      maskHeight = config.height,
    }: {
      maskX?: number;
      maskY?: number;
      maskWidth?: number;
      maskHeight?: number;
    } = {},
  ) {
    const maskGraphics = this.scene.make.graphics();
    maskGraphics.fillStyle(0xffffff);
    maskGraphics.fillRect(maskX, maskY, maskWidth, maskHeight);
    const mask = maskGraphics.createGeometryMask();
    if (container.mask) container.mask.destroy();
    container.setMask(mask);
  }
}
