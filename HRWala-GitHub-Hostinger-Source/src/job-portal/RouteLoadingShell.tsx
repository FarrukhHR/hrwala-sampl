import "./route-loading-shell.css";
export default function RouteLoadingShell() {
  return (
    <div className="route-loading-shell" role="status" aria-label="Loading">
      <span className="route-loading-indicator" aria-hidden="true" />
      <span>Loading...</span>
    </div>
  );
}
