import { DISK_AREA } from '../constants/times';
import { formatEquation, formatNumber } from './formatting';

const HEADER_STYLE = {
  font: { bold: true, color: { rgb: 'FFFFFF' } },
  fill: { fgColor: { rgb: '047857' } },
  alignment: { horizontal: 'center', vertical: 'center' },
};

const TITLE_STYLE = {
  font: { bold: true, sz: 14, color: { rgb: '064E3B' } },
};

const LABEL_STYLE = {
  font: { bold: true },
  alignment: { horizontal: 'left', vertical: 'center' },
};

function applyHeader(XLSX, sheet, row, cols) {
  for (let c = 0; c < cols; c += 1) {
    const cell = sheet[XLSX.utils.encode_cell({ r: row, c })];
    if (cell) cell.s = HEADER_STYLE;
  }
}

export async function exportExcel({
  experiment,
  soilTexture,
  aParam,
  rows,
  regression,
  k,
  unit,
  dateGenerated,
  sorptivity,
}) {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();

  const volUnit = unit;
  const c1 = regression ? regression.a : null;
  const kDisplay =
    k != null && c1 != null && aParam != null && aParam !== 0
      ? `K = C1 / A = ${formatNumber(c1, 6)} / ${formatNumber(aParam, 4)} = ${formatNumber(k, 6)} cm/s`
      : k != null
        ? `K = C1 / A = ${formatNumber(k, 6)} cm/s`
        : 'N/A';

  const reportRows = [
    ['KunsatCalculator - Mini Disk Infiltrometer (2 cm Suction)'],
    ['Infiltration & Hydraulic Conductivity Report'],
    [],
    ['Experiment Name', experiment.name || 'N/A'],
    ['Location', experiment.location || 'N/A'],
    ['Soil Type', experiment.soilType || 'N/A'],
    ['Researcher', experiment.researcher || 'N/A'],
    ['Experiment Date', experiment.date || 'N/A'],
    ['Soil Texture (Van Genuchten)', soilTexture || 'Custom / Manual'],
    ['Van Genuchten A Parameter', aParam ?? 'N/A'],
    ['Disk Area (cm2)', DISK_AREA],
    [],
    ['Polynomial Equation', regression ? formatEquation(regression) : 'N/A'],
    ['R2', regression ? formatNumber(regression.r2, 4) : 'N/A'],
    ['Hydraulic Conductivity', kDisplay],
    ...(sorptivity && sorptivity.sw != null
      ? [['Sorptivity Sw (cm/s^0.5)', formatNumber(sorptivity.sw, 6)]]
      : []),
  ];

  const report = XLSX.utils.aoa_to_sheet(reportRows);
  report['!cols'] = [{ wch: 34 }, { wch: 60 }];
  const titleCell = report['A1'];
  if (titleCell) titleCell.s = TITLE_STYLE;
  for (let r = 2; r < reportRows.length; r += 1) {
    const cell = report[XLSX.utils.encode_cell({ r, c: 0 })];
    if (cell && reportRows[r][0] && reportRows[r][1] !== undefined) cell.s = LABEL_STYLE;
  }
  report['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }];
  XLSX.utils.book_append_sheet(wb, report, 'Report');

  const data = [
    ['Time (s)', 'sqrt(Time)', `Volume Remaining (${volUnit})`, `Infiltration (${volUnit})`, `Cumulative Infiltration (${volUnit})`, 'Cumulative Infiltration (cm)'],
    ...rows.map((r) => [
      r.time,
      r.sqrtTime,
      r.volume ?? '',
      r.infiltration ?? '',
      r.cumulative ?? '',
      r.cumulativeCm ?? '',
    ]),
  ];
  const sheet = XLSX.utils.aoa_to_sheet(data);
  applyHeader(XLSX, sheet, 0, 6);
  sheet['!cols'] = [
    { wch: 10, alignment: { horizontal: 'center' } },
    { wch: 12, alignment: { horizontal: 'center' } },
    { wch: 22, alignment: { horizontal: 'center' } },
    { wch: 20, alignment: { horizontal: 'center' } },
    { wch: 26, alignment: { horizontal: 'center' } },
    { wch: 24, alignment: { horizontal: 'center' } },
  ];
  XLSX.utils.book_append_sheet(wb, sheet, 'Data');

  const safeName = (experiment.name || 'experiment')
    .replace(/[\\/:*?"<>|]/g, '_')
    .trim()
    .slice(0, 40);
  XLSX.writeFile(wb, `KunsatCalculator_${safeName || 'report'}.xlsx`);
}
