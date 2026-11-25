import Lottie from 'lottie-react';
import bonusAnimation from '../assets/bonus_gif.json';

const BonusCard = ({ text }: { text: string }) => {
  return (
    <div
      className="shadow d-flex align-items-center justify-content-start"
      style={{
        background:
          'linear-gradient(90deg, #FFBB00 0%, #FFE8A8 50%, #FFFBF1 100%)',
        borderRadius: '10px',
      }}
    >
      <Lottie
        animationData={bonusAnimation}
        style={{ width: '56px', height: '56px' }}
      />
      <span
        style={{
          fontSize: '16px',
          fontWeight: '700',
          fontFamily: 'exo2',
          color: '#000000',
          marginLeft: '5px',
        }}
      >
        {text}
      </span>
    </div>
  );
};

export default BonusCard;
