const RazorpayIcon = '/media/wallet/icon_razorpay.png';
const PhonePeIcon = '/media/wallet/icon_phonepe.png';
const CashfreeIcon = '/media/wallet/icon_cashfree.png';

const PaymentProviders = () => {
  return (
    <div className="text-center">
      <div className="d-flex justify-content-center gap-5 align-items-center">
        <img
          src={RazorpayIcon}
          alt="Razorpay"
          width="80"
          height="80"
          style={{ opacity: '0.5' }}
        />
        <img
          src={PhonePeIcon}
          alt="PhonePe"
          width="70"
          height="21"
          style={{ opacity: '0.5' }}
        />
        <img
          src={CashfreeIcon}
          alt="Cashfree"
          width="80"
          height="45"
          style={{ opacity: '0.5' }}
        />
      </div>
    </div>
  );
};
export default PaymentProviders;
