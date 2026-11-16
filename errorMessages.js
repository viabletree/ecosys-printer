/**
 * Map LibreOffice / printer failures to short messages for the FE error modal.
 */

export function formatLibreOfficeError(err) {
  const msg = String(err?.message || err || "");
  const code = err?.code;

  if (
    code === "ENOENT" ||
    /not installed|ENOENT|cannot find|is not recognized/i.test(msg)
  ) {
    return "LibreOffice is not installed.";
  }

  if (/EACCES|permission denied/i.test(msg)) {
    return "LibreOffice permission denied.";
  }

  if (
    /exited with code|conversion failed|failed to convert|no PDF was created/i.test(
      msg,
    )
  ) {
    return "LibreOffice conversion failed.";
  }

  if (/^LibreOffice error\.?$/i.test(msg)) {
    return "LibreOffice error.";
  }

  if (/libreoffice|soffice/i.test(msg)) {
    return "LibreOffice error.";
  }

  return msg || "LibreOffice error.";
}

export function formatPrinterError(err, printerName = "") {
  const msg = String(err?.message || err || "");
  const name = printerName ? `"${printerName}"` : "selected printer";

  if (/ECONNREFUSED|ENOTFOUND|ETIMEDOUT|network|connect/i.test(msg)) {
    return "Printer service is not working.";
  }

  if (/not found|offline|unknown printer|cannot find|no printer/i.test(msg)) {
    return `Printer ${name} not found.`;
  }

  if (/access denied|permission|spooler/i.test(msg)) {
    return `Cannot print to ${name}.`;
  }

  if (/libreoffice|soffice|ENOENT|convert/i.test(msg)) {
    return formatLibreOfficeError(err);
  }

  return msg || `Print failed for ${name}.`;
}

export function toApiErrorPayload(err, printerName = "") {
  const raw = String(err?.message || err || "");
  const message =
    /libre|soffice|convert|pdf/i.test(raw)
      ? formatLibreOfficeError(err)
      : formatPrinterError(err, printerName);

  return {
    message,
    error: message,
    data: [{ key: "print", message }],
  };
}
