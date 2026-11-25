import { Link } from '@/lib/navigation';

const LegalTerms = () => {
  return (
    <div className="legal-terms-container">
      {/* <div className="dice-wrapper">
            </div> */}
      <p className="legal-terms-text">
        By continuing, I hereby confirm that I am 18 years of age or above and I
        am not playing from Assam, Telangana, Nagaland, Andhra Pradesh, Sikkim
        and outside India and I agree to the{' '}
        <Link to={'/terms'}>Terms and Conditions</Link> and{' '}
        <Link to={'/terms'}>Privacy Policy</Link>.
      </p>
    </div>
  );
};

export default LegalTerms;
