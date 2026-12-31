export const settings = [
  {
    label: 'Text size',
    key: 'size',
    options: [
      '14px',
      '15px',
      '16px',
      '17px',
      '18px',
      '19px',
      '20px',
      '21px',
      '22px',
    ],
    initial: 2,
  },
  {
    label: 'Line spacing',
    key: 'spacing',
    options: ['1.5', '1.625', '1.75', '1.875', '2'],
    initial: 2,
  },
] as const;
