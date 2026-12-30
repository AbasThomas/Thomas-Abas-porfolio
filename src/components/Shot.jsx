/** A photograph of a project: a white-bordered print. `eager` when it is already on screen. */
export default function Shot({ image, eager, className = "" }) {
  return (
    <span className={`print ${className}`}>
      <img src={image.src} alt={image.alt} width={image.w} height={image.h} loading={eager ? "eager" : "lazy"} decoding="async" />
    </span>
  );
}
