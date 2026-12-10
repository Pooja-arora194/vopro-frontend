import React, { useMemo } from 'react';

const COUNTRY_CODES = [
  { iso: 'GB', code: '+44' },
  { iso: 'IN', code: '+91' },
  { iso: 'US', code: '+1' },
  { iso: 'AU', code: '+61' },
  { iso: 'AE', code: '+971' },
  { iso: 'SG', code: '+65' },
  { iso: 'DE', code: '+49' },
  { iso: 'FR', code: '+33' },
  { iso: 'IE', code: '+353' },
  { iso: 'NL', code: '+31' },
  { iso: 'ES', code: '+34' },
  { iso: 'IT', code: '+39' },
  { iso: 'CH', code: '+41' },
  { iso: 'NZ', code: '+64' },
  { iso: 'ZA', code: '+27' },
  { iso: 'JP', code: '+81' },
  { iso: 'SA', code: '+966' },
];

const SORTED_CODES_BY_LEN = [...new Set(COUNTRY_CODES.map((c) => c.code))].sort((a, b) => b.length - a.length);

const splitPhoneValue = (val, defaultCode = '+44') => {
  const str = String(val || '').trim();
  if (!str) return { code: defaultCode, number: '' };
  if (str.startsWith('+')) {
    const matched = SORTED_CODES_BY_LEN.find((c) => str === c || str.startsWith(`${c} `) || str.startsWith(c));
    if (matched) {
      return {
        code: matched,
        number: str.slice(matched.length).trim(),
      };
    }
  }
  return { code: defaultCode, number: str };
};

const PhoneInputWithCode = ({ value, onChange, placeholder = 'Phone number', defaultCode = '+44' }) => {
  const { code, number } = useMemo(() => splitPhoneValue(value, defaultCode), [value, defaultCode]);

  const handleCodeChange = (newCode) => {
    onChange(number ? `${newCode} ${number}` : '');
  };

  const handleNumberChange = (newNum) => {
    const trimmed = newNum.replace(/^\s+/, '');
    onChange(trimmed ? `${code} ${trimmed}` : '');
  };

  return (
    <div className="cust-phone-group">
      <select
        className="form-select cust-phone-code-select"
        value={code}
        onChange={(e) => handleCodeChange(e.target.value)}
        aria-label="Country dial code"
      >
        {COUNTRY_CODES.map((item) => (
          <option key={`${item.iso}-${item.code}`} value={item.code}>
            {item.iso} ({item.code})
          </option>
        ))}
      </select>
      <input
        type="text"
        className="form-input cust-phone-num-input"
        placeholder={placeholder}
        value={number}
        onChange={(e) => handleNumberChange(e.target.value)}
      />
    </div>
  );
};

export default PhoneInputWithCode;
