import { formatDate } from "./format";
import type { PublicDonor } from "./types";
import { SITE_NAME } from "./site";

// builds the search results pdf in the browser, the libraries load only when someone clicks download
export async function downloadDonorsPdf(donors: PublicDonor[], filters: { bloodGroup: string; district: string; upazila: string }) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF();
  const date = new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

  doc.setFontSize(18);
  doc.text(`${SITE_NAME} - donor search results`, 14, 20);
  doc.setFontSize(10);
  doc.setTextColor(110);
  const where = [filters.upazila, filters.district].filter(Boolean).join(", ") || "Any location";
  doc.text(`Blood group: ${filters.bloodGroup || "Any"}   Location: ${where}`, 14, 28);
  doc.text(`${donors.length} donors found - ${date}`, 14, 34);

  autoTable(doc, {
    startY: 40,
    head: [["#", "Name", "Blood group", "Upazila", "District", "Available"]],
    body: donors.map((d, i) => [
      i + 1,
      d.name,
      d.bloodGroup,
      d.upazila,
      d.district,
      d.available === false ? "Not right now" : d.eligible === false ? `From ${formatDate(d.nextEligibleAt)}` : "Now",
    ]),
    headStyles: { fillColor: [185, 28, 28] },
    styles: { fontSize: 10 },
  });

  doc.save(`donors-${(filters.bloodGroup || "any").replace("+", "pos").replace("-", "neg")}.pdf`);
}
