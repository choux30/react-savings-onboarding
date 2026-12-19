import { useForm } from "./fields";
export function DraftBanner({
  warning,
  clear,
}: {
  warning: string;
  clear: () => void;
}) {
  const {
    state: { notice, restored },
  } = useForm();
  if (!notice && !warning) return null;
  return (
    <div className="notice" role="status">
      {warning || notice}{" "}
      {restored && (
        <button type="button" className="textlink" onClick={clear}>
          Start over
        </button>
      )}
    </div>
  );
}
