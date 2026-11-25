import type { HistoryEntry } from '@/lib/models';
import type { Customer } from '@/lib/models';
import React, { useState, useEffect } from 'react';
import {
  Badge,
  Container,
  ButtonGroup,
  Button,
  Offcanvas,
  Image,
} from 'react-bootstrap';
import { toast } from 'react-toastify';
import { API_URL, assertSession, getHeader } from '../../utils';
import {
  BuyChipsCard,
  CancelCard,
  LostCard,
  PenaltyCard,
  ReferBonusCard,
  ReversalCard,
  SpinNWinCard,
  WithdrawalCard,
  WonCard,
  DisputeCard,
  DiamondCredit,
  DiamondDebit,
} from './cards';
import WithdrawlInfo from './WithdrawlInfo';
import {
  ChevronLeft,
  ChevronRight,
  Download as DownloadIcon,
} from 'react-bootstrap-icons';
import {
  NavigationState,
  useNavigate,
  useSearchParams,
} from '@/lib/navigation';
import DateRangePicker from '../../components/DateRangePicker';
import { ArrowRightSquareFill } from 'react-bootstrap-icons';
import dayjs from 'dayjs';
import HeaderSection from '../../components/HeaderSection';
import ErrorPopup from '../../components/popupScreens/ErrorPopup';
import LoadingSpinner from '../../components/LoadingSpinner';
const noDataIcon = '/media/svg/view-list.svg';

const WinnerScreenShotInfo = ({
  show,
  onHide,
  WinnerScreenshootInfoLink,
}: {
  show: boolean;
  onHide: () => void;
  WinnerScreenshootInfoLink: string;
}) => {
  return (
    <Offcanvas
      show={show}
      onHide={onHide}
      placement="bottom"
      style={{
        height: '80%',
      }}
    >
      <Offcanvas.Header
        className="d-flex justify-content-center align-items-center"
        closeButton
      >
        <Offcanvas.Title>
          <b>Opponent Result Screenshoot</b>
        </Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>
        <Image
          src={WinnerScreenshootInfoLink}
          className="mx-auto rounded-3 border border-dark"
        />
      </Offcanvas.Body>
    </Offcanvas>
  );
};

const renderHistory = (
  history: HistoryEntry,
  showWithdrawlInfo: (id: string) => void,
  showWinnerScreenShoot: (url: string) => void,
  onClick: (entry: HistoryEntry) => void,
  navigate: {
    (
      to:
        | (string | { pathname: string; search?: string; hash?: string })
        | number,
      options?: { replace?: boolean; state?: NavigationState },
    ): void;
    (arg0: string): void;
  },
) => {
  const historyType = history.historyType;
  switch (historyType) {
    case 'win':
      const showEye =
        history.naration.includes('Tournament Won Prize') &&
        history.gameTag === 'tournament';
      console.log('showEye: ', showEye);
      return (
        <>
          {showEye ? (
            <Button
              variant="ghost"
              className="p-0"
              style={{
                backgroundColor: '#FFCA37',
                border: 'none',
                background: 'transparent',
                boxShadow: 'none',
              }}
              onClick={() => {
                navigate(`/ludo-tournament/${history?.uniqueId.split('-')[0]}`);
              }}
            >
              <WonCard
                key={history.uniqueId}
                history={history}
                showEye={showEye}
              />
            </Button>
          ) : (
            <WonCard key={history.uniqueId} history={history} />
          )}
        </>
      );
    case 'lose':
      return (
        <LostCard
          key={history.uniqueId}
          history={history}
          showWinnerScreenShoot={showWinnerScreenShoot}
        />
      );
    case 'cancel':
      return <CancelCard key={history.uniqueId} history={history} />;
    case 'buy': {
      if (history.gameTag === 'spin-wheel') {
        return <SpinNWinCard key={history.uniqueId} history={history} />;
      } else if (history.uniqueId.includes('refund')) {
        return <ReversalCard key={history.uniqueId} history={history} />;
      }

      const showEye = history.naration.includes('Chips Added Via UPI');

      return (
        <>
          {showEye ? (
            <Button
              variant="ghost"
              className="p-0"
              style={{
                backgroundColor: '#FFCA37',
                border: 'none',
                background: 'transparent',
                boxShadow: 'none',
              }}
              onClick={() => {
                onClick(history);
              }}
            >
              <BuyChipsCard
                key={history.uniqueId}
                showEye={showEye}
                history={history}
              />
            </Button>
          ) : (
            <BuyChipsCard key={history.uniqueId} history={history} />
          )}
        </>
      );
    }
    case 'sell':
      return (
        <WithdrawalCard
          key={history.uniqueId}
          history={history}
          showWithdrawlInfo={showWithdrawlInfo}
        />
      );
    case 'penalty':
      return <PenaltyCard key={history.uniqueId} history={history} />;
    case 'refer':
      return <ReferBonusCard key={history.uniqueId} history={history} />;
    case 'dispute':
      return <DisputeCard key={history.uniqueId} history={history} />;
    case 'credit':
      return <DiamondCredit key={history.uniqueId} history={history} />;
    case 'debit':
      return <DiamondDebit key={history.uniqueId} history={history} />;
    default:
      return null;
  }
};

/**
 * categories are supported to 1 level deep
 */
const categories: Record<string, string[]> = {
  all: [],
  wallet: ['buy', 'sell', 'refund'],
  games: [
    'app-classic',
    'classic',
    // '2-token',
    // '3-token',
    // 'quick',
    '1-token',
    'snakes-n-ladder',
    // 'multiplayer',
    'tournament',
  ],
};

const HistoryComponent = ({ user }: { user: Customer }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useSearchParams();
  const [showMoreInfo, setShowMoreInfo] = useState(false);
  const [searchTerm, setSearchTerm] = useState(query.get('search') || '');
  const handleMoreInfoClose = () => setShowMoreInfo(false);
  const handleMoreInfoShow = () => setShowMoreInfo(true);
  const [withdrawlInfo, setWithdrawlInfo] = useState({});
  const [showDownload, setShowDownload] = useState(false);
  const [downloadRange, setDownloadRange] = useState({
    startDate: dayjs().subtract(4, 'days').toDate(),
    endDate: new Date(),
  });

  const [showWinnerScreenshootInfo, setShowWinnerScreenshootInfo] =
    useState(false);
  const [WinnerScreenshootInfoLink, setWinnerScreenshootInfoLink] =
    useState('');
  const handleWinnerScreenshootClose = () =>
    setShowWinnerScreenshootInfo(false);
  const handleWinnerScreenshootShow = () => setShowWinnerScreenshootInfo(true);

  const [loading, setLoading] = useState(false);

  const [viewHistory, setViewHistory] = useState<HistoryEntry>();
  const [showHistoryDetail, setShowHistoryDetail] = useState(false);

  const [errorPopupMessage, setErrorPopupMessage] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  const showWithdrawlInfo = async (id: string) => {
    try {
      setWithdrawlInfo({});
      handleMoreInfoShow();
      const res = await fetch(`${API_URL}/user/withdraw-info/${id}`, {
        method: 'GET',
        mode: 'cors',
        headers: getHeader(),
      });
      const resData = await res.json();
      assertSession(resData);
      if (!resData.success) {
        throw new Error(resData.err);
      }
      setWithdrawlInfo(resData.data);
    } catch (e) {
      if (e instanceof Error) {
        // toast.error(e.message);
        setErrorPopupMessage(e.message);
        setShowErrorPopup(true);
      } else {
        // toast.error('Something Went Wrong');
        setErrorPopupMessage('Something Went Wrong');
        setShowErrorPopup(true);
      }
    }
  };

  const showWinnerScreenShoot = (link: React.SetStateAction<string>) => {
    setWinnerScreenshootInfoLink(link);
    handleWinnerScreenshootShow();
  };

  const [activeCategory, setActiveCategory] = useState(
    query.get('category') || 'all',
  );
  const [activeSubCategory, setActiveSubCategory] = useState(
    query
      .get('subCategory')
      ?.split(',')
      ?.map((v) => v.trim()) || [],
  );
  const [histories, setHistories] = useState<HistoryEntry[]>([]);
  const [page, setPage] = useState(parseInt(query.get('page') || '') || 1);
  const [perPage, setPerPage] = useState(
    parseInt(query.get('perPage') || '') || 50,
  );
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState(
    query.get('search') || searchTerm,
  );

  const [isChoosingCustom, setIsChoosingCustom] = useState(false);
  // for ui purpose
  const [activeLabel, setActiveLabel] = useState('');

  const historyPresets = [
    {
      label: 'Last 1 Month',
      onClick: () => {
        setIsChoosingCustom(false);
        setDownloadRange({
          startDate: dayjs().subtract(1, 'month').toDate(),
          endDate: new Date(),
        });
        setActiveLabel('Last 1 Month');
      },
    },
    {
      label: 'Last 3 Month',
      onClick: () => {
        setIsChoosingCustom(false);
        setDownloadRange({
          startDate: dayjs().subtract(3, 'month').toDate(),
          endDate: new Date(),
        });
        setActiveLabel('Last 3 Month');
      },
    },
    {
      label: 'Last 6 Month',
      onClick: () => {
        setIsChoosingCustom(false);

        setDownloadRange({
          startDate: dayjs().subtract(6, 'month').toDate(),
          endDate: new Date(),
        });
        setActiveLabel('Last 6 Month');
      },
    },
    {
      label: 'Last 1 Year',
      onClick: () => {
        setIsChoosingCustom(false);

        setDownloadRange({
          startDate: dayjs().subtract(1, 'year').toDate(),
          endDate: new Date(),
        });

        setActiveLabel('Last 1 Year');
      },
    },
    {
      label: 'Custom',
      onClick: () => {
        setIsChoosingCustom(true);
        setActiveLabel('Custom');
        setDownloadRange({
          startDate: dayjs().subtract(4, 'days').toDate(),
          endDate: new Date(),
        });
      },
    },
  ];

  const getHistories = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('perPage', String(perPage));
      params.set('category', activeCategory);
      params.set('subCategory', activeSubCategory.join(','));
      params.set('search', searchQuery);

      const url = `${API_URL}/user/history?${params.toString()}`;

      const res = await fetch(url, {
        method: 'GET',
        mode: 'cors',
        headers: getHeader(),
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.err);
      }

      assertSession(data);

      setHistories(
        data?.userHistories.map(
          (history: { closingBalance: number; amount: number }) => {
            history.closingBalance = Number(history.closingBalance?.toFixed(2));
            history.amount = Number(history.amount?.toFixed(2));
            return history;
          },
        ),
      );

      setTotalPages(data.totalPages);
    } catch (e) {
      console.log(e);
      if (e instanceof Error) {
        // toast.error(e.message);
        setErrorPopupMessage(e.message);
        setShowErrorPopup(true);
      } else {
        // toast.error('Something Went Wrong');
        setErrorPopupMessage('Something Went Wrong');
        setShowErrorPopup(true);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setQuery(
      `?${new URLSearchParams({
        category: activeCategory,
        subCategory: activeSubCategory.join(','),
        page: String(page),
        perPage: String(perPage),
        search: searchQuery,
      })}`,
    );

    getHistories();
  }, [activeCategory, activeSubCategory, perPage, page, searchQuery]);

  useEffect(() => {
    const txnStatus = query.get('txn');
    switch (txnStatus) {
      case 'success':
        toast.success('Successfully Added Chips');
        break;
      case 'failed':
        // toast.error(
        // 	'Payment Failed ! If money deducted from your account, it will be refunded in 7-10 days.',
        // );
        setErrorPopupMessage(
          'Payment Failed ! If money deducted from your account, it will be refunded in 7-10 days.',
        );
        setShowErrorPopup(true);
        break;
      case 'pending':
        // toast.error(
        // 	'Payment is Pending from Bank ! Please Wait for 20-30 minutes.',
        // );
        setErrorPopupMessage(
          'Payment is Pending from Bank ! Please Wait for 20-30 minutes.',
        );
        setShowErrorPopup(true);
        break;
      default:
        break;
    }
  }, []);

  const [isDownloadingHistory, setIsDownloadingHistory] = useState(false);

  async function downloadHistories() {
    try {
      setIsDownloadingHistory(true);
      const res = await fetch(
        `${API_URL}/user/history-pdf?from=${downloadRange.startDate}&to=${downloadRange.endDate}`,
        {
          method: 'GET',
          mode: 'cors',
          headers: getHeader(),
        },
      );
      if (!res.ok) throw new Error('Failed to download file');

      // Check if the response contains a direct file URL
      const contentDisposition = res.headers.get('content-disposition');
      if (contentDisposition) {
        const fileUrl = res.url;
        window.open(fileUrl, '_blank');
        return;
      }

      // Fallback: Handle JSON error response
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await res.json();
        // toast.error(data.err);
        setErrorPopupMessage(data.err);
        setShowErrorPopup(true);
        return;
      }

      // If API directly returns a file stream, use it
      const fileUrl = URL.createObjectURL(await res.blob());
      window.open(fileUrl, '_blank');
    } catch (err) {
      console.error(err);
      // toast.error('Something went wrong');
      setErrorPopupMessage('Something went wrong');
      setShowErrorPopup(true);
    } finally {
      setIsDownloadingHistory(false);
    }
  }

  /**
   *
   * @param {typeof categories} categories
   */
  const renderBadges = (
    activeCategory: string,
    activeSubCategory: string[] = [],
  ) => {
    const content = [];

    const categoryJsx = Object.keys(categories).map((category) => (
      <Badge
        pill
        key={category}
        bg={category === activeCategory ? '#FFCA37' : '#999999'}
        text={category === activeCategory ? 'black' : 'white'}
        className="text-capitalize me-2 py-2 px-4 border text-dark"
        style={{
          cursor: 'pointer',
          backgroundColor: category === activeCategory ? '#FFCA37' : '#999999',
          fontFamily: 'Poppins',
        }}
        onClick={() => {
          if (loading) {
            return;
          }

          setActiveCategory(category);
          setActiveSubCategory([]);
          setPage(1);
        }}
      >
        {category}
      </Badge>
    ));

    content.push(
      <div className="d-flex justify-content-between overflow-auto">
        {categoryJsx}
      </div>,
    );

    const subCateogoryJsx = Object.values(categories[activeCategory]).map(
      (subCategory) => (
        <>
          <Badge
            pill
            key={subCategory}
            bg={activeSubCategory.includes(subCategory) ? '#FFCA37' : '#999999'}
            text={activeSubCategory.includes(subCategory) ? 'black' : 'white'}
            className="text-capitalize me-2 py-2 px-4 border text-dark"
            style={{
              cursor: 'pointer',
              backgroundColor: activeSubCategory.includes(subCategory)
                ? '#FFCA37'
                : '#999999',
            }}
            onClick={() => {
              if (loading) {
                return;
              }

              setActiveSubCategory((prev) => {
                if (prev.includes(subCategory)) {
                  return prev.filter((v) => v !== subCategory);
                }
                return [...prev, subCategory];
              });
              setPage(1);
            }}
          >
            {subCategory}
          </Badge>
        </>
      ),
    );

    content.push(
      subCateogoryJsx.length ? (
        <div className="d-flex justify-content-start overflow-auto w-100">
          {subCateogoryJsx}
        </div>
      ) : null,
    );

    return content;
  };

  const handleClose = () => setShowDownload(false);
  const onViewHistory = (history: HistoryEntry) => {
    setViewHistory(history);
    setShowHistoryDetail(true);
  };

  const handleCloseHistoryDetail = () => {
    setShowHistoryDetail(false);
  };

  return (
    <>
      <HeaderSection
        title="History"
        showBackButton={true}
        backUrl="/wallet"
        amount={true}
      />
      <div style={{ padding: '10px' }}>
        <button
          className="d-flex gap-1 justify-content-center ms-auto align-items-center btn"
          style={{
            height: 26,
            borderColor: '#FFCA37',
            color: '#FFCA37',
            backgroundColor: showDownload ? '#FFCA37' : 'transparent',
          }}
          onClick={() => setShowDownload(true)}
        >
          <DownloadIcon size={16} color={showDownload ? '#000' : '#FFCA37'} />
          {/* <small>Download History</small> */}
        </button>
        <Container className="d-flex mt-0 flex-column align-items-start gap-1 justify-content-start overflow-auto mb-3 pt-1 px-0 w-100">
          {renderBadges(activeCategory, activeSubCategory)}
        </Container>
        {
          <form
            className="d-flex ms-auto"
            onSubmit={(e) => {
              e.preventDefault();
              setSearchQuery(searchTerm);
            }}
          >
            <input
              type="tel"
              className="form-control me-2"
              style={{
                marginLeft: '1px',
                borderRadius: '10px',
                fontFamily: 'Poppins',
                boxShadow: 'none',
                border: '1px solid #000',
              }}
              placeholder="Enter Room code or UTR number"
              onChange={({ target: { value } }) => {
                if (!Number.isNaN(Number(value))) {
                  setSearchTerm(value);
                }
              }}
              value={searchTerm}
              pattern="^\d{8}|\d{12}$"
              required
              onInvalid={(e) => {
                e.currentTarget.setCustomValidity(
                  'Input must be either 8 room code or 12 digit UTR',
                );
              }}
              minLength={8}
              maxLength={12}
            />
            {searchQuery?.length ? (
              <Button
                variant="danger"
                type="reset"
                style={{
                  margin: '0 1px',
                }}
                onClick={() => {
                  setSearchTerm('');
                  setSearchQuery('');
                }}
              >
                Clear
              </Button>
            ) : null}
            <button
              className="btn"
              type="submit"
              disabled={searchTerm.length < 8}
              style={{
                backgroundColor: '#FFCA37',
                color: 'black',
                borderRadius: '10px',
                fontFamily: 'Poppins',
                boxShadow: 'none',
                border: 'none',
              }}
            >
              Search
            </button>
          </form>
        }
        {loading ? (
          <div>
            {/* <Spinner animation={'border'} variant={'primary'} /> */}
            <LoadingSpinner />
          </div>
        ) : !histories?.length ? (
          <div
            style={{
              display: 'grid',
              placeItems: 'center',
              marginTop: '30%',
            }}
          >
            <img src={noDataIcon} alt="no history" width="80px" height="80px" />
            <p
              style={{
                fontFamily: 'Poppins',
                fontSize: '14px',
                fontWeight: '600',
              }}
            >
              Not Enough Data
            </p>
          </div>
        ) : (
          <Container
            className="d-flex flex-column align-items-stretch px-0 py-3 overflow-auto"
            fluid
          >
            <ul className="list-group list-group-flush">
              {histories?.map((history) =>
                renderHistory(
                  history,
                  showWithdrawlInfo,
                  showWinnerScreenShoot,
                  onViewHistory,
                  navigate,
                ),
              )}
            </ul>
            <ButtonGroup
              style={{
                marginTop: '20px',
                // backgroundColor: 'none',
                backgroundColor: 'transparent',
              }}
            >
              <Button
                disabled={page === 1}
                onClick={() => {
                  if (page - 1 < 1) {
                    return;
                  }
                  setPage((page) => {
                    return page - 1;
                  });
                }}
                style={{
                  backgroundColor: page === 1 ? '#E0E0E0' : '#999999',
                  border: 'none',
                  color: '#fff',
                }}
              >
                <ChevronLeft />
              </Button>
              {page - 2 < 1 ? null : (
                <Button
                  onClick={() => {
                    setPage((page) => page - 2);
                  }}
                  style={{
                    backgroundColor: 'white',
                    color: 'black',
                    border: '1px solid #999999',
                  }}
                >
                  {page - 2}
                </Button>
              )}
              {page - 1 < 1 ? null : (
                <Button
                  onClick={() => setPage((page) => page - 1)}
                  style={{
                    backgroundColor: 'white',
                    color: 'black',
                    border: '1px solid #999999',
                  }}
                >
                  {page - 1}
                </Button>
              )}
              <Button
                disabled
                style={{
                  backgroundColor: '#FFCA37',
                  color: 'black',
                  border: '1px solid #FFCA37',
                  fontWeight: 'bold',
                }}
              >
                {page}
              </Button>
              {page + 1 > totalPages ? null : (
                <Button
                  onClick={() => setPage((page) => page + 1)}
                  style={{
                    backgroundColor: 'white',
                    color: 'black',
                    border: '1px solid #999999',
                  }}
                >
                  {page + 1}
                </Button>
              )}
              {page + 2 > totalPages ? null : (
                <Button
                  onClick={() => setPage((page) => page + 2)}
                  style={{
                    backgroundColor: 'white',
                    color: 'black',
                    border: '1px solid #999999',
                  }}
                >
                  {page + 2}
                </Button>
              )}
              <Button
                disabled={page + 1 > totalPages}
                onClick={() => {
                  if (page + 1 > totalPages) {
                    return;
                  }
                  setPage((page) => {
                    return page + 1;
                  });
                }}
                style={{
                  backgroundColor:
                    page + 1 > totalPages ? '#E0E0E0' : '#999999',
                  border: 'none',
                  color: '#fff',
                }}
              >
                <ChevronRight />
              </Button>
            </ButtonGroup>
          </Container>
        )}
      </div>
      <WithdrawlInfo
        show={showMoreInfo}
        onHide={handleMoreInfoClose}
        withdrawlInfo={withdrawlInfo}
      />
      <WinnerScreenShotInfo
        onHide={handleWinnerScreenshootClose}
        show={showWinnerScreenshootInfo}
        WinnerScreenshootInfoLink={WinnerScreenshootInfoLink}
      />
      <Offcanvas
        show={showDownload}
        onHide={handleClose}
        placement="bottom"
        style={{ height: isChoosingCustom ? '40rem' : '25rem' }}
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Download History</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div
            style={{
              display: 'grid',
              gap: '5px',
              gridTemplateColumns: 'repeat(1, 1fr)',
              marginBottom: '8px',
              width: '100%',
            }}
          >
            {historyPresets.map(
              ({ label, onClick }: { label: string; onClick: () => void }) => (
                <Button
                  key={label}
                  onClick={onClick}
                  // variant={activeLabel === label ? 'primary' : 'outline-primary'}
                  style={{
                    backgroundColor:
                      activeLabel === label ? '#FFCA37' : 'white',
                    color: activeLabel === label ? 'black' : 'black',
                    borderColor: activeLabel === label ? '#FFCA37' : '#999999',
                    boxShadow: 'none',
                  }}
                  // style={{
                  // 	gridColumn: label === 'Custom' ? 'span 2' : '',
                  // }}
                >
                  {label}
                </Button>
              ),
            )}
          </div>

          <div className="d-flex flex-column gap-3 justify-content-center align-items-center">
            <div className="d-flex w-100 align-items-center gap-2 justify-content-between">
              <input
                type="text"
                disabled
                className="form-control"
                placeholder="Select Start Date"
                value={dayjs(downloadRange.startDate).format('DD MMM YYYY')}
              />
              <span>
                <ArrowRightSquareFill size={28} />
              </span>
              <input
                type="text"
                disabled
                className="form-control"
                placeholder="Select End Date"
                value={dayjs(downloadRange.endDate).format('DD MMM YYYY')}
              />
            </div>
            {isChoosingCustom ? (
              <DateRangePicker
                onUpdate={(
                  range: React.SetStateAction<{
                    startDate: Date;
                    endDate: Date;
                  }>,
                ) => {
                  setDownloadRange(range);
                }}
                initialRange={downloadRange}
              />
            ) : null}
            <Button
              // variant="primary"
              style={{
                backgroundColor: '#FFCA37',
                color: 'black',
                borderColor: '#FFCA37',
                boxShadow: 'none',
                fontFamily: 'Poppins',
              }}
              className="w-100"
              disabled={isDownloadingHistory || !activeLabel}
              onClick={() => {
                downloadHistories();
              }}
            >
              {isDownloadingHistory ? 'Downloading...' : 'Download'}
            </Button>
          </div>
        </Offcanvas.Body>
      </Offcanvas>

      <Offcanvas
        show={showHistoryDetail}
        onHide={handleCloseHistoryDetail}
        placement="bottom"
        style={{
          height: 'auto',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
        }}
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Deposit Details</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <div className="d-flex flex-column gap-2">
            <small className="align-self-start">UTR: {viewHistory?.utr}</small>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
      <ErrorPopup
        errorMessage={errorPopupMessage}
        show={showErrorPopup}
        onClose={() => setShowErrorPopup(false)}
      />
    </>
  );
};

export default HistoryComponent;
