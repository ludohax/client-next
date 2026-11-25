const PepeKingImage = '/media/icons/pepeking.png';

const PurchaseSummary = ({ amount }: { amount: number }) => {
  const TAX = 21.88; // in percentage
  const getTaxedAmount = () => {
    const taxedAmount = (Math.trunc(amount || 0) * TAX) / 100;
    return taxedAmount;
  };
  return (
    <>
      <div className="d-flex justify-content-between align-items-center">
        <span>
          Deposit Amount (Excl. Govt. Tax){' '}
          <span
            className="bg-opacity-25 text-black fw-medium px-1 rounded-1"
            style={{ backgroundColor: '#FFCA37' }}
          >
            A
          </span>
        </span>
        <span style={{ color: 'green' }}>
          &#8377; {Number(amount - getTaxedAmount()).toFixed(2)}
        </span>
      </div>
      <div className="d-flex justify-content-between align-items-center">
        <span>Govt. Tax (28% GST)</span>
        <span>&#8377; {getTaxedAmount().toFixed(2)}</span>
      </div>
      <hr />
      <div className="d-flex justify-content-between align-items-center">
        <span>Total</span>
        <span>&#8377; {Number(amount || 0).toFixed(2)}</span>
      </div>
      <div className="d-flex justify-content-between align-items-center">
        <span>
          Cashback Bonus
          <img src={PepeKingImage} alt="pepeking" width={32} />
          <span
            className="bg-opacity-25 text-black fw-medium px-1 rounded-1"
            style={{ backgroundColor: '#FFCA37' }}
          >
            B
          </span>
        </span>
        <span style={{ color: 'green' }}>
          &#8377; {getTaxedAmount().toFixed(2)}
        </span>
      </div>
      <hr />
      <div className="d-flex justify-content-between align-items-center">
        <span className="fw-bold">
          Add To Wallet Balance{' '}
          <span
            className="bg-opacity-25 text-black fw-medium px-1 rounded-1"
            style={{ backgroundColor: '#FFCA37' }}
          >
            A
          </span>
          {' + '}
          <span
            className="bg-opacity-25 text-black fw-medium px-1 rounded-1"
            style={{ backgroundColor: '#FFCA37' }}
          >
            B
          </span>
        </span>
        <span className="fw-medium" style={{ color: 'green' }}>
          &#8377; {Number(amount || 0).toFixed(2)}
        </span>
      </div>
    </>
  );
};

export default PurchaseSummary;
