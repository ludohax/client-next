import { useEffect } from 'react';
import { Spinner } from 'react-bootstrap';
import HeaderSection from './HeaderSection';
import { API_URL, getHeader } from '../utils';
import { useParams, useNavigate } from '@/lib/navigation';
import { toast } from 'react-toastify';

const JusPayStatus = () => {
  const params = useParams();
  const orderId = params['orderId'];
  const navigate = useNavigate();

  useEffect(() => {
    const checkPaymentStatus = async () => {
      try {
        const response = await fetch(
          `${API_URL}/user/pg-order/juspay/${orderId}`,
          {
            method: 'GET',
            mode: 'cors',
            headers: getHeader(),
          },
        );
        const result = await response.json();

        if (result.success) {
          switch (result.data.status.toLowerCase()) {
            case 'success':
              toast.success('Payment successful!', { autoClose: 5000 });
              navigate('/history?category=wallet');
              break;
            case 'failed':
              toast.error('Payment Failed. Please try again after sometime.', {
                autoClose: 5000,
              });
              navigate('/buy');
              break;
            case 'pending':
              toast.info(
                'Payment Pending. Please check status after sometime.',
                { autoClose: 5000 },
              );
              navigate('/buy');
              break;
            default:
              toast.error('Something went wrong. Please try again.', {
                autoClose: 5000,
              });
          }
        } else {
          toast.error('Payment verification failed. Please try again.', {
            autoClose: 5000,
          });
        }
      } catch (error) {
        toast.error('Connection error. Please try again.', { autoClose: 5000 });
        console.error('Error checking payment status:', error);
      }
    };
    checkPaymentStatus();
  }, [orderId]);

  return (
    <div>
      <div className="loading-overlay">
        <div className="loading-content">
          <Spinner
            animation="border"
            role="status"
            style={{ fontFamily: 'Poppins', marginRight: '10px' }}
          ></Spinner>
          <p style={{ fontFamily: 'exo2', margin: '10px 0px 0px 0px' }}>
            Processing payment...
          </p>
        </div>
      </div>

      <HeaderSection
        showBackButton={true}
        title="Complete Purchase"
        backUrl="/buy"
        amount={false}
        showPlayIcon={false}
        showSupportIcon={false}
      />
    </div>
  );
};

export default JusPayStatus;
