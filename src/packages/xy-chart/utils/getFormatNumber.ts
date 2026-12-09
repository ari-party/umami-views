export type NumberUnitType = 1 | 1000;

const getFormatNumber = (n: number, type: NumberUnitType = 1) => {
  if (type === 1) {
    return `${n}`;
  }

  return `${(n / 1000).toFixed(1)}k`;
};

export const getNumberFormatUnit = (
  n: number,
  ticks: number[] = []
): NumberUnitType => {
  if (n >= 300) {
    const labels = ticks.map((tick) => getFormatNumber(tick, 1000));
    if (new Set(labels).size === labels.length) {
      return 1000;
    }
  }

  return 1;
};

export default getFormatNumber;
