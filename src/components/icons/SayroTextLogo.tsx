const SayroTextLogo = ({
  width,
  height,
  className,
}: {
  width?: number;
  height?: number;
  className?: string;
}) => {
  return (
    <div
      className={`flex items-center gap-2.5 select-none ${className ?? ""}`}
      style={{ width: width ?? 120, height }}
      role="img"
      aria-label="Sayro"
    >
      <img
        src="/icons/sayro/sayro-64.png"
        alt="Sayro"
        className="w-9 h-9 rounded-xl shrink-0 shadow-sm object-cover"
      />
      {/* eslint-disable-next-line i18next/no-literal-string */}
      <span className="text-xl font-bold tracking-tight text-text leading-none">
        Sayro
      </span>
    </div>
  );
};

export default SayroTextLogo;
