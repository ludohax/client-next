import type Level from '../scenes/Level';
import Phaser from 'phaser';
import assets from '../scripts/assets';
import config from '../scripts/config';
import _ from '../scripts/helper';

export default class MatchMakingProfile extends Phaser.GameObjects.Container {
    declare profile_border: Phaser.GameObjects.Rectangle;
    declare profile: Phaser.GameObjects.Image;
    declare name_bar: Phaser.GameObjects.Image;
    declare txt_name: Phaser.GameObjects.Text;

    declare scene: Level;
    constructor(scene: Level, x: number, y: number) {
        super(scene, x, y);
        scene.add.existing(this);
        this.scene = scene;

        // this.yellow_border = scene.add.image(0, 0, assets.profile_border).setScale(0.95);
        // this.yellow_border.setVisible(false);
        // this.add(this.yellow_border);

        this.profile_border = scene.add.rectangle(0, 0, 220, 220, 0xffffff, 0.5);
        this.profile_border.isFilled = false;
        this.profile_border.isStroked = true;
        this.profile_border.lineWidth = 1;
        this.profile_border.setVisible(false);
        this.add(this.profile_border);

        this.profile = scene.add.image(0, 0, assets.new_user);
        this.profile.setDisplaySize(200, 200);
        this.add(this.profile);

        const mask = scene.make.graphics();
        mask.fillStyle(0xffffff);
        mask.fillRoundedRect(config.centerX + x - 200 / 2, config.centerY + y - 200 / 2, 200, 200, 0);
        this.profile.setMask(mask.createGeometryMask());

        this.name_bar = scene.add.image(0, this.profile.y + 180, assets.name_bar).setScale(0.9);
        this.name_bar.setVisible(false);
        this.add(this.name_bar);

        this.txt_name = scene.add.text(0, this.name_bar.y, '', {
            fontSize: '35px', fontFamily: config.fontFamily1, color: '#ffffff', aligh: 'center',
        });
        this.txt_name.setOrigin(0.5, 0.5);
        this.add(this.txt_name);
    }
    setProfile({ nPlayerIndex, sUserName, sImage }: { nPlayerIndex: number; sUserName: string; sImage: string }) {
        this.txt_name.setText(_.appendSuffix(sUserName, 9));
        this.profile.setTexture(this.scene.textures.exists(sImage) ? sImage : assets.avatar_m_1);
        this.profile.setDisplaySize(200, 200);
        this.name_bar.setVisible(true);
        this.profile_border.setVisible(true);
        return { name: this.txt_name, profile: this.profile }
    }
}