import {Component,type ReactNode} from 'react';
import RouteLoadingShell from './RouteLoadingShell';
export default class RouteErrorBoundary extends Component<{children:ReactNode},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed ? <RouteLoadingShell failed/> : this.props.children;}
}
