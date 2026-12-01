import { Stepper, type Step } from "@/components/stepper";

const STEPS: Step[] = [
  { label: "01", title: "Publish", description: "A member puts the business on the public record: the product, the monthly volume, the place, and the status of each licence." },
  { label: "02", title: "Search", description: "A buyer, investor, or partner searches by product, volume, and certificate. The public page still has no phone number." },
  { label: "03", title: "Introduce", description: "The Chamber reviews the request. The member accepts. Both sides then receive each other’s contacts." },
  { label: "04", title: "Hear", description: "Voice notes are cut by industry, place, and market, so a roads problem in one county is not mixed with a certificate problem in one trade." },
];

/* The four steps of an introduction: a static, numbered sequence. */
export function HowSteps() {
  return (
    <div className="mx-auto mt-16 max-w-6xl">
      <Stepper label="How an introduction is made" steps={STEPS} sequence tone="dark" />
    </div>
  );
}
