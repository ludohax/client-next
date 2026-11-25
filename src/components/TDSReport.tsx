import { useState, useContext, useEffect } from 'react';
import { UserContext } from '../hook/User';
import NoKYC from './NoKYC';
import { API_URL, getHeader } from '../utils';
import SubmitPAN from './SubmitPAN';
import HeaderSection from './HeaderSection';
import { useNavigate } from '@/lib/navigation';
import LoadingSpinner from './LoadingSpinner';
const EmptyList = '/media/referral/view-list.svg';
const TaxMoneyBag = '/media/referral/tax-money-bag.svg';
const Checklist = '/media/referral/checklist.svg';
const PanCard = '/media/referral/pan-card.svg';
const TdsImage = '/media/referral/tds-vector.svg';

export default function TDSReport({}: {}) {
  const navigate = useNavigate();
  const { userInCtx: user } = useContext(UserContext);
  const [tdsData, setTdsData] = useState<{
    totalTds: number;
    currentMonthTds: number;
    lastMonthTds: number;
    currentFinancialYear: string;
    currentFinancialYearTds: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchTDSInfo() {
    try {
      const response = await fetch(`${API_URL}/user/tds-info`, {
        method: 'GET',
        headers: getHeader(),
      });
      const responseBody = await response.json();
      if (!responseBody.err) {
        setTdsData(responseBody.data);
      }
    } catch (error) {
      console.error('Error fetching TDS info:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchTDSInfo();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user.isVerified) {
    return <NoKYC />;
  }

  if (!user.pan) {
    return <SubmitPAN />;
  }

  const handleGoBack = () => {
    navigate('/profile');
  };

  const formatAmount = (amount: number) => {
    return amount % 1 === 0 ? amount : amount.toFixed(2);
  };

  const formatFinancialYear = (year: string) => {
    return year
      ? year
          .split('-')
          .map((y) => y.slice(-2))
          .join('-')
      : '';
  };

  return (
    <>
      <HeaderSection
        title={'TDS'}
        backUrl="/profile"
        showBackButton={true}
        amount={true}
      />
      {tdsData ? (
        <section className="tds-list-container">
          <div className="tds-card">
            <header className="total-tds-section">
              <h2 className="total-tds-title">Total TDS Paid</h2>
              <p className="total-tds-amount">
                ₹{formatAmount(tdsData.totalTds || 0)}
              </p>
              <figure className="tax-sticker">
                <img src={TaxMoneyBag} alt="Tax" className="tax-moneybag" />
              </figure>
              <div className="tds-info-container">
                <span className="tds-info-text">
                  We pay your TDS! You get 100% Cashback, so you keep all your
                  winnings without any tax deduction! 💰
                </span>
              </div>
            </header>

            <section className="month-summary-section">
              <article className="month-summary-item">
                <h6>This Month</h6>
                <span className="month-amount">
                  ₹{formatAmount(tdsData.currentMonthTds || 0)}
                </span>
              </article>
              <div className="month-summary-separator"></div>
              <article className="month-summary-item">
                <h6>Last Month</h6>
                <span className="month-amount">
                  ₹{formatAmount(tdsData.lastMonthTds || 0)}
                </span>
              </article>
              <div className="month-summary-separator"></div>
              <article className="month-summary-item">
                <h6>
                  FY ({formatFinancialYear(tdsData.currentFinancialYear)})
                </h6>
                <span className="month-amount">
                  ₹{formatAmount(tdsData.currentFinancialYearTds || 0)}
                </span>
              </article>
            </section>
          </div>
          <section className="pan-details-section">
            <div className="pan-details-content">
              <img src={PanCard} alt="PAN" className="pan-icon" />
              <div className="pan-text-container">
                <p className="pan-number-label">Your PAN NUMBER</p>
                <p className="pan-number">
                  {typeof user.pan === 'string'
                    ? user.pan
                    : user.pan?.panNumber}
                </p>
              </div>
            </div>
            <div className="pan-verification">
              <img src={Checklist} alt="Verified" className="verified-icon" />
            </div>
          </section>
          <p className="download-certificates-text" style={{ opacity: '0.7' }}>
            Download TDS Certificates
          </p>
          <section className="download-tds-section">
            <div className="download-tds-content">
              <img src={TdsImage} alt="TDS" className="tds-icon" />
              <p className="tds-year">Financial Year 25-26</p>
            </div>
            <div className="tds-arrow">
              <span>{'>'}</span>
            </div>
          </section>
        </section>
      ) : (
        <section className="no-data-container">
          <figure>
            <img src={EmptyList} alt="No Data" className="empty-list-image" />
          </figure>

          <p className="no-data-text" style={{ color: '#000' }}>
            Not Enough Data
          </p>
          {/* <Button variant="secondary" className="go-back-button" onClick={handleGoBack}>
						Go Back
					</Button> */}
        </section>
      )}
    </>
  );
}
