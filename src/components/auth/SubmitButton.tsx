import React from 'react';
import { Spinner } from 'react-bootstrap';

const SubmitButton = ({
    loading,
    disabled,
    onClick,
    text,
    loadingText,
    className = "btn text-uppercase",
    style = {
        marginTop: '10px',
        backgroundColor: '#FFCA37',
        height: '45px',
        fontFamily: 'Poppins',
        fontSize: '16px',
        borderRadius: '10px',
        color: 'black',
        border: 'none'
    }
}: { loading: boolean; disabled: boolean; onClick?: () => void; text: string; loadingText?: string; className?: string; style?: React.CSSProperties }) => {
    return (
        <button
            className={className}
            style={style}
            onClick={onClick}
            disabled={loading || disabled}
        >
            {!loading ? (
                <b>{text}</b>
            ) : (
                <Spinner animation="border" variant="light" />
            )}
        </button>
    );
};

export default SubmitButton;