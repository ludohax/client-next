import { useState } from 'react';
import { Offcanvas } from 'react-bootstrap';

const PointsInfoPopup = ({
  activeTab,
  show,
  onHide,
}: {
  activeTab: string;
  show: boolean;
  onHide: () => void;
}) => {
  const [language, setLanguage] = useState('hindi');

  const toggleLanguage = () => {
    setLanguage(language === 'english' ? 'hindi' : 'english');
  };

  const getReferralContent = () => {
    if (language === 'english') {
      return (
        <>
          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🎯</span>
              <strong>1 Point = ₹1:</strong> You'll get 1 point on each rupee
              you earn from your referrals.
            </div>
          </div>

          <div className="points-info-item">
            <div className="points-info-example">
              <strong>Example:</strong> You earned Total ₹500 from referrals
              this week → You'll Earn 500 points this week
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <strong>Note:</strong> You will get maximum 1000 points from each
              referred user.
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">👥</span>
              <strong>Refer your friends</strong> and earn points whenever they
              deposit or play games. The more they play, the more you earn! 💸
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">📊</span>
              <strong>Tie? No worries!:</strong> If two players have the same
              points, the prize will be equally shared.
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🚫</span>
              <strong>Important:</strong> Any fraudulent or suspicious activity
              may lead to point reduction or disqualification. 🔍⚠️ We reserve
              the right to take necessary action.
            </div>
          </div>
        </>
      );
    } else {
      return (
        <>
          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🎯</span>
              <strong>1 पॉइंट = ₹1:</strong> हर ₹1 रेफरल कमाई पर आपको 1 पॉइंट
              मिलेगा।
            </div>
          </div>

          <div className="points-info-item">
            <div className="points-info-example">
              <strong>उदाहरण:</strong> आपने इस हफ्ते रेफ़रल से कुल ₹500 कमाए, तो
              आपको इस हफ्ते 500 पॉइंट्स मिलेंगे।
            </div>
          </div>

          {/* <div className="points-info-item">
						<div>
							<strong>नोट:</strong> हर रेफर किए गए यूजर से आपको अधिकतम 1000
							पॉइंट्स ही मिलेंगे।
						</div>
					</div> */}

          <div className="points-info-item">
            <div>
              <strong>नोट:</strong> हर रेफर किए गए यूजर से आपको अधिकतम 1000
              पॉइंट्स ही मिलेंगे।
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">👥</span>
              <strong>अपने दोस्तों को रेफर करें</strong> और जब भी वे डिपॉजिट
              करें या गेम खेलें, आपको पॉइंट्स मिलेंगे। जितना ज्यादा वो खेलेंगे,
              उतने ज्यादा आपको पॉइंट्स मिलेंगे।
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">📊</span>
              <strong>टाई हो गया?</strong> कोई बात नहीं। अगर दो प्लेयर्स के
              पॉइंट्स बराबर हुए, तो इनाम बराबर बांटा जाएगा। 🤝
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🚫</span>
              <strong>महत्वपूर्ण:</strong> किसी भी तरह की धोखाधड़ी या संदिग्ध
              गतिविधि मिलने पर आपके पॉइंट्स घटाए जा सकते हैं या आपको
              डिस्क्वालिफाई किया जा सकता है। 🔍⚠️ हम आवश्यक कार्रवाई करने का
              अधिकार सुरक्षित रखते हैं।
            </div>
          </div>
        </>
      );
    }
  };

  const getGamesContent = () => {
    if (language === 'english') {
      return (
        <>
          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🎯</span>
              <strong>1 Point = ₹1:</strong> You'll get 1 point for every ₹1 you
              spend on regular (non-tournament) games 🕹️
            </div>
          </div>

          <div className="points-info-item">
            <div className="points-info-example">
              <strong>Example:</strong> You spent ₹2500 on games this week →
              You'll earn 2500 points
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">👥</span>
              <strong>Play More, Earn More!</strong> The more you spend on
              games, the more points you earn. It's purely based on your
              gameplay investments. 🎮
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">📊</span>
              <strong>Tie? No worries!:</strong> If two players have the same
              points, the prize will be equally shared.
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🚫</span>
              <strong>Important:</strong> Any fraudulent or suspicious activity
              may lead to point reduction or disqualification. 🔍⚠️ We reserve
              the right to take necessary action.
            </div>
          </div>
        </>
      );
    } else {
      return (
        <>
          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🎯</span>
              <strong>1 पॉइंट = ₹1:</strong> हर ₹1 जो आपने रेगुलर गेम्स खेलने
              में खर्च किया है, उसके लिए आपको 1 पॉइंट मिलेगा।
            </div>
          </div>

          <div className="points-info-item">
            <div className="points-info-example">
              <strong>उदाहरण:</strong> आपने इस हफ्ते ₹2500 के गेम्स खेले, तो
              आपको 2500 पॉइंट्स मिलेंगे।
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">👥</span>
              <strong>खेलते रहो, कमाते रहो!</strong> जितना ज्यादा आप खेलेंगे,
              उतने ज्यादा पॉइंट्स कमाएंगे। यह सीधे आपके गेम में खर्च पर आधारित
              है। 🎮
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">📊</span>
              <strong>टाई हो गया?</strong> कोई बात नहीं। अगर दो प्लेयर्स के
              पॉइंट्स बराबर हुए, तो इनाम बराबर बांटा जाएगा। 🤝
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🚫</span>
              <strong>महत्वपूर्ण:</strong> किसी भी तरह की धोखाधड़ी या संदिग्ध
              गतिविधि मिलने पर आपके पॉइंट्स घटाए जा सकते हैं या आपको
              डिस्क्वालिफाई किया जा सकता है। 🔍⚠️ हम आवश्यक कार्रवाई करने का
              अधिकार सुरक्षित रखते हैं।
            </div>
          </div>
        </>
      );
    }
  };

  const getTournamentContent = () => {
    if (language === 'english') {
      return (
        <>
          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🎯</span>
              <strong>1 Point = ₹1:</strong> You'll get 1 point for every ₹1
              spent as tournament entry fee. 🏅
            </div>
          </div>

          <div className="points-info-item">
            <div className="points-info-example">
              <strong>Example:</strong> You played ₹1000 worth of tournaments
              this week → You'll earn 1000 points.
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">👥</span>
              <strong>Join Tournaments, Earn Points!</strong> You don't have to
              win — just participating helps you earn points. 🧠
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">📊</span>
              <strong>Tie? No worries!:</strong> If two players have the same
              points, the prize will be equally shared.
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🚫</span>
              <strong>Important:</strong> Any fraudulent or suspicious activity
              may lead to point reduction or disqualification. 🔍⚠️ We reserve
              the right to take necessary action.
            </div>
          </div>
        </>
      );
    } else {
      return (
        <>
          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🎯</span>
              <strong>1 पॉइंट = ₹1:</strong> हर ₹1 जो आपने किसी भी टूर्नामेंट
              में एंट्री के रूप में दिया है, उसके लिए आपको 1 पॉइंट मिलेगा।
            </div>
          </div>

          <div className="points-info-item">
            <div className="points-info-example">
              <strong>उदाहरण:</strong> आपने ₹1000 एंट्री फ़ीस वाले टूर्नामेंट
              खेले, तो आपको 1000 पॉइंट्स मिलेंगे।
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">👥</span>
              <strong>टूर्नामेंट खेलो, पॉइंट्स कमाओ!</strong> जीतना ज़रूरी नहीं,
              बस हिस्सा लेना भी आपको पॉइंट्स दिलाता है। 🧠
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">📊</span>
              <strong>टाई हो गया?</strong> कोई बात नहीं। अगर दो प्लेयर्स के
              पॉइंट्स बराबर हुए, तो इनाम बराबर बांटा जाएगा। 🤝
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🚫</span>
              <strong>महत्वपूर्ण:</strong> किसी भी तरह की धोखाधड़ी या संदिग्ध
              गतिविधि मिलने पर आपके पॉइंट्स घटाए जा सकते हैं या आपको
              डिस्क्वालिफाई किया जा सकता है। 🔍⚠️ हम आवश्यक कार्रवाई करने का
              अधिकार सुरक्षित रखते हैं।
            </div>
          </div>
        </>
      );
    }
  };

  const getContent = () => {
    switch (activeTab) {
      case 'referral':
        return getReferralContent();
      case 'games':
        return getGamesContent();
      case 'tournament':
        return getTournamentContent();
      default:
        return getReferralContent();
    }
  };

  return (
    <Offcanvas
      show={show}
      onHide={onHide}
      placement="bottom"
      style={{
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px',
        height: 'auto',
      }}
    >
      <Offcanvas.Header className="points-info-header">
        <div className="points-info-title-container">
          <div className="">
            <span className="popup-i-btn">
              <p>i</p>
            </span>
          </div>
          <Offcanvas.Title className="points-info-title">
            Points System
          </Offcanvas.Title>
        </div>
        <div className="language-toggle">
          <button
            className={`language-btn ${language === 'hindi' ? 'active' : ''}`}
            onClick={toggleLanguage}
          >
            हिंदी
          </button>
          <button
            className={`language-btn ${language === 'english' ? 'active' : ''}`}
            onClick={toggleLanguage}
          >
            English
          </button>
        </div>
      </Offcanvas.Header>
      <Offcanvas.Body className="points-info-body">
        {getContent()}
        <div
          onClick={onHide}
          className="close-btn"
          style={{
            cursor: 'pointer',
            color: 'white',
            backgroundColor: '#999999',
          }}
        >
          Close
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default PointsInfoPopup;
