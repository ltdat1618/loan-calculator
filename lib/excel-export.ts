import ExcelJS from "exceljs";
import type { CalcResult, LoanInput } from "@/types";

const COLOR_HEADER = "FF70AD47";
const COLOR_RATE_BG = "FFFCE4D6";
const COLOR_LABEL_BG = "FFE2EFDA";
const COLOR_PHASE_DIVIDER = "FFFFE699";

// exceljs serializes Date objects to Excel using UTC. To preserve the local
// calendar date the user sees in the UI, shift the local midnight to UTC midnight.
function toExcelDate(d: Date): Date {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000);
}

export async function exportToExcel(
  input: LoanInput,
  result: CalcResult,
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Loan Calculator";
  wb.created = new Date();

  const ws = wb.addWorksheet("Lịch trả nợ", {
    views: [{ state: "frozen", ySplit: 13 }],
  });

  ws.columns = [
    { width: 12 }, // A: Số kỳ
    { width: 22 }, // B: Gốc chịu lãi
    { width: 11 }, // C: Lãi suất
    { width: 17 }, // D: Ngày trả nợ
    { width: 22 }, // E: Tiền lãi
    { width: 22 }, // F: Tiền gốc
    { width: 22 }, // G: Thanh toán
    { width: 22 }, // H: Dư nợ gốc
  ];

  // ===== Top info block =====
  const promoEnabled = input.promo.enabled && input.promo.months > 0;
  const principalDate = new Date(input.firstPaymentDate);
  principalDate.setDate(principalDate.getDate() - 6); // approx disbursement

  const infoRows: Array<[string, string | number | Date, string?]> = [
    ["Ngày gửi bảng tính:", toExcelDate(new Date()), "date"],
    ["Khoản tiền vay", input.principal, "vnd"],
    ["Ngày giải ngân", toExcelDate(principalDate), "date"],
    [
      promoEnabled
        ? `LS áp dụng ${input.promo.months} tháng đầu`
        : "Lãi suất áp dụng",
      promoEnabled ? input.promo.rate / 100 : input.floatingRate / 100,
      "pct",
    ],
    ["Thời hạn vay (tháng)", input.termMonths, "num"],
    ["Ngày trả nợ đầu tiên", toExcelDate(input.firstPaymentDate), "date"],
    ["Số tiền giải ngân", input.principal, "vnd"],
  ];

  infoRows.forEach((info, idx) => {
    const rowIdx = idx + 2;
    const labelCell = ws.getCell(`B${rowIdx}`);
    const valCell = ws.getCell(`C${rowIdx}`);
    labelCell.value = info[0];
    labelCell.font = { bold: true };
    labelCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: COLOR_LABEL_BG },
    };
    valCell.value = info[1];
    if (info[2] === "vnd") valCell.numFmt = "#,##0";
    else if (info[2] === "pct") valCell.numFmt = "0.00%";
    else if (info[2] === "date") valCell.numFmt = "dd/mm/yyyy";
  });

  // Big title
  ws.mergeCells("D2:G2");
  const titleCell = ws.getCell("D2");
  titleCell.value = "BẢNG TÍNH MINH HỌA\nLỊCH THANH TOÁN HÀNG THÁNG";
  titleCell.font = { bold: true, size: 14 };
  titleCell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
  ws.getRow(2).height = 36;

  // ===== Header row =====
  const HEADER_ROW = 13;
  const headers = [
    "Số kỳ trả nợ",
    "Gốc chịu lãi",
    "Lãi suất",
    "Ngày trả nợ hàng tháng",
    "Tiền lãi phải trả/tháng",
    "Tiền gốc phải trả/tháng",
    "Thanh toán hàng tháng",
    "Dư nợ gốc",
  ];
  headers.forEach((h, i) => {
    const cell = ws.getCell(HEADER_ROW, i + 1);
    cell.value = h;
    cell.font = { bold: true, color: { argb: "FF000000" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: COLOR_HEADER },
    };
    cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    cell.border = {
      top: { style: "thin" },
      bottom: { style: "thin" },
      left: { style: "thin" },
      right: { style: "thin" },
    };
  });
  ws.getRow(HEADER_ROW).height = 40;

  // ===== Data rows =====
  let prevPhase: string | null = null;
  result.rows.forEach((r, i) => {
    const rowIdx = HEADER_ROW + 1 + i;
    const cells = [
      r.period,
      r.openingBalance,
      r.rate / 100,
      toExcelDate(r.paymentDate),
      r.interest,
      r.principal,
      r.totalPayment,
      r.closingBalance,
    ];
    cells.forEach((v, ci) => {
      const cell = ws.getCell(rowIdx, ci + 1);
      cell.value = v;
      cell.border = {
        top: { style: "thin", color: { argb: "FFD9D9D9" } },
        bottom: { style: "thin", color: { argb: "FFD9D9D9" } },
        left: { style: "thin", color: { argb: "FFD9D9D9" } },
        right: { style: "thin", color: { argb: "FFD9D9D9" } },
      };
    });
    ws.getCell(rowIdx, 1).alignment = { horizontal: "center" };
    ws.getCell(rowIdx, 2).numFmt = "#,##0";
    ws.getCell(rowIdx, 3).numFmt = "0.00%";
    ws.getCell(rowIdx, 3).alignment = { horizontal: "center" };
    ws.getCell(rowIdx, 3).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: COLOR_RATE_BG },
    };
    ws.getCell(rowIdx, 4).numFmt = "dd/mm/yyyy";
    ws.getCell(rowIdx, 4).alignment = { horizontal: "center" };
    ws.getCell(rowIdx, 5).numFmt = "#,##0";
    ws.getCell(rowIdx, 6).numFmt = "#,##0";
    ws.getCell(rowIdx, 7).numFmt = "#,##0";
    ws.getCell(rowIdx, 7).font = { bold: true };
    ws.getCell(rowIdx, 8).numFmt = "#,##0";

    // Highlight phase transition
    if (prevPhase && prevPhase !== r.phase) {
      for (let c = 1; c <= 8; c++) {
        ws.getCell(rowIdx, c).border = {
          top: { style: "medium", color: { argb: "FFE69138" } },
          bottom: { style: "thin", color: { argb: "FFD9D9D9" } },
          left: { style: "thin", color: { argb: "FFD9D9D9" } },
          right: { style: "thin", color: { argb: "FFD9D9D9" } },
        };
      }
    }
    prevPhase = r.phase;
  });

  // ===== Totals row =====
  const totalsRow = HEADER_ROW + 1 + result.rows.length;
  ws.getCell(totalsRow, 1).value = "Total";
  ws.getCell(totalsRow, 1).font = { bold: true };
  ws.getCell(totalsRow, 5).value = result.summary.totalInterest;
  ws.getCell(totalsRow, 5).numFmt = "#,##0";
  ws.getCell(totalsRow, 5).font = { bold: true };
  ws.getCell(totalsRow, 6).value = result.summary.totalPrincipal;
  ws.getCell(totalsRow, 6).numFmt = "#,##0";
  ws.getCell(totalsRow, 6).font = { bold: true };
  ws.getCell(totalsRow, 7).value = result.summary.grandTotal;
  ws.getCell(totalsRow, 7).numFmt = "#,##0";
  ws.getCell(totalsRow, 7).font = { bold: true };
  for (let c = 1; c <= 8; c++) {
    ws.getCell(totalsRow, c).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: COLOR_PHASE_DIVIDER },
    };
  }

  // Footer note
  const noteRow = totalsRow + 2;
  ws.mergeCells(`B${noteRow}:H${noteRow}`);
  const noteCell = ws.getCell(`B${noteRow}`);
  noteCell.value =
    "***Bảng tính minh họa, chi tiết sẽ dựa tình hình thực tế, thời gian cụ thể sau khi khoản vay được giải ngân.";
  noteCell.font = { italic: true, color: { argb: "FF808080" } };

  // Generate and trigger download
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const principalShort = `${Math.round(input.principal / 1_000_000)}tr`;
  a.download = `Lich-tra-no-${principalShort}-${input.termMonths}m.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
