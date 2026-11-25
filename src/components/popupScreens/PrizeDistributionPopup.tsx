import { useState } from 'react';
import { Offcanvas } from 'react-bootstrap';

const PrizeDistributionPopup = ({
  show,
  onHide,
}: {
  show: boolean;
  onHide: () => void;
}) => {
  const [language, setLanguage] = useState('hindi');

  const toggleLanguage = () => {
    setLanguage(language === 'english' ? 'hindi' : 'english');
  };

  const getPrizeDistributionContent = () => {
    if (language === 'english') {
      return (
        <>
          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🎖</span>
              <strong>Same Ranks:</strong> If two or more players tie, their
              prize amounts will be combined and divided equally. Tied players
              will share the same rank, and the next rank will be skipped. If
              the tie is at the last prize position, the prize will be equally
              split. 🤝
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">📦</span>
              <strong>Product Rewards:</strong> If the reward is a product, it
              will be delivered to your KYC-verified address after prior
              notification on your registered mobile number. In case the
              delivery fails, no re-attempt will be made.
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">💰</span>
              <strong>Cash Prizes:</strong> All cash prizes will be instantly
              credited to your wallet as Deposit Cash. This amount cannot be
              withdrawn directly and must be used to play games before
              withdrawal. 🎮
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🔐</span>
              <strong>Policy & Fair Play:</strong> We reserve the right to
              modify the prize distribution policy at any time. In case of any
              suspicious or fraudulent activity, your winnings may be withheld
              or cancelled. 🚫🔍
            </div>
          </div>
        </>
      );
    } else {
      return (
        <>
          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🎖</span>
              <strong>समान रैंक:</strong> अगर दो या ज्यादा खिलाड़ी टाई करते हैं,
              तो उनकी रैंक के पुरस्कार जोड़कर बराबर बाँटे जाएंगे। लीडरबोर्ड पर
              सबको एक ही रैंक दी जाएगी और अगली रैंक स्किप होगी। अंतिम पुरस्कार
              पर टाई होने पर राशि बराबर बाँटी जाएगी। 🤝
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">📦</span>
              <strong>उत्पाद पुरस्कार:</strong> यदि पुरस्कार कोई उत्पाद है, तो
              वह आपके KYC सत्यापित पते पर भेजा जाएगा, और आपके पंजीकृत मोबाइल
              नंबर पर पहले ही सूचना दी जाएगी। अगर डिलीवरी असफल होती है, तो
              दोबारा डिलीवरी नहीं की जाएगी।
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">💰</span>
              <strong>नकद पुरस्कार:</strong> सभी नकद पुरस्कार तुरंत आपके वॉलेट
              में "डिपॉजिट कैश" के रूप में क्रेडिट किए जाएंगे। यह राशि सीधे
              निकाली नहीं जा सकती और इसे निकालने से पहले गेम खेलना अनिवार्य है।
              🎮
            </div>
          </div>

          <div className="points-info-item">
            <div>
              <span className="points-info-icon">🔐</span>
              <strong>नीति और फेयर प्ले:</strong> हम कभी भी पुरस्कार वितरण नीति
              को बदलने का अधिकार सुरक्षित रखते हैं। किसी भी संदिग्ध या धोखाधड़ी
              की गतिविधि की स्थिति में, आपकी जीत रोक दी जा सकती है या रद्द की जा
              सकती है। 🚫🔍
            </div>
          </div>
        </>
      );
    }
  };

  return (
    <>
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
              {/* {language === 'hindi' ? 'पुरस्कार वितरण' : 'Prize Distribution'} */}
              {language === 'hindi'
                ? 'Prize Distribution'
                : 'Prize Distribution'}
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
              className={`language-btn ${
                language === 'english' ? 'active' : ''
              }`}
              onClick={toggleLanguage}
            >
              English
            </button>
          </div>
        </Offcanvas.Header>
        <Offcanvas.Body className="points-info-body">
          {getPrizeDistributionContent()}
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
    </>
  );
};

export default PrizeDistributionPopup;
