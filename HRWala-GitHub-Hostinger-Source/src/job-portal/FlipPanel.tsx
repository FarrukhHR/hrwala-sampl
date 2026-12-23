import {
  Children,
  cloneElement,
  isValidElement,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

// The inactive face stays visible to the 3D renderer, but has no focusable controls or duplicate IDs.
function inactiveContent(node: ReactNode): ReactNode {
  return Children.map(node, (child) => {
    if (!isValidElement(child)) return child;
    const element = child as ReactElement<{
      id?: string;
      children?: ReactNode;
      "aria-controls"?: string;
      "aria-labelledby"?: string;
    }>;
    return cloneElement(element, {
      id: undefined,
      "aria-controls": undefined,
      "aria-labelledby": undefined,
      ...(element.props.children !== undefined
        ? { children: inactiveContent(element.props.children) }
        : {}),
    });
  });
}

export default function FlipPanel({
  contentKey,
  children,
}: {
  contentKey: string | number;
  children: ReactNode;
}) {
  const [faces, setFaces] = useState<[ReactNode, ReactNode]>(() => [children, null]);
  const [active, setActive] = useState<0 | 1>(0);
  const currentKey = useRef(contentKey);
  useLayoutEffect(() => {
    const next = currentKey.current === contentKey ? active : active === 0 ? 1 : 0;
    currentKey.current = contentKey;
    setFaces((current) => {
      if (current[next] === children) return current;
      const updated: [ReactNode, ReactNode] = [...current];
      updated[next] = children;
      return updated;
    });
    setActive(next);
  }, [contentKey, children, active]);
  return (
    <div className="jp-panel-flip">
      <div className={`jp-panel-flip-inner${active === 1 ? " is-flipped" : ""}`}>
        {faces.map((face, index) => (
          <div
            key={index}
            className={`jp-panel-flip-face jp-panel-flip-face-${index}`}
            aria-hidden={active !== index}
            inert={active !== index ? true : undefined}
          >
            {active === index ? face : inactiveContent(face)}
          </div>
        ))}
      </div>
    </div>
  );
}
