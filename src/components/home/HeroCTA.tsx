import { ArrowRightIcon } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/common/Button';

export function HeroCTA() {
  return (
    <Button as={Link} href="/about">
      More about me <ArrowRightIcon aria-hidden />
    </Button>
  );
}
