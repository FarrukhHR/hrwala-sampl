import './route-loading-shell.css';
export default function RouteLoadingShell({failed=false}:{failed?:boolean}){return <div className="route-loading-shell" aria-busy="true" aria-label="Preparing page">
 <header><a href="/" aria-label="HRWala home"><img src="/assets/portal-account/dashboard-logo.png" alt="HRWala" width="180"/></a><nav><a href="/">Job Portal</a><a href="/discover">Discover</a></nav></header>
 <main>{failed ? <div className="route-loading-panel route-load-error" role="alert"><h1>Unable to open this page</h1><p>Check your connection, then try again.</p><button type="button" onClick={()=>window.location.reload()}>Try again</button></div> : <div className="route-loading-panel" aria-hidden="true"><i/><i/><i/><i/></div>}</main>
 </div>;}
