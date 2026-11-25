import type { LeaderboardEntry, Week } from '@/lib/models';
import { useState, useEffect } from 'react';
import { API_URL, getHeader } from '../../../utils';

const useLeaderboardData = (activeTab:string, setErrorMessage:(message:string)=>void, setShowErrorPopup:(open:boolean)=>void) => {
    const [loading, setLoading] = useState(true);
    const [weeks, setWeeks] = useState<Week[]>([]);
    const [selectedWeek, setSelectedWeek] = useState<Week | null>(null);
    const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
    const [yourRank, setYourRank] = useState<LeaderboardEntry | null>(null);
    const [topWinners, setTopWinners] = useState<LeaderboardEntry[]>([]);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        perPage: 50,
    });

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
        const fetchWeeks = async () => {
            try {
                setLoading(true);
                const category = getCategoryParam();

                const cacheKey = `weeks_${category}`;
                const cachedData = sessionStorage.getItem(cacheKey);

                if (cachedData) {
                    const parsedData = JSON.parse(cachedData);
                    setWeeks(parsedData.weeks);
                    if (parsedData.weeks.length > 0) {
                        setSelectedWeek(parsedData.weeks[0]);
                    }
                    setLoading(false);
                    return;
                }

                const url = new URL(`${API_URL}/user/leaderboard/recent-weeks`);
                url.searchParams.append('category', category);
                const response = await fetch(url, {
                    method: 'GET',
                    mode: 'cors',
                    headers: getHeader(),
                });

                const data = await response.json();

                if (data.success) {
                    sessionStorage.setItem(cacheKey, JSON.stringify(data.data));

                    setWeeks(data.data.weeks);
                    if (data.data.weeks.length > 0) {
                        setSelectedWeek(data.data.weeks[0]);
                    }
                } else {
                    console.log('Failed to fetch weeks data');
                    setErrorMessage('Failed to fetch weeks data');
                    setShowErrorPopup(true);
                }
            } catch (err) {
                console.error(err);
                setErrorMessage('An error occurred while fetching weeks data');
                setShowErrorPopup(true);
            } finally {
                setLoading(false);
            }
        };

        fetchWeeks();
    }, [activeTab, setErrorMessage, setShowErrorPopup]);

    useEffect(() => {
        if (!selectedWeek) return;

        const fetchLeaderboardData = async () => {
            try {
                setLoading(true);
                const category = getCategoryParam();
                const { year, week, status } = selectedWeek;

                if (status.toLowerCase() === 'live') {
                    const url = new URL(`${API_URL}/user/leaderboard/live`);
                    url.searchParams.append('category', category);
                    url.searchParams.append('week', String(week));
                    url.searchParams.append('year', String(year));
                    url.searchParams.append('page', String(pagination.page));
                    url.searchParams.append('perPage', String(pagination.perPage));

                    const response = await fetch(url, {
                        method: 'GET',
                        mode: 'cors',
                        headers: getHeader(),
                    });

                    if (response.status === 404) {
                        setLeaderboardData([]);
                        setYourRank(null);
                        return;
                    }

                    const data = await response.json();

                    if (data.success) {
                        setLeaderboardData(data.data.leaderboard || []);
                        setYourRank(data.data.yourEntry);
                        setPagination({
                            total: data.data.total,
                            page: data.data.page,
                            perPage: data.data.perPage,
                        });
                    } else if (data.code === 'NOT_FOUND') {
                        setLeaderboardData([]);
                        setYourRank(null);
                    } else {
                        console.error('Failed to fetch leaderboard data');
                        setErrorMessage('Failed to fetch leaderboard data');
                        setShowErrorPopup(true);
                    }
                } else {
                    const url = new URL(`${API_URL}/user/leaderboard/completed`);
                    url.searchParams.append('category', category);
                    url.searchParams.append('year', String(year));
                    url.searchParams.append('week', String(week));
                    url.searchParams.append('page', String(pagination.page));
                    url.searchParams.append('perPage', String(pagination.perPage));

                    const response = await fetch(url, {
                        method: 'GET',
                        mode: 'cors',
                        headers: getHeader(),
                    });

                    const data = await response.json();

                    if (data.success) {
                        setLeaderboardData(data.data.winners || []);
                        setYourRank(data.data.yourEntry);

                        const topThree = data.data.winners
                            .filter((winner: { rank: number; }) => winner.rank <= 3)
                            .sort((a: { rank: number; }, b: { rank: number; }) => a.rank - b.rank);
                        setTopWinners(topThree);
                    } else if (data.code === 'NOT_FOUND') {
                        setLeaderboardData([]);
                        setYourRank(null);
                        setTopWinners([]);
                    } else {
                        console.error('Failed to fetch completed leaderboard data');
                        setErrorMessage('Failed to fetch completed leaderboard data');
                        setShowErrorPopup(true);
                    }
                }
            } catch (err) {
                console.error(err);
                setErrorMessage('An error occurred while fetching leaderboard data');
                setShowErrorPopup(true);
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboardData();
    }, [
        activeTab,
        selectedWeek,
        pagination.page,
        setErrorMessage,
        setShowErrorPopup,
    ]);

    return {
        loading,
        weeks,
        selectedWeek,
        setSelectedWeek,
        leaderboardData,
        yourRank,
        topWinners,
        pagination,
    };
};

export default useLeaderboardData;
