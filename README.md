# Công cụ tính lãi vay đa giai đoạn

Web tool tính khoản vay với hỗ trợ **nhiều giai đoạn lãi suất** (giai đoạn ưu đãi cố định + thả nổi sau ưu đãi) — khắc phục hạn chế của các công cụ chỉ cho nhập 1 mức lãi suất phẳng.

## Tính năng

- 2 phương pháp tính: Gốc + lãi đều hàng tháng (annuity) hoặc gốc cố định lãi giảm dần
- Toggle bật/tắt giai đoạn ưu đãi (lãi suất + số kỳ áp dụng)
- Summary tách rõ tổng lãi giai đoạn ưu đãi vs thả nổi
- 3 biểu đồ: dư nợ theo kỳ, gốc/lãi mỗi kỳ, tỷ lệ gốc/lãi tổng
- Bảng amortization chi tiết với highlight dòng chuyển giai đoạn
- Export Excel format khớp template ngân hàng (header xanh, cột lãi suất nền cam, bold cột thanh toán)

## Tech stack

- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- recharts (charts), exceljs (Excel export), date-fns (date math)

## Chạy local

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

## Build production

```bash
npm run build
npm start
```
