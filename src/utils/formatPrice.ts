/**
 * @worklet
 */
export const formatPrice = ({
  value: _value,
  defaultPrice: _defaultPrice = '',
  precision,
}: {
  value: string;
  defaultPrice?: string | number;
  precision?: number;
}) => {
  'worklet';

  let defaultPrice = _defaultPrice;
  if (typeof defaultPrice === 'number') {
    defaultPrice = defaultPrice.toString();
  }

  const value = (_value || (defaultPrice?.replace?.(/,/g, '') ?? '')).trim();
  if (!value) {
    return `0.00`;
  }

  const signlessValue = value.replace(/^[+-]/, '').toLowerCase();
  const [coefficient = '', exponentText] = signlessValue.split('e');
  let decimalValue = signlessValue;

  if (exponentText !== undefined) {
    const exponent = Number(exponentText);
    const [integerPart = '', fractionPart = ''] = coefficient.split('.');
    const digits = `${integerPart}${fractionPart}`;
    const decimalIndex = integerPart.length + exponent;

    if (decimalIndex <= 0) {
      decimalValue = `0.${'0'.repeat(-decimalIndex)}${digits}`;
    } else if (decimalIndex >= digits.length) {
      decimalValue = `${digits}${'0'.repeat(decimalIndex - digits.length)}`;
    } else {
      decimalValue = `${digits.slice(0, decimalIndex)}.${digits.slice(decimalIndex)}`;
    }
  }

  const decimals =
    precision ??
    (Math.abs(Number(value)) < 1
      ? Math.min(
          8,
          decimalValue.slice(decimalValue.indexOf('.') + 1).search(/[^0]/g) + 3
        )
      : 2);

  let res = `${Number(value).toFixed(decimals)}`;
  const vals = res.split('.');
  if (vals.length > 0 && vals[0]) {
    res = vals[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (vals.length === 2 && vals[1]) {
      return res + '.' + vals[1];
    }
  }
  return res;
};
