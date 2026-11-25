import { Offcanvas, Button, Stack, Spinner } from 'react-bootstrap';

function CryptoConfirmation({
  sCryptoTokenAmount,
  cryptoFeeDeducted,
  finalAmount,
}: {
  sCryptoTokenAmount: string;
  cryptoFeeDeducted: number;
  finalAmount: number | string;
}) {
  return (
    <>
      <div className="d-flex justify-content-between mb-2">
        <span style={{ fontFamily: 'exo2', fontWeight: '600' }}>
          USDT Amount
        </span>
        <span style={{ fontFamily: 'exo2' }}>${sCryptoTokenAmount}</span>
      </div>
      <div className="d-flex justify-content-between mb-2">
        <span
          style={{
            fontFamily: 'exo2',
            color: '#FF3030',
            fontWeight: '600',
          }}
        >
          Network Fee (If Applicable)
        </span>
        <span style={{ fontFamily: 'exo2', color: '#FF3030' }}>
          ${cryptoFeeDeducted}
        </span>
      </div>
      <hr
        className="my-2"
        style={{
          borderTop: '1px solid #000',
          margin: '10px 0',
          opacity: '0.5',
        }}
      />
      <div className="d-flex justify-content-between mb-2">
        <span style={{ fontFamily: 'exo2', fontWeight: '600' }}>
          Total Amount to Receive
        </span>
        <span style={{ fontFamily: 'exo2' }}>${finalAmount}</span>
      </div>
    </>
  );
}

const WithdrawalConfirmPopup = ({
  show,
  onClose,
  onConfirm,
  amount,
  paymentMethod,
  //tdsAmount = 0,
  cryptoTokenAmount,
  cryptoFeeDeducted,
  loading,
}: {
  show: boolean;
  onClose: () => void;
  onConfirm: () => void;
  amount: number;
  paymentMethod: string;
  cryptoTokenAmount: number;
  cryptoFeeDeducted: number;
  loading: boolean;
}) => {
  const handleConfirm = () => {
    onConfirm();
    // onClose();
  };

  const finalAmount = (cryptoTokenAmount - cryptoFeeDeducted).toFixed(4);
  const sCryptoTokenAmount = cryptoTokenAmount?.toFixed(4);
  const isCryptoPayment = paymentMethod === 'crypto';

  // Determine if TDS is applicable
  //const isTdsApplicable = tdsData.tdsDeducted > 0;

  return (
    <Offcanvas
      show={show}
      onHide={onClose}
      placement="bottom"
      style={{
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px',
        height: 'auto',
      }}
    >
      <Offcanvas.Header closeButton>
        <Offcanvas.Title
          className="text-center"
          style={{
            fontFamily: 'exo2',
            fontSize: '20px',
            fontWeight: '600',
          }}
        >
          Confirm Withdrawal
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body
        className="d-flex flex-column"
        style={{ paddingTop: '0' }}
      >
        <div
          className="text-start"
          style={{ fontFamily: 'exo2', fontSize: '14px', opacity: '0.5' }}
        >
          <p>
            You are about to withdraw funds from your wallet. Please review the
            details below:
          </p>
        </div>
        <div className="mb-3">
          <div className="d-flex justify-content-between mb-2">
            <span style={{ fontFamily: 'exo2', fontWeight: '600' }}>
              Withdrawal Amount
            </span>
            <span style={{ fontFamily: 'exo2' }}>₹{amount}</span>
          </div>
          <hr
            className="my-2"
            style={{
              borderTop: '1px solid #000',
              margin: '10px 0',
              opacity: '0.5',
            }}
          />
          {isCryptoPayment ? (
            <CryptoConfirmation
              sCryptoTokenAmount={sCryptoTokenAmount}
              finalAmount={finalAmount}
              cryptoFeeDeducted={cryptoFeeDeducted}
            />
          ) : (
            <>
              <div className="d-flex justify-content-between mb-2">
                <span style={{ fontFamily: 'exo2', fontWeight: '600' }}>
                  Total Amount to Receive
                </span>
                <span style={{ fontFamily: 'exo2' }}>₹{amount}</span>
              </div>
            </>
          )}
        </div>

        <div
          className="text-start text-muted mb-3"
          style={{
            fontFamily: 'exo2',
            fontSize: '12px',
            opacity: '0.5',
          }}
        >
          By clicking Confirm, you authorize the withdrawal of the above amount
          to your designated account. Please note that once processed, this
          transaction cannot be reversed.
        </div>

        <Stack gap={2} className="mt-auto">
          <Button
            onClick={handleConfirm}
            style={{
              backgroundColor: '#FFCA37',
              color: 'black',
              border: 'none',
              borderRadius: '10px',
              fontFamily: 'Poppins',
              fontWeight: '600',
            }}
            disabled={loading}
          >
            {/* {loading ? "Processing..." : "Confirm"} */}
            {loading ? (
              <Spinner
                animation="border"
                size="sm"
                role="status"
                variant="dark"
                style={{ width: '20px', height: '20px' }}
              >
                <span className="visually-hidden"></span>
              </Spinner>
            ) : (
              'Confirm'
            )}
          </Button>
        </Stack>
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default WithdrawalConfirmPopup;
