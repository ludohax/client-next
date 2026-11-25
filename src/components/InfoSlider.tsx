import type { Slide } from '@/lib/models';
import React from 'react';
import { Carousel } from 'react-bootstrap';

import { useNavigate } from '@/lib/navigation';

const InfoSlider = ({ slides }: { slides: Slide[] }) => {
  const navigate = useNavigate();

  const handleSlideClick = (slide: Slide) => {
    if (slide.path) {
      navigate(slide.path);
    }
  };

  return (
    <div className="info-slider-container">
      <Carousel interval={4000} indicators={false}>
        {slides.map((slide, index: React.Key | null | undefined) => (
          <Carousel.Item key={index}>
            <div
              className="info-card"
              style={{ background: slide.bgGradient }}
              onClick={() => handleSlideClick(slide)}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <img
                  src={slide.icon}
                  alt={slide.title}
                  className="info-icon"
                  style={{ marginRight: '15px', width: '50px', height: '50px' }}
                />
                <div style={{ width: '70% ' }}>
                  <h3 className="info-title">{slide.title}</h3>
                  <p className="info-description">{slide.description}</p>
                </div>
              </div>

              {slide.buttonText && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  {slide.buttonDesc && (
                    <p
                      className="info-description"
                      style={{
                        textAlign: 'center',
                        fontSize: '0.8rem',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {slide.buttonDesc}
                    </p>
                  )}
                  <button
                    className="info-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSlideClick(slide);
                    }}
                  >
                    {slide.buttonText}
                  </button>
                </div>
              )}

              {slide.overlayIcon && (
                <img
                  src={slide.overlayIcon}
                  alt="Overlay"
                  className="overlay-icon"
                />
              )}
            </div>
          </Carousel.Item>
        ))}
      </Carousel>
    </div>
  );
};

export default InfoSlider;
