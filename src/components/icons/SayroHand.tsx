const SayroHand = ({
  width,
  height,
  className,
}: {
  width?: number | string;
  height?: number | string;
  className?: string;
}) => (
  <img
    src="/sayro-icon.png"
    alt="Sayro"
    width={width ?? 24}
    height={height ?? 24}
    className={`rounded-md object-cover shrink-0 ${className ?? ""}`}
  />
);

export default SayroHand;
