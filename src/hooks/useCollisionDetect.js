import { useMemo } from 'react';
import { detectCollisions } from '../utils/collisionEngine';

export function useCollisionDetect(deadlines) {
  const alerts = useMemo(() => detectCollisions(deadlines, 7), [deadlines]);
  return alerts;
}
