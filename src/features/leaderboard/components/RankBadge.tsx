import React from 'react';

const RankBadge = ({ rank }: { rank: number }) => {
	const getRankClass = () => {
		if (rank <= 3) return 'leaderboard-rank-top';
		if (rank <= 50) return 'leaderboard-rank-normal';
		return '';
	};

	return (
		<div className={`leaderboard-rank-badge ${getRankClass()}`}>
			{rank <= 3 ? <span>{rank}</span> : rank}
		</div>
	);
};

export default RankBadge;
