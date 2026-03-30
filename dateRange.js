// dateRange.js
// Handles the valid APOD date range: June 16, 1995 to today.

const APOD_START_DATE = "1995-06-16";

function getTodayString() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function isValidDateRange(startDate, endDate) {
  const today = getTodayString();
  if (startDate < APOD_START_DATE) return false;
  if (endDate > today) return false;
  if (startDate > endDate) return false;
  return true;
}

function getDateRangeError(startDate, endDate) {
  const today = getTodayString();
  if (!startDate || !endDate) return "Please select both a start and end date.";
  if (startDate < APOD_START_DATE)
    return `Start date cannot be before ${APOD_START_DATE} (the first APOD date).`;
  if (endDate > today) return "End date cannot be in the future.";
  if (startDate > endDate) return "Start date must be before or equal to the end date.";
  return null;
}
