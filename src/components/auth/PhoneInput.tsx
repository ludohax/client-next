import { useState } from 'react';

const PhoneInput = ({
    value,
    onChange,
    className = "form-control phone-input",
    showIcon = true,
    placeholder = "",
    maxLength = 10,
}: { value: string; onChange: (value: string) => void; className?: string; showIcon?: boolean; placeholder?: string; maxLength?: number }) => {
    const [borderColor, setBorderColor] = useState('');


    const handleChange = (e:React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;

        if (Number.isNaN(Number(newValue))) return;

        if (newValue.length > 0 && ['1', '2', '3', '4', '5'].includes(newValue.charAt(0))) {
            setBorderColor('#FF0000');
        } else {
            setBorderColor('#B4B4B4');
        }

        onChange(newValue);
    };

    return (
        <div className="input-group pt-5">
            <span className="input-group-text text-dark" style={{ fontFamily: 'exo2', fontSize: '20px', fontWeight: 'bold', borderColor: borderColor }}>
                +91
                <span
                    style={{
                        height: "20px",
                        width: "3px",
                        backgroundColor: "#888",
                        margin: "0 10px",
                    }}
                />
            </span>
            <input
                type="tel"
                name="phone"
                id="phone"
                className={className}
                aria-describedby="phone"
                maxLength={maxLength}
                pattern={'/^[6-9]{1}[0-9]{9}$/'}
                value={value}
                placeholder={placeholder}
                onChange={handleChange}
                style={{ borderColor: borderColor }}
            />
        </div>
    );
};

export default PhoneInput;