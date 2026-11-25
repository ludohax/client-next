const coin_icon = '/media/icons/coin.png';

export default function BonusAlert() {
  return (
    <div
      className="d-flex align-items-center justify-content-between"
      style={{
        fontSize: '1rem',
        textAlign: 'center',
      }}
    >
      <span style={{ width: '100%', fontFamily: 'exo2', fontSize: '20px' }}>
        <img
          src={coin_icon}
          alt="coin"
          className="mx-1"
          style={{ width: '32px', height: '32px' }}
        />
        Sign up and Get ₹20
      </span>
    </div>
  );
}
