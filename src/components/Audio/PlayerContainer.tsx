import { Card } from '@/components/common/Card';

interface Props {
  children?: React.ReactNode;
}

export const PlayerContainer = ({ children }: Props) => {
  return <Card padding="md">{children}</Card>;
};
