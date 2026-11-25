import type { WithdrawalDetails } from '@/lib/models';
import React from 'react';
import { Badge, Offcanvas } from 'react-bootstrap';
import { getHistoryBadgeBG, getWithdrawalStatus } from '../../utils';
import { Link } from '@/lib/navigation';

const InfoBanner = ({
  withdrawalStatus,
  extra,
}: {
  withdrawalStatus: string;
  extra: React.ReactNode;
}) => {
  if (withdrawalStatus === 'ERROR') {
    if (extra === 'REVERSED')
      return (
        <p
          style={{
            fontSize: '0.7rem',
          }}
        >
          नोट:- आपका Withdrawl बैंक की तरफ से Reverse कर दिया गया है इसका मतलब
          है की पैसा आपके ID में रिफंड कर दिया गया है जिसे आप हिस्ट्री में
          'Withdrawl Reversed By Bank' के नाम से देख सकते है। Reverse के बाद भी
          यदि आपके पैसे नहीं आये है तो&nbsp;<Link to="/support">Support</Link>
          &nbsp;पेज में से हमें संपर्क करें ।
        </p>
      );
    return (
      <p
        style={{
          fontSize: '0.7rem',
        }}
      >
        नोट:- यह Withdrawl - Failed हो चूका है, इसका मतलब है की पैसा आपके ID में
        Refund कर दिया गया है। रिफंड Deposite आप History में 'Withdrawl Failed'
        के नाम से देख सकते है। यदि आपको रिफंड नहीं दिख रहा है तो&nbsp;
        <Link to="/support">Support</Link>&nbsp;पेज में से हमें संपर्क करें ।
      </p>
    );
  }
  if (withdrawalStatus === 'PENDING') {
    return (
      <p
        style={{
          fontSize: '0.7rem',
        }}
      >
        नोट:- आपका Withdrawl अभी 'Pending from Bank' है। वह बैंक की तरफ़ से
        Pending है हमारे तरफ़ से भेज दिया गया है। इसलिये कृपया 1-5 दिन का
        इंतज़ार करे । पेंडिंग हटने के बाद भी यदि आपके पैसे नहीं आते है तो&nbsp;
        <Link to="/support">Support</Link>&nbsp;पेज में से हमें संपर्क करें ।
      </p>
    );
  }
  if (withdrawalStatus === 'SUCCESS') {
    return (
      <p
        style={{
          fontSize: '0.7rem',
        }}
      >
        नोट:- आपका Withdrawl - Success हो गया है , आप दी हुई UPI ID में चेक कर
        सकते है। यदि आपकी UPI ID सही है लेकिन बैंक में अभी पैसा नहीं आया है तो
        3-5 दिन का इंतज़ार करें Withdrawl बैंक से 'Reversal' आते ही आपके ID में
        पैसा ऐड कर दिया जायेगा। यदि Success हुए 7 दिन से ऊपर हो गया है तो&nbsp;
        <Link to="/support">Support</Link>&nbsp;पेज में से हमें संपर्क करें ।
      </p>
    );
  }

  return (
    <p
      style={{
        fontSize: '0.7rem',
      }}
    >
      नोट:- यदि आपका Withdrawl स्टेटस 'Pending' दिखा रहा है तो वो बैंक की तरफ़
      से Pending है हमारे तरफ़ से भेज दिया गया है। इसलिये कृपया 1-5 दिन का
      इंतज़ार करे । पेंडिंग हटने के बाद भी यदि आपके पैसे नहीं आते है तो &nbsp;
      <Link to="/support">Support</Link>&nbsp;पेज में से हमें संपर्क करें ।
    </p>
  );
};

const WithdrawlInfo = ({
  show,
  onHide,
  withdrawlInfo,
}: {
  show: boolean;
  onHide: () => void;
  withdrawlInfo: WithdrawalDetails;
}) => {
  return (
    <Offcanvas
      show={show}
      onHide={onHide}
      placement="bottom"
      style={{
        height: '60%',
      }}
    >
      <Offcanvas.Header
        className="d-flex justify-content-center align-items-center"
        closeButton
      >
        <Offcanvas.Title>
          <b>Withdrawl Details</b>
        </Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>
        {!!withdrawlInfo.withdrawFee && (
          <div>
            <div className="d-flex flex-row align-items-center justify-content-between">
              <span className="text-capitalize">
                <b>Withdrawal Fee:</b>
              </span>
              <span>{withdrawlInfo?.withdrawFee}Rs</span>
            </div>
            <hr />
          </div>
        )}
        <div>
          <div className="d-flex flex-row align-items-center justify-content-between">
            <span className="text-capitalize">
              <b>UPI ID / Ac. Number:</b>
            </span>
            <span>{withdrawlInfo?.upiId}</span>
          </div>
          <hr />
        </div>
        <div>
          <div className="d-flex flex-row align-items-center justify-content-between">
            <span className="text-capitalize">
              <b>Bank Name:</b>
            </span>
            <span>{withdrawlInfo?.vpaFullName}</span>
          </div>
          <hr />
        </div>
        <div>
          <div className="d-flex flex-row align-items-center justify-content-between">
            <span className="text-capitalize">
              <b>UTR:</b>
            </span>
            <span>{withdrawlInfo?.utr || 'N/A'}</span>
          </div>
          <hr />
        </div>
        <div>
          <div className="d-flex flex-row align-items-center justify-content-between">
            <span className="text-capitalize">
              <b>Status:</b>
            </span>
            <span>
              <Badge
                className="text-capitalize mb-1"
                style={{ fontSize: '0.7rem', marginLeft: '-4px' }}
                pill
                bg={getHistoryBadgeBG(withdrawlInfo.status || '')}
              >
                {getWithdrawalStatus({
                  withdrawalStatus: withdrawlInfo.status || '',
                  extra: withdrawlInfo?.extra,
                  modifyPending: true,
                })}
              </Badge>
            </span>
          </div>
          <hr />
        </div>
        <div>
          <div className="d-flex flex-row align-items-center justify-content-between">
            <span className="text-capitalize">
              <b>Request Time:</b>
            </span>
            <span>
              {withdrawlInfo?.requestTime &&
                new Date(withdrawlInfo?.requestTime).toLocaleString()}
            </span>
          </div>
          <hr />
        </div>
        <div>
          <div className="d-flex flex-row align-items-center justify-content-between">
            <span className="text-capitalize">
              <b>Processed Time:</b>
            </span>
            <span>
              {withdrawlInfo?.processTime &&
                new Date(withdrawlInfo?.processTime).toLocaleString()}
            </span>
          </div>
          <hr />
        </div>
        <InfoBanner
          withdrawalStatus={withdrawlInfo.status || ''}
          extra={withdrawlInfo?.extra}
        />
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default WithdrawlInfo;
