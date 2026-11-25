import type { ChangeEvent } from 'react';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  numInputs?: number;
  isInputNum?: boolean;
  shouldAutoFocus?: boolean;
  hasErrored?: boolean;
  isDisabled?: boolean;
}
export default function OtpInput({
  value,
  onChange,
  numInputs = 6,
  isInputNum = true,
  shouldAutoFocus = false,
  hasErrored = false,
  isDisabled = false,
}: OtpInputProps) {
  function change(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.value;
    onChange((isInputNum ? next.replace(/\D/g, '') : next).slice(0, numInputs));
  }
  return (
    <input
      className="otp-input form-control"
      type="tel"
      inputMode="numeric"
      autoComplete="one-time-code"
      aria-label="One-time password"
      aria-invalid={hasErrored}
      maxLength={numInputs}
      placeholder={numInputs + '-Digit OTP'}
      autoFocus={shouldAutoFocus}
      disabled={isDisabled}
      value={value}
      onChange={change}
    />
  );
}
