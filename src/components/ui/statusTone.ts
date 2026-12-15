import type { ApplicationStatus } from '../../domain/application';

export type StatusTone =
  'pending' | 'applied' | 'written' | 'interview' | 'offer' | 'rejected' | 'withdrawn';

export const STATUS_TONE: Record<ApplicationStatus, StatusTone> = {
  待投递: 'pending',
  已投递: 'applied',
  笔试: 'written',
  面试: 'interview',
  Offer: 'offer',
  已拒绝: 'rejected',
  已撤回: 'withdrawn',
};
