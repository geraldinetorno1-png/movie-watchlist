export default function SummaryBar({ counts }) {
  return (
    <div className="mb-6 flex flex-wrap gap-2 rounded-box bg-base-100 p-4 shadow">
      <div className="flex flex-wrap gap-2">
        <span className="badge badge-lg">Total: {counts.total}</span>
        <span className="badge badge-success badge-lg">
          Watched: {counts.watched}
        </span>
        <span className="badge badge-ghost badge-lg">
          Unwatched: {counts.unwatched}
        </span>
      </div>
    </div>
  );
}
