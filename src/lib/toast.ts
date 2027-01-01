import hotToast from 'react-hot-toast';

type NotifyParams = {
  text: string;
  duration?: number;
};

export const toast = ({ text, duration = 5000 }: NotifyParams) => {
  hotToast(text, {
    duration,
    className: 'bg-(--color-surface-raised) shadow-(--shadow-lift)',
    style: {
      padding: '10px 20px',
      color: 'var(--color-content-secondary)',
      border: '1px solid var(--color-border)',
    },
  });
};
