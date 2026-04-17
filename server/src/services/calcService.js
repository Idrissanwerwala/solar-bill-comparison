export function calculateAll(unitsPerMonth, panelKW, priceInfo) {
  const { pricePerUnit, annualIncreaseRate, currency } = priceInfo;

  const monthlyBill = unitsPerMonth * pricePerUnit;
  const yearlyBill = monthlyBill * 12;

  let threeYearBill = 0;
  let currentPrice = pricePerUnit;

  for (let year = 1; year <= 3; year++) {
    const yearlyCost = unitsPerMonth * 12 * currentPrice;
    threeYearBill += yearlyCost;
    currentPrice = currentPrice * (1 + annualIncreaseRate);
  }

  const avgSunHoursPerDay = 4.5; 
  const daysPerMonth = 30;

  const monthlySolarUnits = panelKW * avgSunHoursPerDay * daysPerMonth;
  const coveragePercentage = Math.min(
    100,
    (monthlySolarUnits / unitsPerMonth) * 100
  );

  const gridUnitsAfterSolar = Math.max(unitsPerMonth - monthlySolarUnits, 0);
  const monthlyBillWithSolar = gridUnitsAfterSolar * pricePerUnit;
  const yearlyBillWithSolar = monthlyBillWithSolar * 12;

  let threeYearBillWithSolar = 0;
  currentPrice = pricePerUnit;

  for (let year = 1; year <= 3; year++) {
    const yearlyGridUnits = gridUnitsAfterSolar * 12;
    const yearlyCostWithSolar = yearlyGridUnits * currentPrice;
    threeYearBillWithSolar += yearlyCostWithSolar;
    currentPrice = currentPrice * (1 + annualIncreaseRate);
  }

  const monthlySavings = monthlyBill - monthlyBillWithSolar;
  const yearlySavings = yearlyBill - yearlyBillWithSolar;
  const threeYearSavings = threeYearBill - threeYearBillWithSolar;

  const costPerKW = 55000;
  const solarInstallationCost = panelKW * costPerKW;

  const paybackYears =
    yearlySavings > 0 ? solarInstallationCost / yearlySavings : null;

  const co2PerUnitKg = 0.82;
  const yearlyUnitsFromSolar = monthlySolarUnits * 12;
  const co2SavedPerYearKg = yearlyUnitsFromSolar * co2PerUnitKg;

  const projection = buildProjectionData(
    unitsPerMonth,
    gridUnitsAfterSolar,
    pricePerUnit,
    annualIncreaseRate
  );

  return {
    currency,
    basePricePerUnit: pricePerUnit,
    annualIncreaseRate,
    input: {
      unitsPerMonth,
      panelKW
    },
    gridOnly: {
      monthlyBill,
      yearlyBill,
      threeYearBill
    },
    solar: {
      monthlySolarUnits,
      coveragePercentage,
      gridUnitsAfterSolar,
      monthlyBillWithSolar,
      yearlyBillWithSolar,
      threeYearBillWithSolar,
      monthlySavings,
      yearlySavings,
      threeYearSavings,
      solarInstallationCost,
      paybackYears,
      co2SavedPerYearKg
    },
    projection
  };
}

function buildProjectionData(
  unitsPerMonth,
  gridUnitsAfterSolar,
  basePrice,
  annualIncreaseRate
) {
  const months = [];
  let currentPrice = basePrice;

  for (let m = 1; m <= 36; m++) {
    if (m > 1 && (m - 1) % 12 === 0) {
      currentPrice = currentPrice * (1 + annualIncreaseRate);
    }

    const gridOnlyCost = unitsPerMonth * currentPrice;
    const withSolarCost = gridUnitsAfterSolar * currentPrice;
    const savings = gridOnlyCost - withSolarCost;

    months.push({
      monthIndex: m,
      label: `M${m}`,
      gridOnlyCost,
      withSolarCost,
      savings
    });
  }

  return months;
}
