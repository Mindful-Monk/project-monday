import { z } from 'zod';
import { isCreditAmount, MAX_CREDITS } from './credits';

export const creditAmountSchema = z.number().min(0).max(MAX_CREDITS)
    .refine(isCreditAmount, 'Use a credit amount with at most two decimal places.');
