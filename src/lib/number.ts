const formatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 20,
});

export const formatNumber = (number: number): string =>
  formatter.format(Math.abs(number));
