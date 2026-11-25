import type { GameConnection } from '@/lib/models';
import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import config from './scripts/config';
import Preload from './scenes/Preload';
import Boot from './scenes/Boot';
import Level from './scenes/Level';
const animationLoader = '/media/lp_loading_animation.gif';
import { useNavigate } from '@/lib/navigation';

function TournamentGamePlay({ data }: { data: GameConnection }) {
	const gameRef = useRef<HTMLDivElement>(null);
	let isOpen = useRef(true);
	const navigate = useNavigate();
	useEffect(() => {
		if (gameRef.current) {
			const gameConfig = {
				title: config.title,
				version: config.version,
				width: config.width,
				height: config.height,
				type: Phaser.AUTO,
				// transparent: true,
				parent: gameRef.current,
				scale: {
					mode: Phaser.Scale.FIT,
					autoCenter: Phaser.Scale.CENTER_BOTH,
				},
				audio: {
					disableWebAudio: false,
				},
			};

			const game = new Phaser.Game(gameConfig);
			game.scene.add('Level', Level);
			game.scene.add('Preload', Preload);
			game.scene.add('Boot', Boot, true, data);
			game.registry.set('navigate', navigate);

			return () => {
				game.destroy(true);
			};
		}
	}, [data,navigate]);
	return (
		<>
			{isOpen.current && (
				<div className="snl-loader-sec" id="snl-loader-sec">
					<img src={animationLoader} alt="Logo" />
				</div>
			)}

			<div className="iframe-sub-sec">
				<div


					id="snl-game-division"
					ref={gameRef}
					style={{
						maxWidth: window.innerWidth <= 720 ? '720px' : '480px',
					}}
				/>
			</div>
		</>
	);
}

export default TournamentGamePlay;
