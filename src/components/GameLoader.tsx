const animationLoader = '/media/lp_loading_animation.gif';

export default function GameLoader() {
  return (
    <div className="snl-loader-sec" id="snl-loader-sec">
      <img src={animationLoader} alt="Logo" />
    </div>
  );
}
