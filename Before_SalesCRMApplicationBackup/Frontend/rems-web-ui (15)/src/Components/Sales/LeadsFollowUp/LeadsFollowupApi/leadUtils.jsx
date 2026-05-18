// Shared helpers for lead filtering and formatting
export const normalize = (val) => val?.toString().toLowerCase().replace(/[_\s-]/g, "") || "";

export const stringEqual = (a, b) => String(a || "").trim() === String(b || "").trim();

export const getEngagements = (lead) => lead?.leadEngagements || lead?.leadEnagagements || [];

export const isAssignedToUser = (lead, userId) => {
  const engagements = getEngagements(lead);
  return (
    engagements.some((e) => stringEqual(e.assignedTo, userId)) ||
    stringEqual(lead?.assignedTo, userId) ||
    stringEqual(lead?.lastUpdatedBy, userId) ||
    stringEqual(lead?.createdBy, userId)
  );
};

export const hasExcludedStatus = (engagements, excludedStatuses) =>
  engagements.some(
    (e) => excludedStatuses.includes(normalize(e.status)) || excludedStatuses.includes(normalize(e.type))
  );

export const formatDate = (dateStr) => {
  if (!dateStr || dateStr === "0001-01-01T00:00:00") return "";
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" });
};

export const sanitize = (val) => {
  if (!val) return "";
  const trimmed = val.toString().trim();
  if (trimmed === "" || trimmed === "-" || trimmed === "---") return "";
  return trimmed;
};



export const buildHistory = (engagements, key) =>
  engagements
    ?.filter(e => e[key])
    .map(e => `${formatDate(e.assignedDate || e.lastUpdatedDate)} - ${e[key]}`)
    .join("<br/>") || "-";



    