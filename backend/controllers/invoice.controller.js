const PDFDocument = require("pdfkit");
const db = require("../models");

function fmtDate(d) {
  if (!d) return "—";
  return String(d).slice(0, 10);
}

function prettyText(value) {
  const s = String(value || "").trim();
  if (!s) return "—";
  const normalized = s.replace(/_/g, " ").toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function prettyDriverOption(value) {
  const v = String(value || "")
    .trim()
    .toLowerCase();
  if (!v) return "Without Driver";
  if (v === "with_driver") return "With Driver";
  if (v === "without_driver") return "Without Driver";
  if (v === "self_drive") return "Self Drive";
  return prettyText(v);
}

exports.downloadBookingInvoicePdf = async (req, res, next) => {
  try {
    // customer only (you can later allow owner too if you want)
    if (req.role !== "customer") {
      return res
        .status(403)
        .json({ message: "Only customers can download invoice" });
    }

    const bookingId = req.params.id;

    const booking = await db.Booking.findOne({
      where: { id: bookingId, userId: req.userId }, // only own booking
      include: [
        { model: db.Vehicle, as: "vehicle" },
        { model: db.User, as: "customer" },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Only allow invoice when paid (your UI already does this)
    if (String(booking.paymentStatus || "").toLowerCase() !== "paid") {
      return res
        .status(400)
        .json({ message: "Invoice available only after payment is completed" });
    }

    const v = booking.vehicle;
    const c = booking.customer;

    // Important headers for download
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="invoice-booking-${booking.id}.pdf"`,
    );

    const doc = new PDFDocument({ margin: 50, size: "A4" });
    doc.pipe(res);

    // PDF CONTENT
    // Header
    doc.fontSize(20).text("INVOICE", { align: "right" });
    doc.moveDown(0.5);
    doc
      .fontSize(10)
      .fillColor("#555")
      .text(`Invoice Date: ${fmtDate(new Date())}`, { align: "right" });
    doc.text(`Invoice No: INV-${booking.id}`, { align: "right" });

    doc.moveDown(1);
    doc.fillColor("#000");

    // Company / App name
    doc.fontSize(14).text("WheellDeal", { align: "left" });
    doc.fontSize(10).fillColor("#555").text("Kathmandu, Nepal");
    doc.fillColor("#000");

    doc.moveDown(1);

    // Customer section
    doc.fontSize(12).text("Billed To", { underline: true });
    doc.moveDown(0.3);
    doc
      .fontSize(10)
      .text(
        `${(c?.firstName || "") + " " + (c?.lastName || "")}`.trim() ||
          "Customer",
      );
    if (c?.email) doc.text(c.email);
    if (c?.phone) doc.text(c.phone);

    doc.moveDown(1);

    // Booking section
    doc.fontSize(12).text("Booking Details", { underline: true });
    doc.moveDown(0.3);
    doc.fontSize(10).text(`Booking ID: #${booking.id}`);
    doc.text(`Status: ${prettyText(booking.status)}`);
    doc.text(
      `Rental Period: ${fmtDate(booking.startDate)} → ${fmtDate(booking.endDate)}`,
    );
    doc.text(`Driver Option: ${prettyDriverOption(booking.driverOption)}`);
    doc.text(`Payment Method: ${prettyText(booking.paymentMethod)}`);
    doc.text(`Payment Status: ${prettyText(booking.paymentStatus)}`);
    if (booking.paymentRef)
      doc.text(`Payment Ref (pidx): ${booking.paymentRef}`);

    doc.moveDown(1);

    // Vehicle section
    doc.fontSize(12).text("Vehicle Details", { underline: true });
    doc.moveDown(0.3);
    doc
      .fontSize(10)
      .text(
        `Vehicle: ${v?.title || `${v?.brand || ""} ${v?.model || ""}`.trim()}`,
      );
    if (v?.year) doc.text(`Year: ${v.year}`);
    if (v?.vehicleType)
      doc.text(`Type: ${String(v.vehicleType).toUpperCase()}`);
    if (v?.city) doc.text(`City: ${v.city}`);
    if (v?.pickupAddress) doc.text(`Pickup Address: ${v.pickupAddress}`);

    doc.moveDown(1);

    // Amounts
    doc.fontSize(12).text("Amount Summary", { underline: true });
    doc.moveDown(0.5);

    const money = (n) => `NPR ${Number(n || 0).toLocaleString()}`;

    doc.fontSize(10).text(`Subtotal: ${money(booking.subtotal)}`);
    doc.text(`Driver Fee: ${money(booking.driverFeeTotal)}`);
    doc.moveDown(0.2);
    doc
      .fontSize(11)
      .text(`Grand Total: ${money(booking.grandTotal)}`, { underline: true });

    doc.moveDown(1.5);

    // Footer note
    doc
      .fontSize(9)
      .fillColor("#777")
      .text("Thank you for your booking!", { align: "center" })
      .moveDown(0.3)
      .text(
        "This invoice is system generated and does not require a signature.",
        { align: "center" },
      );

    doc.end();
  } catch (err) {
    next(err);
  }
};
