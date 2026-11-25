import type { Prize } from '@/lib/models';
import { useState, useEffect } from 'react';
import { API_URL, getHeader } from '../../../utils';

const usePrizePoolData = (activeTab:string, activeSubTab:string) => {
    const [poolPrizes, setPoolPrizes] = useState<Prize[]>([]);
    const [totalPrizePool, setTotalPrizePool] = useState(0);
    const [prizePoolLoading, setPrizePoolLoading] = useState(false);

    const getCategoryParam = () => {
        switch (activeTab) {
            case 'referral':
                return 'Referral';
            case 'games':
                return 'Game';
            case 'tournament':
                return 'Tournament';
            default:
                return 'Game';
        }
    };

    useEffect(() => {
        if (activeSubTab !== 'prizePool') return;

        const fetchPrizePoolData = async () => {
            try {
                setPrizePoolLoading(true);
                const category = getCategoryParam();

                const cacheKey = `prizePool_${category}`;
                const cachedData = sessionStorage.getItem(cacheKey);

                if (cachedData) {
                    const parsedData = JSON.parse(cachedData);
                    setPoolPrizes(parsedData.prizes || []);
                    setTotalPrizePool(parsedData.totalPrizePool || 0);
                    setPrizePoolLoading(false);
                    return;
                }

                const url = new URL(`${API_URL}/user/leaderboard/prize-pool`);
                url.searchParams.append('category', category);

                const response = await fetch(url, {
                    method: 'GET',
                    mode: 'cors',
                    headers: getHeader(),
                });

                const data = await response.json();

                if (data.success) {
                    sessionStorage.setItem(
                        cacheKey,
                        JSON.stringify({
                            prizes: data.data.prizes || [],
                            totalPrizePool: data.data.totalPrizePool || 0,
                        }),
                    );

                    setPoolPrizes(data.data.prizes || []);
                    setTotalPrizePool(data.data.totalPrizePool || 0);
                } else if (data.code !== 'NOT_FOUND') {
                    console.error('Failed to fetch prize pool data');
                    setPoolPrizes([]);
                    setTotalPrizePool(0);
                }
            } catch (err) {
                console.error('Error fetching prize pool data:', err);
                setPoolPrizes([]);
                setTotalPrizePool(0);
            } finally {
                setPrizePoolLoading(false);
            }
        };

        fetchPrizePoolData();
    }, [activeTab, activeSubTab]);

    return {
        poolPrizes,
        totalPrizePool,
        prizePoolLoading,
    };
};

export default usePrizePoolData;
