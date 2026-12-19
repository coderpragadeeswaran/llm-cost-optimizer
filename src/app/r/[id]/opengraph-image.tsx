import { RECEIPT_ALT, RECEIPT_SIZE, receiptImage } from "@/lib/reports/receipt-image";

export const alt = RECEIPT_ALT;
export const size = RECEIPT_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return receiptImage(id);
}
