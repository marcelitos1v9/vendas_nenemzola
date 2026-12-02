/**
 * Regra de preço sugerido, a mesma da planilha de precificação:
 * custo total = custo com frete + reserva de perdas + embalagem por produto,
 * preço = custo total × multiplicador, arredondado para cima terminando em ,90.
 */
export const PRICING = {
  multiplier: 2.2,
  lossRate: 0.03, // perdas, brindes e amostras
  packagingPerItemCents: 140, // R$ 2,80 de embalagem por pedido ÷ 2 itens em média
};

export function totalCostCents(landedCents: number) {
  return Math.round(landedCents * (1 + PRICING.lossRate) + PRICING.packagingPerItemCents);
}

export function suggestedPriceCents(landedCents: number) {
  const reais = (totalCostCents(landedCents) * PRICING.multiplier) / 100;
  return Math.round((Math.ceil(reais + 0.1) - 0.1) * 100);
}
