export default function Placeholder({ title }) {
  return (
    <div className="max-w-4xl mx-auto py-space-xl">
      <h1 className="font-headline-lg text-headline-lg text-on-surface">{title}</h1>
      <p className="font-body-md text-body-md text-on-surface-variant mt-space-sm">
        Cette page sera construite prochainement.
      </p>
    </div>
  );
}