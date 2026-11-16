/**
 * Map LibreOffice / printer failures to messages users can act on
 * (shown in FE error modal / notification).
 */

export function formatLibreOfficeError(err) {
  const msg = String(err?.message || err || "");
  const code = err?.code;

  if (
    code === "ENOENT" ||
    /ENOENT|not found|cannot find|is not recognized/i.test(msg)
  ) {
    return "LibreOffice is not installed or not found. Please install or reinstall LibreOffice, then try again.";
  }

  if (/EACCES|permission denied/i.test(msg)) {
    return "LibreOffice could not be started (permission denied). Please check the LibreOffice installation.";
  }

  if (/exited with code|conversion failed|failed to convert/i.test(msg)) {
    return "LibreOffice failed to convert the document to PDF. Please check LibreOffice is working (reinstall if needed) and try again.";
  }

  if (/libreoffice|soffice/i.test(msg)) {
    return "Document PDF conversion failed. LibreOffice may not be working correctly. Please reinstall LibreOffice or contact support.";
  }

  return msg || "Document PDF conversion failed.";
}

export function formatPrinterError(err, printerName = "") {
  const msg = String(err?.message || err || "");
  const name = printerName ? `"${printerName}"` : "selected printer";

  if (/ECONNREFUSED|ENOTFOUND|ETIMEDOUT|network|connect/i.test(msg)) {
    return "Unable to reach the print server. Please check that the print server is running.";
  }

  if (/not found|offline|unknown printer|cannot find|no printer/i.test(msg)) {
    return `Printer ${name} is offline or not found. Please check the printer connection and try again.`;
  }

  if (/access denied|permission|spooler/i.test(msg)) {
    return `Cannot print to ${name}. Please check printer permissions and that the Windows print spooler is running.`;
  }

  if (/libreoffice|soffice|ENOENT|convert/i.test(msg)) {
    return formatLibreOfficeError(err);
  }

  return msg || `Print failed for ${name}. Please check the printer and try again.`;
}

export function toApiErrorPayload(err, printerName = "") {
  const message =
    /libre|soffice|convert|pdf/i.test(String(err?.message || ""))
      ? formatLibreOfficeError(err)
      : formatPrinterError(err, printerName);

  return {
    message,
    error: message,
    data: [{ key: "print", message }],
  };
}
