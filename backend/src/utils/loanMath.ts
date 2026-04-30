export function calculateSimpleInterest(principal: number, annualRatePercent: number, tenureDays: number): number {
  return (principal * annualRatePercent * tenureDays) / (365 * 100);
}

export function calculateTotalRepayment(principal: number, annualRatePercent: number, tenureDays: number): number {
  return principal + calculateSimpleInterest(principal, annualRatePercent, tenureDays);
}
