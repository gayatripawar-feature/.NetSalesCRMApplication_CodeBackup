export const STATUS_FILTERS = [
  {
    key: "visit done",
    filterFn: (eng) =>
      eng.status?.toLowerCase() === "visit done" ||
      eng.status?.toLowerCase() === "visited",
  },
  {
    key: "follow up",
    filterFn: (eng) => eng.status?.toLowerCase() === "follow up",
  },
];

export const StatusWithCount = ({ status, engagements = [], normalizeStatus }) => {
  if (!status) return "-";
  const normalizedStatus = normalizeStatus(status).toLowerCase();
  const matchedFilter = STATUS_FILTERS.find(filter => filter.key === normalizedStatus);
  const count = matchedFilter ? engagements.filter(matchedFilter.filterFn).length : 0;
  if (count > 0) {
    return (
      <div className="d-flex align-items-center gap-2">
        <span>{normalizeStatus(status)}</span>
        <div className="statusCount">{count}</div>
      </div>
    );
  }

  return normalizeStatus(status);
};
