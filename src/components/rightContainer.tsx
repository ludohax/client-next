import { lpLogo } from '../assets';

const RightContainer = () => {
  return (
    <>
      <div
        className="right-container-divider"
        style={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 480,
          backgroundColor: '#e0e0e0',
          width: 10,
          zIndex: 5,
        }}
      />
      <div
        className="rightContainer"
        style={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 490,
          zIndex: 5,
        }}
      >
        <div className="rcBanner flex-center">
          <picture className="rcBanner-img-container">
            <img src={lpLogo} alt="" />
          </picture>
          <div className="rcBanner-text">
            Play Ludo &{' '}
            <span className="rcBanner-text-bold">Win Real Cash!</span>
          </div>
          <div className="rcBanner-footer">
            For best experience, open&nbsp;
            <a href="/">LudoRoom.com</a>
            &nbsp;on&nbsp;
            {/* <img src={globalChrome} alt="" /> */}
            &nbsp;chrome mobile
            <p>
              Play Ludo Online for Free on <a href="https://funox.com">Funox</a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default RightContainer;
