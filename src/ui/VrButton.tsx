import { HeadsetIcon } from "./icons";

export interface VrButtonProps {
  readonly available: boolean;
  readonly onPress: () => void;
}

export function VrButton({ available, onPress }: VrButtonProps) {
  const label = available ? "Enter VR" : "VR is not available. Press to see why";
  return (
    <button type="button" className="icon-button vr-button" title={label} aria-label={label} aria-disabled={!available} onClick={onPress}>
      <HeadsetIcon />
    </button>
  );
}
